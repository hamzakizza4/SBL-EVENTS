import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Layers, Sun, Compass, RotateCw } from 'lucide-react';

type MoodPreset = 'gala' | 'royal' | 'concert';
type CameraPreset = 'hero' | 'aerial' | 'stage';

interface MoodConfig {
  label: string;
  keyColor: number;
  rimColor: number;
  neonPrimary: number;
  neonSecondary: number;
  coreColor: number;
  beamColor: number;
  trussColor: number;
  beamOpacity: number;
}

const MOOD_PRESETS: Record<MoodPreset, MoodConfig> = {
  gala: {
    label: 'Gala Neon',
    keyColor: 0xf4f8ff,
    rimColor: 0xff7aa8,
    neonPrimary: 0x22e3ff,
    neonSecondary: 0xa855f7,
    coreColor: 0x67e8f9,
    beamColor: 0x38bdf8,
    trussColor: 0x94b8e8,
    beamOpacity: 0.24,
  },
  royal: {
    label: 'Royal Gold',
    keyColor: 0xfff5e6,
    rimColor: 0xff4d8d,
    neonPrimary: 0xffca57,
    neonSecondary: 0xc084fc,
    coreColor: 0xfde047,
    beamColor: 0xfbbf24,
    trussColor: 0xb7a6e8,
    beamOpacity: 0.26,
  },
  concert: {
    label: 'Concert FX',
    keyColor: 0xe0f2fe,
    rimColor: 0xff4e8c,
    neonPrimary: 0x00f0ff,
    neonSecondary: 0xff3d8b,
    coreColor: 0x818cf8,
    beamColor: 0x22d3ee,
    trussColor: 0x60a5fa,
    beamOpacity: 0.3,
  },
};

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  hero: { pos: [4.35, 2.85, 4.9], target: [0, 1.08, 0], label: '3/4' },
  aerial: { pos: [0.3, 5.4, 3.8], target: [0, 0.9, 0], label: 'Top' },
  stage: { pos: [0, 1.75, 5.55], target: [0, 1.2, 0], label: 'Front' },
};

// Reusable module-scoped math objects to prevent GC inside render tick
const _targetCamVec = new THREE.Vector3();
const _targetLookVec = new THREE.Vector3();
const _tmpColor = new THREE.Color();
const _dummyMatrix = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
  } catch {
    return true;
  }
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(3, 6, 20, 0.85)');
    grad.addColorStop(0.45, 'rgba(10, 14, 40, 0.45)');
    grad.addColorStop(1, 'rgba(11, 16, 36, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createNeonPoolTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.35, 'rgba(180, 235, 255, 0.42)');
    grad.addColorStop(0.7, 'rgba(168, 85, 247, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createPavilionDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const bgGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.52);
    bgGrad.addColorStop(0, '#1B254D');
    bgGrad.addColorStop(0.55, '#131A38');
    bgGrad.addColorStop(1, '#0B1024');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Architectural metallic stage grid & concentric rings
    ctx.strokeStyle = 'rgba(125, 226, 255, 0.22)';
    ctx.lineWidth = 2;
    [68, 122, 178, 224].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(255, 122, 168, 0.48)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(168, 85, 247, 0.24)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      ctx.lineTo(cx + Math.cos(a) * 238, cy + Math.sin(a) * 238);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  tex.needsUpdate = true;
  return tex;
}

function createStageLedScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#090E23');
    grad.addColorStop(0.5, '#1D1A4A');
    grad.addColorStop(1, '#0C2446');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    const glow = ctx.createRadialGradient(256, 128, 10, 256, 128, 230);
    glow.addColorStop(0, 'rgba(34, 227, 255, 0.36)');
    glow.addColorStop(0.45, 'rgba(168, 85, 247, 0.24)');
    glow.addColorStop(0.8, 'rgba(255, 77, 141, 0.14)');
    glow.addColorStop(1, 'rgba(9, 14, 35, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = 'rgba(34, 227, 255, 0.6)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 228);

    ctx.strokeStyle = 'rgba(255, 122, 168, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(22, 22, 468, 212);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7DE2FF';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CURVED P2.6 NEON STAGE WALL', 256, 84);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 40px "Bricolage Grotesque", sans-serif';
    ctx.fillText('SBL PAVILION', 256, 140);

    ctx.fillStyle = '#FDE4D8';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Clear-Span Architecture · Uganda', 256, 184);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  tex.needsUpdate = true;
  return tex;
}

