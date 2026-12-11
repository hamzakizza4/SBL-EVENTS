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
  coreColor: number;
  beamColor: number;
  trussColor: number;
  beamOpacity: number;
}

const MOOD_PRESETS: Record<MoodPreset, MoodConfig> = {
  gala: {
    label: 'Gala',
    keyColor: 0xfcfdff,
    rimColor: 0xf7b89b,
    coreColor: 0xa796e8,
    beamColor: 0xf7b89b,
    trussColor: 0x7cb3e6,
    beamOpacity: 0.13,
  },
  royal: {
    label: 'Royal',
    keyColor: 0xfff8f1,
    rimColor: 0xe6b57e,
    coreColor: 0xc29ef4,
    beamColor: 0xf5caa2,
    trussColor: 0x8f7fd6,
    beamOpacity: 0.16,
  },
  concert: {
    label: 'Concert',
    keyColor: 0xe8f3ff,
    rimColor: 0xff9d76,
    coreColor: 0x62a9f5,
    beamColor: 0x7bc2ff,
    trussColor: 0x4f74b8,
    beamOpacity: 0.2,
  },
};

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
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
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(65, 58, 125, 0.36)');
    grad.addColorStop(0.5, 'rgba(92, 108, 168, 0.14)');
    grad.addColorStop(1, 'rgba(235, 243, 252, 0)');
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
    const bgGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size * 0.5);
    bgGrad.addColorStop(0, '#F8FBFF');
    bgGrad.addColorStop(0.65, '#E9F0FC');
    bgGrad.addColorStop(1, '#DDD6F7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric stage tile rings & compass lines
    ctx.strokeStyle = 'rgba(91, 72, 163, 0.16)';
    ctx.lineWidth = 2;
    [70, 125, 180, 224].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(244, 166, 132, 0.48)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 152, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(92, 108, 168, 0.12)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
      ctx.lineTo(cx + Math.cos(a) * 235, cy + Math.sin(a) * 235);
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
    grad.addColorStop(0, '#1D2951');
    grad.addColorStop(0.5, '#4E458E');
    grad.addColorStop(1, '#2B5C8F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle sunset-peach light arc across the screen
    const glow = ctx.createRadialGradient(256, 128, 12, 256, 128, 220);
    glow.addColorStop(0, 'rgba(247, 184, 155, 0.42)');
    glow.addColorStop(0.55, 'rgba(156, 200, 236, 0.16)');
    glow.addColorStop(1, 'rgba(29, 41, 81, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 228);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FCE4D8';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CURVED P2.6 STAGE BACKDROP', 256, 86);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 38px "Bricolage Grotesque", sans-serif';
    ctx.fillText('SBL PAVILION', 256, 140);

    ctx.fillStyle = '#CFE3FA';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Clear-Span Architecture · Uganda', 256, 182);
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
 * Open atmospheric WebGL viewport holding an interactive multi-part SBL Clear-Span Pavilion:
 * stepped deck with concentric floor inlay, 4 lattice box-truss pillars, tensioned roof canopy,
 * curved P2.6 stage LED backdrop, sweeping volumetric beams, floating particle motes,
 * and a sleek unified bottom control dock for mood, exploded layers, and camera angles.
 */
export const Luxury3DFocalShowcase: React.FC<Luxury3DFocalShowcaseProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [mood, setMood] = useState<MoodPreset>('gala');
  const [isExploded, setIsExploded] = useState(false);
  const [cameraView, setCameraView] = useState<CameraPreset>('hero');

  // Refs synced to Three.js render loop without triggering scene teardown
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
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = false;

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

    // Balanced Studio Three-Point Rig
    const hemi = new THREE.HemisphereLight(0xf8fbff, 0xd4cdf3, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(MOOD_PRESETS.gala.keyColor, 2.3);
    keyLight.position.set(4.5, 6.8, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(MOOD_PRESETS.gala.rimColor, 1.45);
    rimLight.position.set(-4.5, 3.4, -3.5);
    scene.add(rimLight);

    const coreGlow = new THREE.PointLight(MOOD_PRESETS.gala.coreColor, 2.2, 7.5, 1.5);
    coreGlow.position.set(0, 1.15, 0);
    scene.add(coreGlow);

    // Grounded radial contact shadow
    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    scene.add(shadowPlane);

    // Master Pavilion Group
    const focalGroup = new THREE.Group();
    scene.add(focalGroup);

    // Materials with calibrated roughness/metalness contrast
    const trussMetal = new THREE.MeshStandardMaterial({
      color: MOOD_PRESETS.gala.trussColor,
      metalness: 0.82,
      roughness: 0.2,
    });

    const porcelainDeckMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7fe,
      metalness: 0.22,
      roughness: 0.36,
    });

    const deckInlayTex = createPavilionDeckTexture(maxAnisotropy);
    const deckTopMat = new THREE.MeshStandardMaterial({
      map: deckInlayTex,
      metalness: 0.14,
      roughness: 0.34,
    });

    const lavenderSlateMetal = new THREE.MeshStandardMaterial({
      color: 0x5c519d,
      metalness: 0.74,
      roughness: 0.24,
    });

    const canopyFabricMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbfcff,
      metalness: 0.02,
      roughness: 0.38,
      sheen: 0.7,
      sheenColor: new THREE.Color(0xdfd6fa),
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });

    const glassMaterial = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xc5b8f2,
          metalness: 0.22,
          roughness: 0.12,
          transparent: true,
          opacity: 0.52,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xdad0fb,
          metalness: 0.04,
          roughness: 0.06,
          transmission: 0.85,
          thickness: 0.9,
          ior: 1.52,
          clearcoat: 1,
          transparent: true,
          opacity: 0.94,
        });

    const emitterRingMat = new THREE.MeshStandardMaterial({
      color: MOOD_PRESETS.gala.beamColor,
      emissive: MOOD_PRESETS.gala.beamColor,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });

    const beamMat = new THREE.MeshBasicMaterial({
      color: MOOD_PRESETS.gala.beamColor,
      transparent: true,
      opacity: MOOD_PRESETS.gala.beamOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // 1. Stepped Stage Plinth & Inlaid Floor Surface (Y = 0..0.24)
    const deckGroup = new THREE.Group();
    focalGroup.add(deckGroup);

    const lowerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 2.02, 0.13, 64), porcelainDeckMat);
    lowerBase.position.y = 0.065;
    deckGroup.add(lowerBase);

    const upperDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.66, 0.1, 64), lavenderSlateMetal);
    upperDeck.position.y = 0.18;
    deckGroup.add(upperDeck);

    const inlaidFloorDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.015, 64), deckTopMat);
    inlaidFloorDisc.position.y = 0.236;
    deckGroup.add(inlaidFloorDisc);

    const baseTrimRing = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.02, 16, 72), trussMetal);
    baseTrimRing.rotation.x = Math.PI / 2;
    baseTrimRing.position.y = 0.235;
    deckGroup.add(baseTrimRing);

    // 2. Four Detailed Box-Truss Pillars with Cross Bracing & Base Gussets
    const trussPillarsGroup = new THREE.Group();
    focalGroup.add(trussPillarsGroup);

    const railGeo = new THREE.CylinderGeometry(0.022, 0.024, 1.88, 12);
    const strutGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.28, 8);
    const footGeo = new THREE.BoxGeometry(0.24, 0.06, 0.24);

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const radiusBottom = 1.32;
      const colPivot = new THREE.Group();
      colPivot.position.set(Math.cos(angle) * radiusBottom, 0.24, Math.sin(angle) * radiusBottom);
      colPivot.rotation.y = -angle;

      const foot = new THREE.Mesh(footGeo, lavenderSlateMetal);
      foot.position.y = 0.03;
      colPivot.add(foot);

      const towerTilt = new THREE.Group();
      towerTilt.position.set(-0.08, 0.04, 0);
      towerTilt.rotation.z = 0.16;
      colPivot.add(towerTilt);

      // Twin truss rails
      const outerRail = new THREE.Mesh(railGeo, trussMetal);
      outerRail.position.set(0.065, 0.94, 0);
      towerTilt.add(outerRail);

      const innerRail = new THREE.Mesh(railGeo, trussMetal);
      innerRail.position.set(-0.065, 0.94, 0);
      towerTilt.add(innerRail);

      // Horizontal & diagonal truss cross-braces
      for (let step = 0; step < 5; step++) {
        const yPos = 0.22 + step * 0.36;
        const brace = new THREE.Mesh(strutGeo, lavenderSlateMetal);
        brace.position.set(0, yPos, 0);
        brace.rotation.z = step % 2 === 0 ? 1.05 : -1.05;
        towerTilt.add(brace);
      }

      trussPillarsGroup.add(colPivot);
    }

    // 3. Curved P2.6 Panoramic LED Backdrop Screen (Explodes backward radially)
    const ledScreenGroup = new THREE.Group();
    ledScreenGroup.position.set(0, 1.05, -0.82);
    focalGroup.add(ledScreenGroup);

    const ledTex = createStageLedScreenTexture(maxAnisotropy);
    const screenFrameMat = new THREE.MeshStandardMaterial({
      color: 0x262e52,
      metalness: 0.78,
      roughness: 0.24,
    });
    const screenFaceMat = new THREE.MeshStandardMaterial({
      map: ledTex,
      emissiveMap: ledTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.32,
      roughness: 0.25,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    const screenBacking = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.18, 0.88, 32, 1, true, Math.PI * 0.72, Math.PI * 0.56),
      screenFrameMat
    );
    screenBacking.material.side = THREE.DoubleSide;
    ledScreenGroup.add(screenBacking);

    const screenDisplay = new THREE.Mesh(
      new THREE.CylinderGeometry(1.16, 1.16, 0.8, 32, 1, true, Math.PI * 0.74, Math.PI * 0.52),
      screenFaceMat
    );
    screenDisplay.rotation.y = Math.PI;
    ledScreenGroup.add(screenDisplay);

    // Two slender screen support legs
    const screenLegGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.65, 10);
    [-0.55, 0.55].forEach((xOffset) => {
      const leg = new THREE.Mesh(screenLegGeo, trussMetal);
      leg.position.set(xOffset, -0.52, -0.2);
      ledScreenGroup.add(leg);
    });

    // 4. Elevated Rigging Crown Halo + 4 Moving-Head Light Fixtures & Volumetric Cones
    const crownGroup = new THREE.Group();
    crownGroup.position.y = 1.98;
    focalGroup.add(crownGroup);

    const outerCrownRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.048, 20, 72), lavenderSlateMetal);
    outerCrownRing.rotation.x = Math.PI / 2;
    crownGroup.add(outerCrownRing);

    const topHaloRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.018, 16, 72), trussMetal);
    topHaloRing.rotation.x = Math.PI / 2;
    topHaloRing.position.y = 0.042;
    crownGroup.add(topHaloRing);

    const innerLightRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.016, 12, 64), emitterRingMat);
    innerLightRing.rotation.x = Math.PI / 2;
    innerLightRing.position.y = -0.025;
    crownGroup.add(innerLightRing);

    const lightBeams: THREE.Group[] = [];
    const fixtureGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.1, 14);
    const beamConeGeo = new THREE.ConeGeometry(0.28, 1.45, 24, 1, true);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const headPivot = new THREE.Group();
      headPivot.position.set(Math.cos(a) * 0.92, -0.05, Math.sin(a) * 0.92);
      headPivot.lookAt(0, -1.0, 0);

      const fixture = new THREE.Mesh(fixtureGeo, lavenderSlateMetal);
      fixture.rotation.x = Math.PI / 2;
      headPivot.add(fixture);

      const cone = new THREE.Mesh(beamConeGeo, beamMat);
      cone.rotation.x = -Math.PI / 2;
      cone.position.z = 0.78;
      headPivot.add(cone);

      crownGroup.add(headPivot);
      lightBeams.push(headPivot);
    }

    // 5. Sculpted Tensioned Clear-Span Pavilion Roof Canopy (Explodes upward cleanly)
    const canopyGroup = new THREE.Group();
    canopyGroup.position.y = 2.08;
    focalGroup.add(canopyGroup);

    const canopyCone = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.56, 8, 1, true), canopyFabricMat);
    canopyCone.position.y = 0.28;
    canopyCone.rotation.y = Math.PI / 8;
    canopyGroup.add(canopyCone);

    // 8 crisp architectural roof ribs
    const ribGeo = new THREE.CylinderGeometry(0.014, 0.016, 1.46, 10);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const rib = new THREE.Mesh(ribGeo, trussMetal);
      rib.position.set(Math.cos(a) * 0.67, 0.28, Math.sin(a) * 0.67);
      rib.rotation.y = -a;
      rib.rotation.z = 1.18;
      canopyGroup.add(rib);
    }

    const finialCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), emitterRingMat);
    finialCrown.position.y = 0.58;
    canopyGroup.add(finialCrown);

    // 6. Central Floating Acoustic Crystal Core & Gyroscopic Halo
    const coreAssembly = new THREE.Group();
    coreAssembly.position.y = 1.04;
    focalGroup.add(coreAssembly);

    const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), glassMaterial);
    crystalCore.scale.set(1, 1.36, 1);
    coreAssembly.add(crystalCore);

    const wireCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.47, 0),
      new THREE.MeshStandardMaterial({
        color: 0x7cb3e6,
        metalness: 0.78,
        roughness: 0.18,
        wireframe: true,
      })
    );
    wireCore.scale.set(1, 1.4, 1);
    coreAssembly.add(wireCore);

    const orbitingRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.013, 12, 64), emitterRingMat);
    orbitingRing.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    coreAssembly.add(orbitingRing);

    // 7. Instanced Ambient Floating Light Motes inside Pavilion
    const moteCount = 32;
    const moteGeo = new THREE.OctahedronGeometry(0.022, 0);
    const moteMat = new THREE.MeshBasicMaterial({
      color: 0xf7b89b,
      transparent: true,
      opacity: 0.65,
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

    // Animated state targets (exponentially damped every frame)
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

      // 1. Damped Mood Lighting Transitions
      const activeMood = MOOD_PRESETS[moodRef.current];
      const colorDamp = 1 - Math.exp(-5 * dt);
      keyLight.color.lerp(_tmpColor.setHex(activeMood.keyColor), colorDamp);
      rimLight.color.lerp(_tmpColor.setHex(activeMood.rimColor), colorDamp);
      coreGlow.color.lerp(_tmpColor.setHex(activeMood.coreColor), colorDamp);
      emitterRingMat.color.lerp(_tmpColor.setHex(activeMood.beamColor), colorDamp);
      emitterRingMat.emissive.lerp(_tmpColor.setHex(activeMood.beamColor), colorDamp);
      beamMat.color.lerp(_tmpColor.setHex(activeMood.beamColor), colorDamp);
      beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, activeMood.beamOpacity, 5, dt);
      trussMetal.color.lerp(_tmpColor.setHex(activeMood.trussColor), colorDamp);
      moteMat.color.lerp(_tmpColor.setHex(activeMood.beamColor), colorDamp);

      // 2. Damped Exploded Architecture Layer Separation
      const targetExplode = explodedRef.current ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 5.2, dt);
      canopyGroup.position.y = 2.08 + explodeFactor * 0.72;
      crownGroup.position.y = 1.98 + explodeFactor * 0.34;
      ledScreenGroup.position.z = -0.82 - explodeFactor * 0.42;
      deckGroup.position.y = -explodeFactor * 0.14;

      // 3. Smooth Camera Angle Transition (cancels automatically on arrival or user drag)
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

      // 4. Pavilion Kinematics & Volumetric Light Beam Sweep
      if (!prefersReducedMotion) {
        if (!isDragging) {
          focalGroup.rotation.y += 0.15 * dt;
        }
        coreAssembly.position.y = 1.04 + Math.sin(elapsed * 1.4) * 0.055;
        coreAssembly.rotation.y = elapsed * 0.32;
        orbitingRing.rotation.z = elapsed * 0.25;
        crownGroup.rotation.y = -elapsed * 0.09;
        finialCrown.rotation.y = elapsed * 0.6;

        lightBeams.forEach((beamPivot, i) => {
          const swing = Math.sin(elapsed * 0.85 + i * 1.5) * 0.12;
          beamPivot.rotation.z = swing;
        });

        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          const yCycle = ((s.baseY + elapsed * s.speed * 0.18) % 1.6) + 0.28;
          const swirlAngle = s.angle + elapsed * 0.18;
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
      className={`relative rounded-[32px] overflow-hidden min-w-0 border border-[#5C6CA8]/20 bg-gradient-to-br from-[#F3F8FE]/80 via-[#F1ECFC]/72 to-[#FDF0E7]/75 shadow-[0_28px_70px_-24px_rgba(64,74,142,0.22)] ${className}`}
    >
      {/* Top Minimal Architectural Label Overlay (unboxed, unobtrusive) */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between px-5 sm:px-6 pt-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#4E458E] font-semibold">
            20m Clear-Span Pavilion · Live 3D
          </p>
        </div>
        <span className="text-[11px] font-mono text-[#2B5C8F] inline-flex items-center gap-1.5 font-medium">
          <RotateCw className="w-3 h-3 text-[#4E458E]" />
          {hasInteracted ? 'Orbiting' : 'Drag to orbit'}
        </span>
      </div>

      {/* Dedicated Unobstructed 3D Canvas Viewport */}
      <div
        ref={mountRef}
        className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D clear-span event pavilion with canopy, trusses, and stage screen"
      >
        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#F4F8FD]">
            <p className="font-display text-lg font-bold text-[#18203B]">
              3D Pavilion Preview Paused
            </p>
            <p className="text-sm text-[#566085] mt-2 max-w-xs">
              Graphics context was suspended. Explore our 3D Stage Studio or book directly.
            </p>
          </div>
        )}
      </div>

      {/* Unified Compact Bottom Control Dock (Zero Viewport Center Occlusion) */}
      <div className="relative z-10 px-4 sm:px-5 pb-4 flex flex-wrap items-center justify-between gap-2">
        {/* Lighting Mood Selector */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-full bg-white/92 border border-[#5C6CA8]/20 shadow-sm"
          role="group"
          aria-label="Pavilion Lighting Mood"
        >
          <Sun className="w-3.5 h-3.5 text-[#B55432] ml-2 mr-0.5 shrink-0" />
          {(Object.keys(MOOD_PRESETS) as MoodPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleMoodChange(key)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                mood === key
                  ? 'bg-[#4E458E] text-white shadow-xs'
                  : 'text-[#566085] hover:text-[#18203B]'
              }`}
            >
              {MOOD_PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* Camera Angle + Canopy Explode Control */}
        <div className="inline-flex items-center gap-1.5 flex-wrap">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-full bg-white/92 border border-[#5C6CA8]/20 shadow-sm"
            role="group"
            aria-label="Pavilion Camera Angles"
          >
            <Compass className="w-3.5 h-3.5 text-[#2B5C8F] ml-2 mr-0.5 shrink-0" />
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((camKey) => (
              <button
                key={camKey}
                type="button"
                onClick={() => handleCameraPreset(camKey)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  cameraView === camKey
                    ? 'bg-[#2B5C8F] text-white shadow-xs'
                    : 'text-[#566085] hover:text-[#18203B]'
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
                ? 'bg-[#FCE4D8] text-[#B55432] border-[#E79E7F]'
                : 'bg-white/92 text-[#18203B] border-[#5C6CA8]/20 hover:border-[#4E458E]/40'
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
