import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL, afterDraw } from '../../utils/webgl';
import { getAgeingParams } from '../../utils/studioLogic';
import type { PlacementId } from '../../types/studio';

interface InkLab3DCanvasProps {
  designSvgMarkup?: string;
  customImageUrl?: string;
  placement: PlacementId;
  skinTone: string;
  scale: number; // 0.35..1.6
  rotationDeg: number; // -180..180
  offsetX: number; // -0.5..0.5 wraps radially around limb
  offsetY: number; // -0.4..0.4 moves along limb length
  ageYears: number; // 0..10
}

function buildLimbGeometry(placement: PlacementId): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  if (placement === 'forearm') {
    // Realistic tapered forearm from elbow cuff down to slender wrist
    pts.push(new THREE.Vector2(0.46, -1.75));
    pts.push(new THREE.Vector2(0.51, -1.25));
    pts.push(new THREE.Vector2(0.62, -0.45));
    pts.push(new THREE.Vector2(0.76, 0.4));
    pts.push(new THREE.Vector2(0.84, 1.15));
    pts.push(new THREE.Vector2(0.81, 1.75));
  } else if (placement === 'upper_arm') {
    pts.push(new THREE.Vector2(0.68, -1.75));
    pts.push(new THREE.Vector2(0.76, -0.9));
    pts.push(new THREE.Vector2(0.92, 0.05));
    pts.push(new THREE.Vector2(0.96, 0.95));
    pts.push(new THREE.Vector2(0.86, 1.75));
  } else if (placement === 'shoulder') {
    pts.push(new THREE.Vector2(0.72, -1.7));
    pts.push(new THREE.Vector2(0.82, -0.8));
    pts.push(new THREE.Vector2(0.98, 0.15));
    pts.push(new THREE.Vector2(1.06, 0.95));
    pts.push(new THREE.Vector2(0.84, 1.52));
    pts.push(new THREE.Vector2(0.32, 1.78));
  } else {
    // calf
    pts.push(new THREE.Vector2(0.48, -1.75));
    pts.push(new THREE.Vector2(0.54, -1.05));
    pts.push(new THREE.Vector2(0.78, -0.1));
    pts.push(new THREE.Vector2(0.9, 0.72));
    pts.push(new THREE.Vector2(0.82, 1.4));
    pts.push(new THREE.Vector2(0.75, 1.75));
  }
  const geo = new THREE.LatheGeometry(pts, 48);
  geo.computeVertexNormals();
  return geo;
}