interface Luxury3DFocalShowcaseProps {
  className?: string;
}

/**
 * High-contrast atmospheric WebGL viewport showcasing a multi-part SBL Clear-Span Pavilion
 * with dynamic orbiting neon point lights, sweeping shadow-casting spot lighting,
 * volumetric additive concert beams, neon truss accents, and grounded contact shadows.
 */
export const Luxury3DFocalShowcase: React.FC<Luxury3DFocalShowcaseProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [mood, setMood] = useState<MoodPreset>('gala');
  const [isExploded, setIsExploded] = useState(false);
  const [cameraView, setCameraView] = useState<CameraPreset>('hero');

  const moodRef = useRef<MoodPreset>('gala');
  const explodedRef = useRef<boolean>(false);
  const camTransitionRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: CAMERA_PRESETS.hero.pos,
    target: CAMERA_PRESETS.hero.target,
  });

  const handleMoodChange = (next: MoodPreset) => {
    setMood(next);
    moodRef.current = next;
  };

  const handleToggleExplode = () => {
    setIsExploded((prev) => {
      const next = !prev;
      explodedRef.current = next;
      return next;
    });
  };

  const handleCameraPreset = (preset: CameraPreset) => {
    setCameraView(preset);
    const cfg = CAMERA_PRESETS[preset];
    camTransitionRef.current = {
      active: true,
      pos: cfg.pos,
      target: cfg.target,
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : isCoarsePointer ? 1.75 : 2)
    );
    renderer.setSize(container.clientWidth || 480, container.clientHeight || 480);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const domEl = renderer.domElement;
    domEl.style.width = '100%';
    domEl.style.height = '100%';
    domEl.style.display = 'block';
    domEl.style.outline = 'none';
    container.appendChild(domEl);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, domEl);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.target.set(...CAMERA_PRESETS.hero.target);

    const onControlsStart = () => {
      camTransitionRef.current.active = false;
      setHasInteracted(true);
    };
    controls.addEventListener('start', onControlsStart);

    // ---------------------------------------------------------
    // Dynamic Neon Studio + Real Cast Shadow Lighting Rig (<= 2 shadow casters)
    // ---------------------------------------------------------
    const hemi = new THREE.HemisphereLight(0xa5d8ff, 0x161233, 0.72);
    scene.add(hemi);

    const shadowRes = isSoftwareGl ? 512 : isCoarsePointer ? 1024 : 2048;

    const keyLight = new THREE.DirectionalLight(MOOD_PRESETS.gala.keyColor, 2.25);
    keyLight.position.set(4.2, 6.8, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -3.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3.2;
    scene.add(keyLight);

    // Sweeping Shadow-Casting Neon Stage Spotlight
    const stageSpotLight = new THREE.SpotLight(
      MOOD_PRESETS.gala.neonPrimary,
      6.4,
      16,
      Math.PI * 0.24,
      0.72,
      1.35
    );
    stageSpotLight.position.set(-2.9, 5.1, 2.7);
    stageSpotLight.target.position.set(0, 0.35, 0);
    stageSpotLight.castShadow = !isSoftwareGl;
    stageSpotLight.shadow.mapSize.set(1024, 1024);
    stageSpotLight.shadow.camera.near = 0.8;
    stageSpotLight.shadow.camera.far = 15;
    stageSpotLight.shadow.bias = -0.0004;
    stageSpotLight.shadow.normalBias = 0.02;
    scene.add(stageSpotLight);
    scene.add(stageSpotLight.target);

    const rimLight = new THREE.DirectionalLight(MOOD_PRESETS.gala.rimColor, 1.85);
    rimLight.position.set(-4.5, 3.3, -3.8);
    scene.add(rimLight);

    // Dual Orbiting Dynamic Neon Point Lights
    const neonOrbitA = new THREE.PointLight(MOOD_PRESETS.gala.neonPrimary, 4.2, 8.5, 1.5);
    neonOrbitA.position.set(2.5, 1.7, 1.2);
    scene.add(neonOrbitA);

    const neonOrbitB = new THREE.PointLight(MOOD_PRESETS.gala.neonSecondary, 3.9, 8.5, 1.5);
    neonOrbitB.position.set(-2.4, 1.4, -1.1);
    scene.add(neonOrbitB);

    const coreGlow = new THREE.PointLight(MOOD_PRESETS.gala.coreColor, 3.4, 7.5, 1.4);
    coreGlow.position.set(0, 1.15, 0);
    scene.add(coreGlow);

    // Grounded Contact Shadow + Real Shadow-Catcher Stage Plane + Neon Floor Reflection
    const shadowCatcherPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(9.2, 9.2),
      new THREE.ShadowMaterial({ color: 0x040614, opacity: 0.62 })
    );
    shadowCatcherPlane.rotation.x = -Math.PI / 2;
    shadowCatcherPlane.position.y = 0.001;
    shadowCatcherPlane.receiveShadow = true;
    scene.add(shadowCatcherPlane);

    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 5.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.88,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    scene.add(shadowPlane);

    const neonPoolTex = createNeonPoolTexture();
    const outerNeonFloorMat = new THREE.MeshBasicMaterial({
      map: neonPoolTex,
      color: MOOD_PRESETS.gala.neonSecondary,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const outerNeonFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), outerNeonFloorMat);
    outerNeonFloor.rotation.x = -Math.PI / 2;
    outerNeonFloor.position.y = 0.007;
    scene.add(outerNeonFloor);

    // Master Pavilion Group
    const focalGroup = new THREE.Group();
    scene.add(focalGroup);

    // Calibrated PBR Materials
    const trussMetal = new THREE.MeshStandardMaterial({
      color: MOOD_PRESETS.gala.trussColor,
      metalness: 0.86,
      roughness: 0.18,
    });

    const porcelainDeckMat = new THREE.MeshStandardMaterial({
      color: 0x1b2345,
      metalness: 0.42,
      roughness: 0.24,
    });

    const deckInlayTex = createPavilionDeckTexture(maxAnisotropy);
    const deckTopMat = new THREE.MeshStandardMaterial({
      map: deckInlayTex,
      metalness: 0.32,
      roughness: 0.22,
    });

    const lavenderSlateMetal = new THREE.MeshStandardMaterial({
      color: 0x2f3569,
      metalness: 0.78,
      roughness: 0.22,
    });

    const canopyFabricMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9e4ff,
      metalness: 0.06,
      roughness: 0.34,
      sheen: 0.85,
      sheenColor: new THREE.Color(0x93c5fd),
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });

    const glassMaterial = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          metalness: 0.26,
          roughness: 0.1,
          transparent: true,
          opacity: 0.6,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xbef2ff,
          metalness: 0.05,
          roughness: 0.05,
          transmission: 0.86,
          thickness: 1.0,
          ior: 1.56,
          clearcoat: 1,
          transparent: true,
          opacity: 0.96,
        });

    const emitterNeonPrimaryMat = new THREE.MeshStandardMaterial({
      color: MOOD_PRESETS.gala.neonPrimary,
      emissive: MOOD_PRESETS.gala.neonPrimary,
      emissiveIntensity: 1.85,
      roughness: 0.15,
    });

    const emitterNeonSecondaryMat = new THREE.MeshStandardMaterial({
      color: MOOD_PRESETS.gala.neonSecondary,
      emissive: MOOD_PRESETS.gala.neonSecondary,
      emissiveIntensity: 1.65,
      roughness: 0.15,
    });

    const beamMat = new THREE.MeshBasicMaterial({
      color: MOOD_PRESETS.gala.beamColor,
      transparent: true,
      opacity: MOOD_PRESETS.gala.beamOpacity,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const innerBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // 1. Stepped Stage Plinth, Inlaid Deck & Neon Perimeter Ring (Y = 0..0.24)
    const deckGroup = new THREE.Group();
    focalGroup.add(deckGroup);

    const lowerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.04, 0.13, 64), porcelainDeckMat);
    lowerBase.position.y = 0.065;
    lowerBase.receiveShadow = true;
    lowerBase.castShadow = true;
    deckGroup.add(lowerBase);

    const upperDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.68, 0.1, 64), lavenderSlateMetal);
    upperDeck.position.y = 0.18;
    upperDeck.receiveShadow = true;
    upperDeck.castShadow = true;
    deckGroup.add(upperDeck);

    const inlaidFloorDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.015, 64), deckTopMat);
    inlaidFloorDisc.position.y = 0.236;
    inlaidFloorDisc.receiveShadow = true;
    deckGroup.add(inlaidFloorDisc);

    const baseTrimRing = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.022, 16, 72), trussMetal);
    baseTrimRing.rotation.x = Math.PI / 2;
    baseTrimRing.position.y = 0.235;
    deckGroup.add(baseTrimRing);

    const plinthNeonRing = new THREE.Mesh(new THREE.TorusGeometry(1.91, 0.016, 12, 72), emitterNeonPrimaryMat);
    plinthNeonRing.rotation.x = Math.PI / 2;
    plinthNeonRing.position.y = 0.125;
    deckGroup.add(plinthNeonRing);

    const coreFloorGlowMat = new THREE.MeshBasicMaterial({
      map: neonPoolTex,
      color: MOOD_PRESETS.gala.coreColor,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreFloorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.85), coreFloorGlowMat);
    coreFloorGlow.rotation.x = -Math.PI / 2;
    coreFloorGlow.position.y = 0.246;
    deckGroup.add(coreFloorGlow);

    // 2. Four Box-Truss Pillars with Cross Bracing & Neon LED Strip Tubes
    const trussPillarsGroup = new THREE.Group();
    focalGroup.add(trussPillarsGroup);

    const railGeo = new THREE.CylinderGeometry(0.023, 0.025, 1.88, 12);
    const neonStripGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.66, 10);
    const strutGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.28, 8);
    const footGeo = new THREE.BoxGeometry(0.25, 0.06, 0.25);

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const radiusBottom = 1.32;
      const colPivot = new THREE.Group();
      colPivot.position.set(Math.cos(angle) * radiusBottom, 0.24, Math.sin(angle) * radiusBottom);
      colPivot.rotation.y = -angle;

      const foot = new THREE.Mesh(footGeo, lavenderSlateMetal);
      foot.position.y = 0.03;
      foot.castShadow = true;
      foot.receiveShadow = true;
      colPivot.add(foot);

      const towerTilt = new THREE.Group();
      towerTilt.position.set(-0.08, 0.04, 0);
      towerTilt.rotation.z = 0.16;
      colPivot.add(towerTilt);

      const outerRail = new THREE.Mesh(railGeo, trussMetal);
      outerRail.position.set(0.065, 0.94, 0);
      outerRail.castShadow = true;
      outerRail.receiveShadow = true;
      towerTilt.add(outerRail);

      const innerRail = new THREE.Mesh(railGeo, trussMetal);
      innerRail.position.set(-0.065, 0.94, 0);
      innerRail.castShadow = true;
      innerRail.receiveShadow = true;
      towerTilt.add(innerRail);

      // Glowing Neon LED Truss Accent Strip
      const neonBar = new THREE.Mesh(
        neonStripGeo,
        i % 2 === 0 ? emitterNeonPrimaryMat : emitterNeonSecondaryMat
      );
      neonBar.position.set(-0.09, 0.94, 0);
      towerTilt.add(neonBar);

      for (let step = 0; step < 5; step++) {
        const yPos = 0.22 + step * 0.36;
        const brace = new THREE.Mesh(strutGeo, lavenderSlateMetal);
        brace.position.set(0, yPos, 0);
        brace.rotation.z = step % 2 === 0 ? 1.05 : -1.05;
        brace.castShadow = true;
        towerTilt.add(brace);
      }

      trussPillarsGroup.add(colPivot);
    }

    // 3. Curved P2.6 Panoramic LED Backdrop Screen + Neon Frame
    const ledScreenGroup = new THREE.Group();
    ledScreenGroup.position.set(0, 1.05, -0.82);
    focalGroup.add(ledScreenGroup);

    const ledTex = createStageLedScreenTexture(maxAnisotropy);
    const screenFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1a203e,
      metalness: 0.82,
      roughness: 0.22,
    });
    const screenFaceMat = new THREE.MeshStandardMaterial({
      map: ledTex,
      emissiveMap: ledTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.62,
      roughness: 0.22,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    const screenBacking = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.18, 0.88, 32, 1, true, Math.PI * 0.72, Math.PI * 0.56),
      screenFrameMat
    );
    screenBacking.material.side = THREE.DoubleSide;
    screenBacking.castShadow = true;
    screenBacking.receiveShadow = true;
    ledScreenGroup.add(screenBacking);

    const screenDisplay = new THREE.Mesh(
      new THREE.CylinderGeometry(1.16, 1.16, 0.8, 32, 1, true, Math.PI * 0.74, Math.PI * 0.52),
      screenFaceMat
    );
    screenDisplay.rotation.y = Math.PI;
    ledScreenGroup.add(screenDisplay);

    // Top & Bottom Neon Trim Arcs framing the curved LED Wall
    const screenNeonTop = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.015, 10, 48, Math.PI * 0.56),
      emitterNeonPrimaryMat
    );
    screenNeonTop.rotation.x = Math.PI / 2;
    screenNeonTop.rotation.z = Math.PI * 0.22;
    screenNeonTop.position.y = 0.445;
    ledScreenGroup.add(screenNeonTop);

    const screenLegGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.65, 10);
    [-0.55, 0.55].forEach((xOffset) => {
      const leg = new THREE.Mesh(screenLegGeo, trussMetal);
      leg.position.set(xOffset, -0.52, -0.2);
      leg.castShadow = true;
      ledScreenGroup.add(leg);
    });

    // 4. Elevated Rigging Crown Halo + Dual Neon Rings + 4 Volumetric Moving Heads
    const crownGroup = new THREE.Group();
    crownGroup.position.y = 1.98;
    focalGroup.add(crownGroup);

    const outerCrownRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.048, 20, 72), lavenderSlateMetal);
    outerCrownRing.rotation.x = Math.PI / 2;
    outerCrownRing.castShadow = true;
    crownGroup.add(outerCrownRing);

    const topHaloRing = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.018, 16, 72), emitterNeonSecondaryMat);
    topHaloRing.rotation.x = Math.PI / 2;
    topHaloRing.position.y = 0.042;
    crownGroup.add(topHaloRing);

    const innerLightRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.018, 12, 64), emitterNeonPrimaryMat);
    innerLightRing.rotation.x = Math.PI / 2;
    innerLightRing.position.y = -0.025;
    crownGroup.add(innerLightRing);

    const lightBeams: THREE.Group[] = [];
    const fixtureGeo = new THREE.CylinderGeometry(0.046, 0.056, 0.11, 14);
    const beamConeGeo = new THREE.ConeGeometry(0.32, 1.56, 24, 1, true);
    const innerBeamGeo = new THREE.ConeGeometry(0.11, 1.48, 16, 1, true);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const headPivot = new THREE.Group();
      headPivot.position.set(Math.cos(a) * 0.92, -0.05, Math.sin(a) * 0.92);
      headPivot.lookAt(0, -1.0, 0);

      const fixture = new THREE.Mesh(fixtureGeo, lavenderSlateMetal);
      fixture.rotation.x = Math.PI / 2;
      fixture.castShadow = true;
      headPivot.add(fixture);

      const cone = new THREE.Mesh(beamConeGeo, beamMat);
      cone.rotation.x = -Math.PI / 2;
      cone.position.z = 0.82;
      headPivot.add(cone);

      const innerCore = new THREE.Mesh(innerBeamGeo, innerBeamMat);
      innerCore.rotation.x = -Math.PI / 2;
      innerCore.position.z = 0.78;
      headPivot.add(innerCore);

      crownGroup.add(headPivot);
      lightBeams.push(headPivot);
    }

    // 5. Tensioned Clear-Span Pavilion Roof Canopy
    const canopyGroup = new THREE.Group();
    canopyGroup.position.y = 2.08;
    focalGroup.add(canopyGroup);

    const canopyCone = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.56, 8, 1, true), canopyFabricMat);
    canopyCone.position.y = 0.28;
    canopyCone.rotation.y = Math.PI / 8;
    canopyCone.castShadow = true;
    canopyCone.receiveShadow = true;
    canopyGroup.add(canopyCone);

    const ribGeo = new THREE.CylinderGeometry(0.015, 0.017, 1.46, 10);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const rib = new THREE.Mesh(ribGeo, trussMetal);
      rib.position.set(Math.cos(a) * 0.67, 0.28, Math.sin(a) * 0.67);
      rib.rotation.y = -a;
      rib.rotation.z = 1.18;
      rib.castShadow = true;
      canopyGroup.add(rib);
    }

    const finialCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), emitterNeonPrimaryMat);
    finialCrown.position.y = 0.58;
    canopyGroup.add(finialCrown);

    // 6. Central Floating Neon Crystal Core & Gyroscopic Halo
    const coreAssembly = new THREE.Group();
    coreAssembly.position.y = 1.04;
    focalGroup.add(coreAssembly);

    const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), glassMaterial);
    crystalCore.scale.set(1, 1.36, 1);
    crystalCore.castShadow = true;
    coreAssembly.add(crystalCore);

    const wireCoreMat = new THREE.MeshStandardMaterial({
      color: MOOD_PRESETS.gala.neonPrimary,
      emissive: MOOD_PRESETS.gala.neonPrimary,
      emissiveIntensity: 0.75,
      metalness: 0.85,
      roughness: 0.14,
      wireframe: true,
    });
    const wireCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.47, 0), wireCoreMat);
    wireCore.scale.set(1, 1.4, 1);
    coreAssembly.add(wireCore);

    const orbitingRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.014, 12, 64), emitterNeonSecondaryMat);
    orbitingRing.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    coreAssembly.add(orbitingRing);

    // 7. Instanced Neon Light Motes Inside Pavilion
    const moteCount = 36;
    const moteGeo = new THREE.OctahedronGeometry(0.024, 0);
    const moteMat = new THREE.MeshBasicMaterial({
      color: MOOD_PRESETS.gala.neonPrimary,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const moteMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    moteMesh.frustumCulled = false;
    const moteSeeds = Array.from({ length: moteCount }, (_, idx) => ({
      angle: (idx / moteCount) * Math.PI * 2 + (idx % 3) * 0.4,
      radius: 0.35 + ((idx * 17) % 10) * 0.095,
      baseY: 0.35 + ((idx * 23) % 10) * 0.145,
      speed: 0.35 + ((idx * 7) % 5) * 0.12,
      scale: 0.65 + ((idx * 13) % 5) * 0.14,
    }));
    focalGroup.add(moteMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerHoverX = 0;
    let pointerHoverY = 0;
    let isDragging = false;

    const onPointerDown = () => {
      isDragging = true;
      setHasInteracted(true);
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerHoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerHoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointermove', onPointerMove);

    let rafId = 0;
    let timeoutId: number | null = null;
    let disposed = false;
    const clock = new THREE.Clock();
    let explodeFactor = 0;

    const afterDraw = (nextTick: () => void) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(nextTick);
        return;
      }
      const gl = renderer.getContext();
      if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          gl.deleteSync(sync);
        }
      }
      timeoutId = window.setTimeout(() => {
        if (!disposed) rafId = requestAnimationFrame(nextTick);
      }, 80);
    };

    const animate = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      const dt = Math.min(clock.getDelta() || 0.016, 0.05);

      // 1. Damped Neon Mood Lighting Transitions
      const activeMood = MOOD_PRESETS[moodRef.current];
      const colorDamp = 1 - Math.exp(-5 * dt);
      keyLight.color.lerp(_tmpColor.setHex(activeMood.keyColor), colorDamp);
      rimLight.color.lerp(_tmpColor.setHex(activeMood.rimColor), colorDamp);
      stageSpotLight.color.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);
      neonOrbitA.color.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);
      neonOrbitB.color.lerp(_tmpColor.setHex(activeMood.neonSecondary), colorDamp);
      coreGlow.color.lerp(_tmpColor.setHex(activeMood.coreColor), colorDamp);
      emitterNeonPrimaryMat.color.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);
      emitterNeonPrimaryMat.emissive.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);
      emitterNeonSecondaryMat.color.lerp(_tmpColor.setHex(activeMood.neonSecondary), colorDamp);
      emitterNeonSecondaryMat.emissive.lerp(_tmpColor.setHex(activeMood.neonSecondary), colorDamp);
      wireCoreMat.color.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);
      wireCoreMat.emissive.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);
      beamMat.color.lerp(_tmpColor.setHex(activeMood.beamColor), colorDamp);
      beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, activeMood.beamOpacity, 5, dt);
      trussMetal.color.lerp(_tmpColor.setHex(activeMood.trussColor), colorDamp);
      moteMat.color.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);
      outerNeonFloorMat.color.lerp(_tmpColor.setHex(activeMood.neonSecondary), colorDamp);
      coreFloorGlowMat.color.lerp(_tmpColor.setHex(activeMood.neonPrimary), colorDamp);

      // 2. Damped Exploded Architecture Layer Separation
      const targetExplode = explodedRef.current ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 5.2, dt);
      canopyGroup.position.y = 2.08 + explodeFactor * 0.72;
      crownGroup.position.y = 1.98 + explodeFactor * 0.34;
      ledScreenGroup.position.z = -0.82 - explodeFactor * 0.42;
      deckGroup.position.y = -explodeFactor * 0.14;

      // 3. Smooth Camera Angle Transition
      if (camTransitionRef.current.active) {
        _targetCamVec.set(...camTransitionRef.current.pos);
        _targetLookVec.set(...camTransitionRef.current.target);
        const camDamp = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(_targetCamVec, camDamp);
        controls.target.lerp(_targetLookVec, camDamp);
        if (camera.position.distanceTo(_targetCamVec) < 0.025) {
          camTransitionRef.current.active = false;
        }
      }

      // 4. Dynamic Neon Light Orbiting, Pulsing & Shadow Sweep
      if (!prefersReducedMotion) {
        if (!isDragging) {
          focalGroup.rotation.y += 0.15 * dt;
        }

        // Orbiting dynamic neon perimeter lights
        neonOrbitA.position.set(
          Math.cos(elapsed * 0.75) * 2.65,
          1.45 + Math.sin(elapsed * 1.1) * 0.38,
          Math.sin(elapsed * 0.75) * 2.65
        );
        neonOrbitA.intensity = 3.8 + Math.sin(elapsed * 2.2) * 0.9;

        neonOrbitB.position.set(
          Math.cos(-elapsed * 0.62 + Math.PI) * 2.45,
          1.25 + Math.cos(elapsed * 1.3) * 0.32,
          Math.sin(-elapsed * 0.62 + Math.PI) * 2.45
        );
        neonOrbitB.intensity = 3.6 + Math.cos(elapsed * 1.9) * 0.85;

        // Subtle sweeping shadow-casting overhead stage spotlight
        stageSpotLight.position.x = -2.6 + Math.sin(elapsed * 0.45) * 1.45;
        stageSpotLight.position.z = 2.5 + Math.cos(elapsed * 0.45) * 0.85;
        coreGlow.intensity = 3.1 + Math.sin(elapsed * 2.4) * 0.75;

        emitterNeonPrimaryMat.emissiveIntensity = 1.65 + Math.sin(elapsed * 2.2) * 0.45;
        emitterNeonSecondaryMat.emissiveIntensity = 1.55 + Math.cos(elapsed * 1.8) * 0.42;
        coreFloorGlowMat.opacity = 0.48 + Math.sin(elapsed * 1.4) * 0.14;

        coreAssembly.position.y = 1.04 + Math.sin(elapsed * 1.4) * 0.055;
        coreAssembly.rotation.y = elapsed * 0.34;
        orbitingRing.rotation.z = elapsed * 0.28;
        crownGroup.rotation.y = -elapsed * 0.09;
        finialCrown.rotation.y = elapsed * 0.6;

        lightBeams.forEach((beamPivot, i) => {
          const swing = Math.sin(elapsed * 0.95 + i * 1.5) * 0.14;
          beamPivot.rotation.z = swing;
        });

        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          const yCycle = ((s.baseY + elapsed * s.speed * 0.18) % 1.6) + 0.28;
          const swirlAngle = s.angle + elapsed * 0.2;
          _dummyMatrix.position.set(
            Math.cos(swirlAngle) * s.radius,
            yCycle,
            Math.sin(swirlAngle) * s.radius
          );
          _dummyMatrix.rotation.set(elapsed * s.speed, elapsed * 0.5, 0);
          _dummyMatrix.scale.setScalar(s.scale);
          _dummyMatrix.updateMatrix();
          moteMesh.setMatrixAt(i, _dummyMatrix.matrix);
        }
        moteMesh.instanceMatrix.needsUpdate = true;

        focalGroup.rotation.x = THREE.MathUtils.damp(focalGroup.rotation.x, pointerHoverY * 0.035, 4.5, dt);
        focalGroup.rotation.z = THREE.MathUtils.damp(focalGroup.rotation.z, -pointerHoverX * 0.035, 4.5, dt);
      } else {
        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          _dummyMatrix.position.set(Math.cos(s.angle) * s.radius, s.baseY, Math.sin(s.angle) * s.radius);
          _dummyMatrix.scale.setScalar(s.scale);
          _dummyMatrix.updateMatrix();
          moteMesh.setMatrixAt(i, _dummyMatrix.matrix);
        }
        moteMesh.instanceMatrix.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);
      afterDraw(animate);
    };

    rafId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(200, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (timeoutId !== null) clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);

      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      envTarget.dispose();
      pmrem.dispose();
      shadowTex.dispose();
      neonPoolTex.dispose();
      deckInlayTex.dispose();
      ledTex.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div
      className={`relative rounded-[32px] overflow-hidden min-w-0 border border-[#7D8CE0]/28 bg-gradient-to-br from-[#0B1024] via-[#151D3D] to-[#231942] shadow-[0_34px_88px_-22px_rgba(24,32,59,0.52),0_0_48px_-14px_rgba(78,69,142,0.38)] ${className}`}
    >
      {/* Dynamic Neon Ambient Halos behind WebGL Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/4 w-72 h-72 rounded-full opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(34, 227, 255, 0.42) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-1/5 w-80 h-72 rounded-full opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(255, 77, 141, 0.36) 0%, rgba(168, 85, 247, 0.24) 45%, transparent 72%)',
        }}
      />

      {/* Top Minimal Architectural Label Overlay */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between px-5 sm:px-6 pt-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#7DE2FF] font-semibold">
            20m Clear-Span Pavilion · Live Neon 3D
          </p>
        </div>
        <span className="text-[11px] font-mono text-[#D6DCFF] inline-flex items-center gap-1.5 font-medium">
          <RotateCw className="w-3 h-3 text-[#7DE2FF]" />
          {hasInteracted ? 'Orbiting' : 'Drag to orbit'}
        </span>
      </div>

      {/* Dedicated Unobstructed 3D Canvas Viewport */}
      <div
        ref={mountRef}
        className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D clear-span event pavilion with dynamic neon lighting and cast shadows"
      >
        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#0F152E]">
            <p className="font-display text-lg font-bold text-white">
              3D Pavilion Preview Paused
            </p>
            <p className="text-sm text-[#B7C4E8] mt-2 max-w-xs">
              Graphics context was suspended. Explore our 3D Stage Studio or book directly.
            </p>
          </div>
        )}
      </div>

      {/* Unified Compact Bottom Control Dock (Solid dark-rgba surface, zero backdrop-blur over WebGL) */}
      <div className="relative z-10 px-4 sm:px-5 pb-4 flex flex-wrap items-center justify-between gap-2">
        {/* Neon Lighting Mood Selector */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0F1530]/92 border border-white/15 shadow-sm"
          role="group"
          aria-label="Pavilion Neon Lighting Mood"
        >
          <Sun className="w-3.5 h-3.5 text-[#7DE2FF] ml-2 mr-0.5 shrink-0" />
          {(Object.keys(MOOD_PRESETS) as MoodPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleMoodChange(key)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                mood === key
                  ? 'bg-gradient-to-r from-[#22D3EE] to-[#8B5CF6] text-[#090E23] shadow-xs'
                  : 'text-[#C8D3F5] hover:text-white'
              }`}
            >
              {MOOD_PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* Camera Angle + Canopy Explode Control */}
        <div className="inline-flex items-center gap-1.5 flex-wrap">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0F1530]/92 border border-white/15 shadow-sm"
            role="group"
            aria-label="Pavilion Camera Angles"
          >
            <Compass className="w-3.5 h-3.5 text-[#FF94BE] ml-2 mr-0.5 shrink-0" />
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((camKey) => (
              <button
                key={camKey}
                type="button"
                onClick={() => handleCameraPreset(camKey)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  cameraView === camKey
                    ? 'bg-[#4E458E] text-white shadow-xs'
                    : 'text-[#C8D3F5] hover:text-white'
                }`}
              >
                {CAMERA_PRESETS[camKey].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleExplode}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer whitespace-nowrap shadow-sm ${
              isExploded
                ? 'bg-[#FF6B9D] text-[#090E23] border-[#FF94BE]'
                : 'bg-[#0F1530]/92 text-white border-white/15 hover:border-[#7DE2FF]/60'
            }`}
            title="Separate pavilion canopy, truss halo, and LED screen layers"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isExploded ? 'Assemble' : 'Explode Rig'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
