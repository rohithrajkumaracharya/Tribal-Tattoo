import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL, afterDraw, prefersReducedMotion } from '../../utils/webgl';

interface TattooMachineSceneProps {
  scrollProgress: number; // 0..1 from Hero scroll
  explodeOverride: number | null; // null = follow scroll, 0..1 = manual override
  onExplodeChange: (val: number | null) => void;
  onBookClick: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
}

interface ExplodablePart {
  obj: THREE.Object3D;
  restPos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  restRot: THREE.Euler;
  explodeRot: THREE.Vector3;
}

/* ---------- Procedural High-Detail PBR Textures ---------- */

function createKnurlTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, size, size);
    const step = 12;
    ctx.strokeStyle = '#ececec';
    ctx.lineWidth = 2.6;
    for (let i = -size; i < size * 2; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, size);
      ctx.lineTo(i + size, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = '#090909';
    ctx.lineWidth = 1.1;
    for (let i = -size; i < size * 2; i += step) {
      ctx.beginPath();
      ctx.moveTo(i + step * 0.5, 0);
      ctx.lineTo(i + size + step * 0.5, size);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function createCastIronTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#606060';
    ctx.fillRect(0, 0, size, size);
    // Fine stippled gunmetal grain
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = 55 + Math.floor(Math.random() * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#999999';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const lum = 110 + Math.floor(Math.random() * 90);
      ctx.fillStyle = `rgba(${lum},${lum},${lum},0.45)`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

function createCoilWrapTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#180f09';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#000000';
    bCtx.fillRect(0, 0, size, size);

    // 48 tightly wound copper-gold enameled magnet wire turns
    const turns = 48;
    const h = size / turns;
    for (let i = 0; i < turns; i++) {
      const y = i * h;
      const gColor = cCtx.createLinearGradient(0, y, 0, y + h);
      gColor.addColorStop(0, '#3a2210');
      gColor.addColorStop(0.28, '#c58f48');
      gColor.addColorStop(0.5, '#f0c980');
      gColor.addColorStop(0.75, '#8c5725');
      gColor.addColorStop(1, '#261408');
      cCtx.fillStyle = gColor;
      cCtx.fillRect(0, y, size, h + 0.5);

      const gBump = bCtx.createLinearGradient(0, y, 0, y + h);
      gBump.addColorStop(0, '#101010');
      gBump.addColorStop(0.5, '#ffffff');
      gBump.addColorStop(1, '#101010');
      bCtx.fillStyle = gBump;
      bCtx.fillRect(0, y, size, h + 0.5);
    }

    // Center cloth atelier band across coils
    cCtx.fillStyle = '#0d0c0b';
    cCtx.fillRect(0, size * 0.4, size, size * 0.2);
    cCtx.fillStyle = '#9e1b1b';
    cCtx.fillRect(0, size * 0.43, size, 3);
    cCtx.fillRect(0, size * 0.56, size, 3);
    cCtx.fillStyle = '#b08d57';
    cCtx.fillRect(0, size * 0.485, size, 7);
    bCtx.fillStyle = '#d0d0d0';
    bCtx.fillRect(0, size * 0.4, size, size * 0.2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createCapacitorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7e1515';
    ctx.fillRect(0, 0, size, size);
    // Metallic negative polarity stripe & spec ticks
    ctx.fillStyle = '#d7c6a5';
    ctx.fillRect(size * 0.14, 0, size * 0.14, size);
    ctx.fillStyle = '#181412';
    ctx.fillRect(size * 0.18, size * 0.18, size * 0.06, size * 0.08);
    ctx.fillRect(size * 0.18, size * 0.52, size * 0.06, size * 0.08);
    ctx.fillStyle = '#b08d57';
    ctx.fillRect(0, size * 0.1, size, 6);
    ctx.fillRect(0, size * 0.86, size, 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function TattooMachineScene({
  scrollProgress,
  explodeOverride,
  onBookClick,
  soundOn,
}: TattooMachineSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetExplodeRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const userYawOffsetRef = useRef(0);
  const yawVelocityRef = useRef(0);
  const pointerTiltRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragLastXRef = useRef(0);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const computeScrollExplode = (p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    return Math.sin(clamped * Math.PI);
  };

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
    targetExplodeRef.current =
      explodeOverride !== null ? explodeOverride : computeScrollExplode(scrollProgress);
    requestRenderRef.current?.();
  }, [scrollProgress, explodeOverride]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0b0b0b, 1);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0b);
    scene.fog = new THREE.FogExp2(0x0b0b0b, 0.068);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45);
    camera.position.set(0.18, 0.42, 7.6);
    camera.lookAt(0, -0.1, 0);

    // Rich 4-point dark-studio product lighting rig
    const hemi = new THREE.HemisphereLight(0x9fb0d0, 0x22160f, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe6c2, 3.0);
    keyLight.position.set(4.8, 5.4, 4.6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 3.4;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
    }
    scene.add(keyLight);

    const coolEdge = new THREE.DirectionalLight(0xbcd1ff, 1.35);
    coolEdge.position.set(-2.5, 3.2, 3.4);
    scene.add(coolEdge);

    const rimCrimson = new THREE.DirectionalLight(0xc22020, 2.4);
    rimCrimson.position.set(-4.6, 1.1, -3.4);
    scene.add(rimCrimson);

    const goldBounce = new THREE.PointLight(0xd4a96a, 2.6, 12);
    goldBounce.position.set(2.4, -1.6, 2.9);
    scene.add(goldBounce);

    const frontFill = new THREE.DirectionalLight(0xe6dfd3, 0.85);
    frontFill.position.set(1.2, 1.8, 5.2);
    scene.add(frontFill);

    // Procedural PBR textures
    const knurlTex = createKnurlTexture();
    const castIronTex = createCastIronTexture();
    const brushedTex = createBrushedMetalTexture();
    const coilTextures = createCoilWrapTexture();
    const capTex = createCapacitorTexture();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    knurlTex.anisotropy = maxAniso;
    castIronTex.anisotropy = maxAniso;
    brushedTex.anisotropy = maxAniso;
    coilTextures.map.anisotropy = maxAniso;
    coilTextures.bumpMap.anisotropy = maxAniso;
    capTex.anisotropy = maxAniso;

    // Materials tuned for realistic physical separation
    const matCastIron = new THREE.MeshStandardMaterial({
      color: 0x343136,
      metalness: 0.88,
      roughness: 0.36,
      bumpMap: castIronTex,
      bumpScale: 0.02,
    });
    const matAgedBrass = new THREE.MeshStandardMaterial({
      color: 0xc99f5c,
      metalness: 0.96,
      roughness: 0.2,
      bumpMap: brushedTex,
      bumpScale: 0.008,
    });
    const matCopperBright = new THREE.MeshStandardMaterial({
      color: 0xd68249,
      metalness: 0.94,
      roughness: 0.22,
    });
    const matChrome = new THREE.MeshStandardMaterial({
      color: 0xf4f0e8,
      metalness: 0.98,
      roughness: 0.09,
      bumpMap: brushedTex,
      bumpScale: 0.005,
    });
    const matBluedSteel = new THREE.MeshStandardMaterial({
      color: 0x3a4250,
      metalness: 0.92,
      roughness: 0.24,
      bumpMap: brushedTex,
      bumpScale: 0.006,
    });
    const matKnurledGrip = new THREE.MeshStandardMaterial({
      color: 0x282629,
      metalness: 0.5,
      roughness: 0.56,
      bumpMap: knurlTex,
      bumpScale: 0.07,
    });
    const matCoilWrap = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: coilTextures.map,
      bumpMap: coilTextures.bumpMap,
      bumpScale: 0.055,
      metalness: 0.72,
      roughness: 0.28,
    });
    const matCapacitor = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: capTex,
      metalness: 0.48,
      roughness: 0.28,
    });
    const matInsulator = new THREE.MeshStandardMaterial({
      color: 0x9e1b1b,
      metalness: 0.12,
      roughness: 0.45,
    });
    const matPhenolic = new THREE.MeshStandardMaterial({
      color: 0x1c1410,
      metalness: 0.08,
      roughness: 0.72,
    });
    const matRubber = new THREE.MeshStandardMaterial({
      color: 0x121212,
      metalness: 0.04,
      roughness: 0.9,
    });
    const matInkGloss = new THREE.MeshStandardMaterial({
      color: 0xb81f1f,
      emissive: 0x3b0707,
      metalness: 0.25,
      roughness: 0.12,
    });

    const machineRoot = new THREE.Group();
    machineRoot.position.set(1.22, -0.22, 0);
    machineRoot.scale.setScalar(0.86);
    machineRoot.rotation.set(0.14, -0.56, -0.05);
    scene.add(machineRoot);

    const parts: ExplodablePart[] = [];
    const registerPart = (
      obj: THREE.Object3D,
      explodeOffset: [number, number, number],
      explodeRot: [number, number, number] = [0, 0, 0]
    ) => {
      parts.push({
        obj,
        restPos: obj.position.clone(),
        explodeOffset: new THREE.Vector3(...explodeOffset),
        restRot: obj.rotation.clone(),
        explodeRot: new THREE.Vector3(...explodeRot),
      });
    };

    // 1. Sculpted Cast-Iron Frame with Rounded Curves & Lightening Cutout Hole
    const frameShape = new THREE.Shape();
    frameShape.moveTo(-1.12, -0.46);
    frameShape.quadraticCurveTo(-1.18, -0.58, -0.98, -0.58);
    frameShape.lineTo(0.88, -0.58);
    frameShape.quadraticCurveTo(1.06, -0.58, 1.06, -0.34);
    frameShape.lineTo(1.06, 0.78);
    frameShape.quadraticCurveTo(1.06, 0.94, 0.9, 0.94);
    frameShape.lineTo(0.76, 0.94);
    frameShape.quadraticCurveTo(0.68, 0.94, 0.68, 0.8);
    frameShape.lineTo(0.68, 0.1);
    frameShape.quadraticCurveTo(0.68, -0.04, 0.52, -0.04);
    frameShape.lineTo(-0.56, -0.04);
    frameShape.quadraticCurveTo(-0.7, -0.04, -0.7, 0.14);
    frameShape.lineTo(-0.7, 0.36);
    frameShape.quadraticCurveTo(-0.7, 0.46, -0.82, 0.46);
    frameShape.lineTo(-0.98, 0.46);
    frameShape.quadraticCurveTo(-1.14, 0.46, -1.14, 0.28);
    frameShape.lineTo(-1.14, -0.46);
    frameShape.closePath();

    // Decorative triangular side lightening cutout (classic pro liner frame detail)
    const cutout = new THREE.Path();
    cutout.moveTo(-0.54, -0.38);
    cutout.lineTo(0.56, -0.38);
    cutout.lineTo(0.56, -0.2);
    cutout.lineTo(-0.54, -0.2);
    cutout.closePath();
    frameShape.holes.push(cutout);

    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.036,
      bevelSegments: 4,
      curveSegments: 16,
    });
    frameGeo.center();
    const frameGroup = new THREE.Group();
    const frameMesh = new THREE.Mesh(frameGeo, matCastIron);
    frameMesh.castShadow = !isSoftwareGl;
    frameMesh.receiveShadow = !isSoftwareGl;
    frameGroup.add(frameMesh);

    // Tube Vice Block & Brass Wing-Nut Thumbscrew on frame front
    const viceCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.42, 24),
      matCastIron
    );
    viceCollar.position.set(-1.12, 0.02, 0);
    frameGroup.add(viceCollar);

    const viceScrewShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.42, 16),
      matAgedBrass
    );
    viceScrewShaft.rotation.x = Math.PI / 2;
    viceScrewShaft.position.set(-1.12, 0.02, 0.34);
    frameGroup.add(viceScrewShaft);

    const viceKnob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.065, 24),
      matAgedBrass
    );
    viceKnob.rotation.x = Math.PI / 2;
    viceKnob.position.set(-1.12, 0.02, 0.56);
    frameGroup.add(viceKnob);

    const viceWing = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.26, 0.045),
      matInsulator
    );
    viceWing.position.set(-1.12, 0.02, 0.58);
    frameGroup.add(viceWing);

    frameGroup.position.set(0, -0.04, 0);
    machineRoot.add(frameGroup);
    registerPart(frameGroup, [0, -0.35, -0.35], [0, 0.09, 0]);

    // 2. Dual Hand-Wound Electromagnetic Coils with Cores, Phenolic Caps & Jumper Wire
    const buildCoil = (xPos: number) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 0.78, 36),
        matCoilWrap
      );
      body.castShadow = !isSoftwareGl;

      const topPhenolic = new THREE.Mesh(
        new THREE.CylinderGeometry(0.295, 0.295, 0.045, 32),
        matPhenolic
      );
      topPhenolic.position.y = 0.39;
      const botPhenolic = new THREE.Mesh(
        new THREE.CylinderGeometry(0.295, 0.295, 0.045, 32),
        matPhenolic
      );
      botPhenolic.position.y = -0.39;

      const topBrassRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.025, 32),
        matAgedBrass
      );
      topBrassRing.position.y = 0.422;
      const botBrassRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.025, 32),
        matAgedBrass
      );
      botBrassRing.position.y = -0.422;

      // Laminated iron core protruding slightly at top
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.115, 0.91, 24),
        matChrome
      );
      const hexBolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.06, 6),
        matAgedBrass
      );
      hexBolt.position.y = -0.5;

      g.add(body, topPhenolic, botPhenolic, topBrassRing, botBrassRing, core, hexBolt);
      g.position.set(xPos, 0.19, 0);
      return g;
    };

    const coilFront = buildCoil(-0.28);
    const coilRear = buildCoil(0.33);
    machineRoot.add(coilFront, coilRear);
    registerPart(coilFront, [-0.55, 0.52, 0.65], [0.2, -0.2, 0.1]);
    registerPart(coilRear, [0.42, 0.64, 0.58], [-0.18, 0.22, -0.1]);

    // Jumper wire linking front and rear coil terminals
    const jumperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, -0.18, 0.27),
      new THREE.Vector3(0.02, -0.26, 0.34),
      new THREE.Vector3(0.33, -0.18, 0.27),
    ]);
    const jumperWire = new THREE.Mesh(
      new THREE.TubeGeometry(jumperCurve, 18, 0.014, 8, false),
      matCopperBright
    );
    machineRoot.add(jumperWire);
    registerPart(jumperWire, [0, 0.2, 0.85], [0.1, 0, 0]);

    // 3. Detailed Electrolytic Capacitor with Polarity Stripe & Bent Leads
    const capGroup = new THREE.Group();
    const capBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.46, 32),
      matCapacitor
    );
    capBody.rotation.z = Math.PI / 2;
    const capEndL = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.016, 10, 24),
      matChrome
    );
    capEndL.rotation.y = Math.PI / 2;
    capEndL.position.x = -0.23;
    const capEndR = capEndL.clone();
    capEndR.position.x = 0.23;

    const leadCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.23, 0, 0),
      new THREE.Vector3(-0.42, 0.04, -0.05),
      new THREE.Vector3(-0.56, 0.26, -0.12),
    ]);
    const leadCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.23, 0, 0),
      new THREE.Vector3(0.46, 0.05, -0.04),
      new THREE.Vector3(0.68, 0.34, -0.14),
    ]);
    const leadL = new THREE.Mesh(new THREE.TubeGeometry(leadCurveL, 14, 0.014, 8, false), matChrome);
    const leadR = new THREE.Mesh(new THREE.TubeGeometry(leadCurveR, 14, 0.014, 8, false), matChrome);

    capGroup.add(capBody, capEndL, capEndR, leadL, leadR);
    capGroup.position.set(0.05, -0.62, 0.28);
    machineRoot.add(capGroup);
    registerPart(capGroup, [0.1, -0.96, 0.85], [0, 0, -0.28]);

    // 4. Machined Blued-Steel Armature Bar + Rubber Nipple Grommet
    const armBarGroup = new THREE.Group();
    const armBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.12, 0.22),
      matBluedSteel
    );
    const armFrontHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.23, 24),
      matChrome
    );
    armFrontHead.rotation.x = Math.PI / 2;
    armFrontHead.position.set(-0.76, 0.01, 0);

    const armTailHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.23, 20),
      matBluedSteel
    );
    armTailHead.rotation.x = Math.PI / 2;
    armTailHead.position.set(0.75, 0, 0);

    // Underside polished magnetic contact pad
    const magPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.035, 24),
      matChrome
    );
    magPad.position.set(-0.28, -0.075, 0);

    // Front pin + rubber grommet holding needle eyelet
    const frontPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.2, 14),
      matAgedBrass
    );
    frontPin.position.set(-0.84, -0.09, 0);
    const grommet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.058, 0.075, 16),
      matInsulator
    );
    grommet.position.set(-0.84, -0.16, 0);

    armBarGroup.add(armBar, armFrontHead, armTailHead, magPad, frontPin, grommet);
    armBarGroup.position.set(0.04, 0.72, 0);
    machineRoot.add(armBarGroup);
    registerPart(armBarGroup, [-0.12, 1.12, 0.24], [0, 0, 0.2]);

    // 5. Dual Curved Tempered Flex Springs & Fasteners
    const springGroup = new THREE.Group();
    const frontSpringCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.79, 0),
      new THREE.Vector3(0.06, 0.88, 0),
      new THREE.Vector3(0.54, 0.85, 0),
      new THREE.Vector3(0.92, 0.9, 0),
    ]);
    const springPts = frontSpringCurve.getPoints(24);
    const springShape = new THREE.Shape();
    springShape.moveTo(springPts[0].x, springPts[0].y);
    for (let i = 1; i < springPts.length; i++) {
      springShape.lineTo(springPts[i].x, springPts[i].y);
    }
    for (let i = springPts.length - 1; i >= 0; i--) {
      springShape.lineTo(springPts[i].x, springPts[i].y - 0.028);
    }
    springShape.closePath();

    const springGeo = new THREE.ExtrudeGeometry(springShape, {
      depth: 0.16,
      bevelEnabled: false,
    });
    springGeo.translate(0, 0, -0.08);
    const springMesh = new THREE.Mesh(springGeo, matAgedBrass);
    springGroup.add(springMesh);

    const rearSpringScrew = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.09, 6),
      matInsulator
    );
    rearSpringScrew.position.set(0.84, 0.94, 0);
    springGroup.add(rearSpringScrew);

    machineRoot.add(springGroup);
    registerPart(springGroup, [0.85, 1.05, 0.54], [0, -0.2, 0.16]);

    // 6. Front Binding Post, Coaxial Contact Screw, Knurled Brass Thumbwheel & Supporting Yoke Arm
    const contactGroup = new THREE.Group();
    const postBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.3, 0.26),
      matCastIron
    );
    postBlock.position.set(0, 0.06, 0);

    // Sculpted side yoke bracket connecting postBlock cleanly down to the rear frame tower
    const yokeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.04, 0.0),
      new THREE.Vector3(0.56, 0.02, 0.0),
      new THREE.Vector3(0.84, -0.08, 0.0),
      new THREE.Vector3(0.88, -0.34, 0.0),
    ]);
    const yokeArm = new THREE.Mesh(
      new THREE.TubeGeometry(yokeCurve, 18, 0.065, 10, false),
      matCastIron
    );
    yokeArm.scale.set(1, 1, 1.35);

    // Sub-group rotated coaxially by +0.34 rad so screw, insulator, lock nut, and thumbwheel align perfectly
    const screwAxis = new THREE.Group();
    screwAxis.position.set(-0.02, 0.08, 0);
    screwAxis.rotation.z = 0.34;

    const redInsulatorL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.055, 24),
      matInsulator
    );
    redInsulatorL.position.y = 0.14;

    const lockNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.055, 6),
      matAgedBrass
    );
    lockNut.position.y = 0.2;

    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.72, 20),
      matCopperBright
    );
    screw.position.y = 0.21;

    const contactTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 14, 14),
      matChrome
    );
    contactTip.position.y = -0.15;

    const thumbNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.085, 32),
      matAgedBrass
    );
    thumbNut.material = matAgedBrass.clone();
    (thumbNut.material as THREE.MeshStandardMaterial).bumpMap = knurlTex;
    (thumbNut.material as THREE.MeshStandardMaterial).bumpScale = 0.045;
    thumbNut.position.y = 0.57;

    screwAxis.add(redInsulatorL, lockNut, screw, contactTip, thumbNut);
    contactGroup.add(postBlock, yokeArm, screwAxis);
    contactGroup.position.set(0.04, 0.94, 0);
    machineRoot.add(contactGroup);
    registerPart(contactGroup, [0.46, 1.38, -0.44], [0, 0.3, -0.22]);

    // 7. Rear Binding Post & Clip-Cord Brass Lug
    const rearPost = new THREE.Group();
    const rInsulator = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.06, 24),
      matInsulator
    );
    rInsulator.position.y = 0.02;
    const rCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.36, 24),
      matAgedBrass
    );
    rCyl.position.y = 0.16;
    const rNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.08, 6),
      matInsulator
    );
    rNut.position.y = 0.24;
    rearPost.add(rInsulator, rCyl, rNut);
    rearPost.position.set(1.06, -0.22, 0);
    rearPost.rotation.z = -Math.PI / 2;
    machineRoot.add(rearPost);
    registerPart(rearPost, [1.28, 0.06, -0.32], [0, 0.38, 0]);

    // 8. Lathe-Turned Ergonomic Knurled Grip Tube with Machined Chamfer Rings
    const gripGroup = new THREE.Group();
    const gripPoints = [
      new THREE.Vector2(0.08, -0.78),
      new THREE.Vector2(0.17, -0.76),
      new THREE.Vector2(0.24, -0.66),
      new THREE.Vector2(0.28, -0.48),
      new THREE.Vector2(0.275, 0.38),
      new THREE.Vector2(0.305, 0.54),
      new THREE.Vector2(0.295, 0.68),
      new THREE.Vector2(0.22, 0.72),
      new THREE.Vector2(0.1, 0.72),
    ];
    const gripLathe = new THREE.Mesh(
      new THREE.LatheGeometry(gripPoints, 40),
      matKnurledGrip
    );
    gripLathe.castShadow = !isSoftwareGl;

    const topBezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.312, 0.312, 0.075, 36),
      matAgedBrass
    );
    topBezel.position.y = 0.61;
    const midGrooveRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.282, 0.018, 12, 36),
      matChrome
    );
    midGrooveRing.rotation.x = Math.PI / 2;
    midGrooveRing.position.y = -0.1;
    const botGrooveRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.018, 12, 36),
      matInsulator
    );
    botGrooveRing.rotation.x = Math.PI / 2;
    botGrooveRing.position.y = -0.52;

    gripGroup.add(gripLathe, topBezel, midGrooveRing, botGrooveRing);
    gripGroup.position.set(-1.12, -0.22, 0);
    gripGroup.rotation.z = -0.06;
    machineRoot.add(gripGroup);
    registerPart(gripGroup, [-1.1, -0.46, 0.45], [0.05, 0, -0.22]);

    // 9. Lathe-Turned Stainless Diamond Tip, Needle Bar Cluster & Glossy Ink Bead
    const needleGroup = new THREE.Group();
    const tipPoints = [
      new THREE.Vector2(0.032, -0.64),
      new THREE.Vector2(0.055, -0.42),
      new THREE.Vector2(0.095, -0.1),
      new THREE.Vector2(0.145, 0.16),
      new THREE.Vector2(0.135, 0.24),
      new THREE.Vector2(0.05, 0.24),
    ];
    const tipTube = new THREE.Mesh(new THREE.LatheGeometry(tipPoints, 32), matChrome);
    const needleRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 2.38, 12),
      matChrome
    );
    needleRod.position.y = 0.28;

    // 3-needle cluster flare protruding slightly below tip
    const needleCluster = new THREE.Group();
    for (let i = -1; i <= 1; i++) {
      const microNeedle = new THREE.Mesh(
        new THREE.ConeGeometry(0.012, 0.28, 8),
        matChrome
      );
      microNeedle.rotation.x = Math.PI;
      microNeedle.position.set(i * 0.013, -0.82, 0);
      needleCluster.add(microNeedle);
    }

    // Glossy blood-crimson ink droplet suspended at tip
    const inkBead = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 16, 16),
      matInkGloss
    );
    inkBead.scale.set(0.85, 1.35, 0.85);
    inkBead.position.set(0, -0.96, 0);

    const needleEyelet = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.016, 10, 22),
      matAgedBrass
    );
    needleEyelet.position.y = 1.44;

    needleGroup.add(tipTube, needleRod, needleCluster, inkBead, needleEyelet);
    needleGroup.position.set(-1.17, -0.92, 0);
    needleGroup.rotation.z = -0.06;
    machineRoot.add(needleGroup);
    registerPart(needleGroup, [-1.35, -1.22, 0.72], [0, 0.18, -0.28]);

    // 10. Signature Elastic O-Ring Rubber Band Wrapping Needle Bar to Frame
    const oRingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.14, 0.16, 0.27),
      new THREE.Vector3(-0.78, 0.04, 0.29),
      new THREE.Vector3(-0.56, -0.02, 0.0),
      new THREE.Vector3(-0.78, 0.04, -0.29),
      new THREE.Vector3(-1.14, 0.16, -0.27),
    ], true);
    const rubberBand = new THREE.Mesh(
      new THREE.TubeGeometry(oRingCurve, 28, 0.018, 8, true),
      matInsulator
    );
    machineRoot.add(rubberBand);
    registerPart(rubberBand, [-0.85, 0.18, 0.72], [0, 0, -0.1]);

    // 11. Curved Braided RCA Clip-Cord with Brass Strain Relief Boot
    const cordGroup = new THREE.Group();
    const strainBoot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.06, 0.26, 18),
      matAgedBrass
    );
    strainBoot.position.set(1.22, -0.24, 0);
    strainBoot.rotation.z = -1.25;
    cordGroup.add(strainBoot);

    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.28, -0.28, 0),
      new THREE.Vector3(1.86, -0.7, -0.16),
      new THREE.Vector3(2.12, -1.48, 0.08),
      new THREE.Vector3(1.64, -2.25, 0.42),
    ]);
    const cordMesh = new THREE.Mesh(
      new THREE.TubeGeometry(cordCurve, 32, 0.042, 12, false),
      matRubber
    );
    cordGroup.add(cordMesh);

    const cordRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.056, 0.012, 8, 16),
      matInsulator
    );
    cordRing.position.set(1.52, -0.44, -0.06);
    cordRing.rotation.set(0.2, 0.7, 0.8);
    cordGroup.add(cordRing);

    machineRoot.add(cordGroup);
    registerPart(cordGroup, [1.45, -0.82, -0.45], [0, 0, -0.15]);

    // 12. Floating Gold & Crimson Studio Dust Motes
    const moteCount = 110;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 9.8;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 5.2 - 0.5;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xc29958,
      size: 0.036,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // 13. Double Halo Grounding Rings Beneath Machine
    const ringOuter = new THREE.Mesh(
      new THREE.RingGeometry(1.24, 1.27, 72),
      new THREE.MeshBasicMaterial({
        color: 0xb08d57,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ringOuter.rotation.x = Math.PI / 2;
    ringOuter.position.set(1.15, -1.9, 0);
    scene.add(ringOuter);

    const ringInner = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 0.88, 64),
      new THREE.MeshBasicMaterial({
        color: 0x9e1b1b,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ringInner.rotation.x = Math.PI / 2;
    ringInner.position.set(1.15, -1.9, 0);
    scene.add(ringInner);

    // Animation loop with smooth damping, drag inertia & pointer parallax
    let currentExplode = 0;
    let rafId = 0;
    const timers: number[] = [];
    const registerTimer = (id: number) => timers.push(id);
    let lastTime = performance.now();
    let disposed = false;

    let renderBusy = false;
    let renderDirty = false;
    const _targetPos = new THREE.Vector3();

    const applyPose = (dt: number, elapsed: number) => {
      const target = targetExplodeRef.current;
      if (reduced || isSoftwareGl) {
        currentExplode = target;
      } else {
        currentExplode = THREE.MathUtils.damp(currentExplode, target, 6.2, dt);
      }

      // Apply subtle drag momentum inertia when released
      if (!isDraggingRef.current && Math.abs(yawVelocityRef.current) > 0.0002) {
        userYawOffsetRef.current += yawVelocityRef.current * dt * 60;
        yawVelocityRef.current *= Math.pow(0.92, dt * 60);
      }

      const scrollSpin = scrollProgressRef.current * Math.PI * 1.45;
      const idleBreath = reduced || isSoftwareGl ? 0 : Math.sin(elapsed * 0.72) * 0.09;
      const baseYaw =
        -0.58 +
        scrollSpin +
        userYawOffsetRef.current +
        pointerTiltRef.current.x * 0.24 +
        (reduced || isSoftwareGl ? 0 : Math.sin(elapsed * 0.34) * 0.16);
      const baseTiltX =
        0.16 +
        Math.sin(scrollProgressRef.current * Math.PI) * 0.14 +
        pointerTiltRef.current.y * 0.15;

      machineRoot.rotation.y = THREE.MathUtils.damp(machineRoot.rotation.y, baseYaw, 5, dt);
      machineRoot.rotation.x = THREE.MathUtils.damp(machineRoot.rotation.x, baseTiltX, 5, dt);
      machineRoot.position.y = -0.08 + idleBreath;

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        _targetPos.copy(p.restPos).addScaledVector(p.explodeOffset, currentExplode);
        p.obj.position.copy(_targetPos);
        p.obj.rotation.set(
          p.restRot.x + p.explodeRot.x * currentExplode,
          p.restRot.y + p.explodeRot.y * currentExplode,
          p.restRot.z + p.explodeRot.z * currentExplode
        );
      }

      // Subtle living coil-liner needle hum pulse
      const buzzActive = soundOn && !reduced;
      if (buzzActive) {
        armBarGroup.position.y += Math.sin(elapsed * 140) * 0.015;
        needleGroup.position.y += Math.sin(elapsed * 140) * 0.024;
        inkBead.scale.setScalar(1 + Math.sin(elapsed * 90) * 0.08);
      } else if (!reduced && !isSoftwareGl) {
        // Gentle sheen pulse on ink bead
        inkBead.scale.set(
          0.85 + Math.sin(elapsed * 2.2) * 0.06,
          1.35 + Math.sin(elapsed * 2.2) * 0.12,
          0.85 + Math.sin(elapsed * 2.2) * 0.06
        );
      }

      motes.rotation.y = elapsed * 0.022;
      ringOuter.rotation.z = elapsed * 0.08;
      ringInner.rotation.z = -elapsed * 0.14;
    };

    const drawFrame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      applyPose(dt, now / 1000);
      renderer.render(scene, camera);
    };

    const scheduleFrame = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        drawFrame();
        afterDraw(
          renderer.getContext(),
          () => {
            renderBusy = false;
            if (renderDirty && !disposed) {
              renderDirty = false;
              scheduleFrame();
            }
          },
          registerTimer
        );
      } else {
        drawFrame();
        rafId = requestAnimationFrame(scheduleFrame);
      }
    };

    requestRenderRef.current = () => {
      if (isSoftwareGl) {
        scheduleFrame();
      }
    };

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      if (w < 900) {
        camera.position.set(0.0, 0.35, 9.4);
        machineRoot.position.set(0.15, -0.35, 0);
        ringOuter.position.set(0.15, -2.0, 0);
        ringInner.position.set(0.15, -2.0, 0);
      } else {
        camera.position.set(0.18, 0.42, 7.6);
        machineRoot.position.set(1.25, -0.15, 0);
        ringOuter.position.set(1.15, -1.9, 0);
        ringInner.position.set(1.15, -1.9, 0);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (isSoftwareGl) scheduleFrame();
    };
    onResize();
    window.addEventListener('resize', onResize);

    // Drag to spin with inertia + gentle hover parallax
    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      dragLastXRef.current = e.clientX;
      yawVelocityRef.current = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerTiltRef.current.x = (e.clientX - rect.left) / rect.width - 0.5;
        pointerTiltRef.current.y = (e.clientY - rect.top) / rect.height - 0.5;
      }
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragLastXRef.current;
      dragLastXRef.current = e.clientX;
      userYawOffsetRef.current += dx * 0.011;
      yawVelocityRef.current = dx * 0.004;
      if (isSoftwareGl) scheduleFrame();
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    scheduleFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      knurlTex.dispose();
      castIronTex.dispose();
      brushedTex.dispose();
      coilTextures.map.dispose();
      coilTextures.bumpMap.dispose();
      capTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [soundOn]);

  const effectiveExplode =
    explodeOverride !== null ? explodeOverride : computeScrollExplode(scrollProgress);

  return (
    <section
      id="hero"
      className="relative w-full min-h-[96vh] bg-[#0B0B0B] overflow-hidden flex items-center"
      data-testid="hero-section"
      data-explode={effectiveExplode.toFixed(2)}
    >
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D coil tattoo machine — drag horizontally to rotate"
        data-testid="hero-canvas-container"
      />

      {webglFailed && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0B0B]">
          <div className="max-w-md text-center px-6">
            <p className="font-display text-2xl text-[#EDE6D9] tracking-wide">
              Hand-Tuned Coil Machine
            </p>
            <p className="mt-2 text-sm text-[#9E968A]">
              3D preview paused on this device. Use the booking and Ink Lab controls below to explore Tribal Tattoo Mysore - ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು.
            </p>
          </div>
        </div>
      )}

      {/* Atmospheric smoke & contrast scrim on left so typography stays razor-crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0B0B]/92 via-[#0B0B0B]/48 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0B0B] to-transparent"
      />

      {/* Semantic Hero Copy */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 pt-24 pb-32 w-full pointer-events-none">
        <div className="max-w-xl pointer-events-auto">
          <p className="text-xs tracking-[0.2em] text-[#B08D57] mb-4 flex items-center gap-2.5">
            <span className="inline-block w-2 h-2 rounded-full bg-[#9E1B1B] animate-pulse" aria-hidden="true" />
            <span>Tribal Tattoo Mysore · ಟ್ರೈಬಲ್ ಟ್ಯಾಟೂ ಮೈಸೂರು</span>
          </p>
          <h1 className="font-display text-[clamp(2.55rem,5.2vw,4.35rem)] leading-[1.06] tracking-[0.03em] text-[#EDE6D9]">
            Ink Forged in Silence. Built for Skin.
          </h1>
          <p className="mt-5 text-[15px] md:text-base leading-relaxed text-[#CFC6B8] max-w-md">
            Hygienic and professional tattoo studio near Chandrakala Hospital on Kalidasa Rd offering custom tattoo designs, Polynesian tribal, realism, fine line, and piercing services.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBookClick}
              className="cta-sheen px-7 py-3.5 bg-[#9E1B1B] hover:bg-[#B82424] text-[#EDE6D9] text-sm font-medium tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shadow-[0_12px_32px_rgba(158,27,27,0.3)] cursor-pointer whitespace-nowrap shrink-0"
            >
              Book Your Ink
            </button>
            <a
              href="tel:+919902364958"
              className="px-6 py-3.5 border border-[#EDE6D9]/25 hover:border-[#B08D57] hover:bg-[#B08D57]/10 text-[#EDE6D9] text-sm tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0"
            >
              Call 099023 64958
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#9E968A]">
            <span className="text-[#EDE6D9]/90 font-mono tabular-nums">4.9 ★ · 619 Google Reviews</span>
            <span aria-hidden="true">·</span>
            <span>Open · Closes 9 PM</span>
            <span aria-hidden="true">·</span>
            <span>Drag to spin · Scroll to disassemble</span>
          </div>
        </div>
      </div>

      {/* Floating Scroll Down Cue */}
      <a
        href="#ink-story"
        aria-label="Scroll down to Ink Story"
        className="hidden sm:flex flex-col items-center gap-2 absolute bottom-7 left-1/2 -translate-x-1/2 z-10 text-[10px] tracking-[0.28em] uppercase text-[#9E968A] hover:text-[#B08D57] transition-colors scroll-cue-float"
      >
        <span>Scroll</span>
        <span aria-hidden="true" className="block w-px h-7 bg-gradient-to-b from-[#B08D57] to-transparent" />
      </a>
    </section>
  );
}