export default function InkLab3DCanvas({
  designSvgMarkup,
  customImageUrl,
  placement,
  skinTone,
  scale,
  rotationDeg,
  offsetX,
  offsetY,
  ageYears,
}: InkLab3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const textureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasTexRef = useRef<THREE.CanvasTexture | null>(null);
  const limbMeshRef = useRef<THREE.Mesh | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const propsRef = useRef({
    skinTone,
    scale,
    rotationDeg,
    offsetX,
    offsetY,
    ageYears,
  });

  propsRef.current = { skinTone, scale, rotationDeg, offsetX, offsetY, ageYears };

  const paintSkinWithTattoo = () => {
    const canvas = textureCanvasRef.current;
    const tex = canvasTexRef.current;
    if (!canvas || !tex) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const { skinTone: tone, scale: sc, rotationDeg: rot, offsetX: ox, offsetY: oy, ageYears: yrs } =
      propsRef.current;

    // 1. Base skin tone gradient with subtle organic shading
    ctx.save();
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, w, h);

    // Subtle muscle shadow & skin warmth variation
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.12)');
    grad.addColorStop(0.25, 'rgba(255,235,210,0.06)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.02)');
    grad.addColorStop(0.75, 'rgba(255,235,210,0.05)');
    grad.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine pore grain speckle (deterministic pseudo-random so no flicker)
    ctx.fillStyle = 'rgba(0,0,0,0.045)';
    for (let i = 0; i < 650; i++) {
      const px = ((i * 733) % w);
      const py = ((i * 491) % h);
      ctx.fillRect(px, py, 2, 2);
    }

    // 2. Wrap tattoo design onto skin canvas using multiply blending + ageing blur/fade
    const img = loadedImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      const ageing = getAgeingParams(yrs);
      const drawX = w * 0.5 + ox * w * 0.72;
      const drawY = h * 0.5 - oy * h * 0.58;
      const baseSize = Math.min(w, h) * 0.42 * sc;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const drawW = aspect >= 1 ? baseSize : baseSize * aspect;
      const drawH = aspect >= 1 ? baseSize / aspect : baseSize;

      // Render horizontally wrapped copy so seams wrap cleanly around 360 degrees
      const offsets = [-w, 0, w];
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = ageing.opacity;
      ctx.filter = `blur(${ageing.blurPx}px) contrast(${ageing.contrast}) sepia(${ageing.warmth})`;

      offsets.forEach((shiftX) => {
        ctx.save();
        ctx.translate(drawX + shiftX, drawY);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      });
    }
    ctx.restore();
    tex.needsUpdate = true;
    requestRenderRef.current?.();
  };

  // Mount Three.js scene once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const w = mount.clientWidth || 560;
    const h = mount.clientHeight || 480;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x111010, 1);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111010);
    scene.fog = new THREE.FogExp2(0x111010, 0.08);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    camera.position.set(0, 0.25, 6.45);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 8.4;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0, 0);

    // Warm key + cool sky fill + subtle rim light for sculpted realistic skin contour
    const hemi = new THREE.HemisphereLight(0xdbe2f0, 0x261c16, 0.9);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffe6cc, 2.0);
    key.position.set(4, 3.8, 4.5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb08d57, 1.15);
    rim.position.set(-4.5, 1.5, -2.5);
    scene.add(rim);

    // Offscreen skin+tattoo wrapping texture canvas
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 1024;
    texCanvas.height = 1024;
    textureCanvasRef.current = texCanvas;

    const tex = new THREE.CanvasTexture(texCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    canvasTexRef.current = tex;

    const limbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      roughness: 0.62,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const limbGeo = buildLimbGeometry(placement);
    const limbMesh = new THREE.Mesh(limbGeo, limbMat);
    limbMesh.rotation.y = Math.PI; // Center texture UV seam on back side
    scene.add(limbMesh);
    limbMeshRef.current = limbMesh;

    // Grounded turntable ring below limb
    const ringGeo = new THREE.RingGeometry(0.95, 0.98, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xb08d57,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const baseRing = new THREE.Mesh(ringGeo, ringMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -1.92;
    scene.add(baseRing);

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const timers: number[] = [];

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) {
          afterDraw(renderer.getContext(), done, (id) => timers.push(id));
        } else {
          done();
        }
      });
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (disposed || !mount) return;
      const nw = mount.clientWidth || 560;
      const nh = mount.clientHeight || 480;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial paint
    paintSkinWithTattoo();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      tex.dispose();
      limbMesh.geometry.dispose();
      limbMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap sculpted geometry when placement changes
  useEffect(() => {
    const mesh = limbMeshRef.current;
    if (!mesh) return;
    const oldGeo = mesh.geometry;
    mesh.geometry = buildLimbGeometry(placement);
    oldGeo.dispose();
    requestRenderRef.current?.();
  }, [placement]);

  // Decode SVG or uploaded image into HTMLImageElement and repaint wrap texture
  useEffect(() => {
    let active = true;
    const src = customImageUrl
      ? customImageUrl
      : designSvgMarkup
      ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(designSvgMarkup)}`
      : '';

    if (!src) {
      loadedImgRef.current = null;
      paintSkinWithTattoo();
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      loadedImgRef.current = img;
      paintSkinWithTattoo();
    };
    img.onerror = () => {
      if (!active) return;
      loadedImgRef.current = null;
      paintSkinWithTattoo();
    };
    img.src = src;

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designSvgMarkup, customImageUrl]);

  // Repaint on transform, skin tone, or ageing change
  useEffect(() => {
    paintSkinWithTattoo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skinTone, scale, rotationDeg, offsetX, offsetY, ageYears]);

  if (webglError) {
    return (
      <div className="w-full h-[400px] md:h-[460px] bg-[#111010] border border-[#EDE6D9]/15 flex items-center justify-center p-6 text-center">
        <div>
          <p className="font-display text-lg text-[#EDE6D9]">3D Limb Preview Unavailable</p>
          <p className="mt-2 text-xs text-[#9E968A]">
            Switch to the Photo Try-On tab to upload your own arm photo and position this design.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[400px] md:h-[470px] bg-[#111010] border border-[#EDE6D9]/15 overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        data-testid="inklab-3d-canvas"
        aria-label="Rotatable 3D limb preview with wrapped tattoo design"
      />
      <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 bg-[#0B0B0B]/88 border border-[#EDE6D9]/15 text-[11px] text-[#CFC6B8]">
        Drag to orbit · Scroll to zoom
      </div>
    </div>
  );
}
