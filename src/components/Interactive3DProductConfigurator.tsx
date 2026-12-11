import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SlidersHorizontal, ChevronDown, ChevronUp, ArrowUpRight, RotateCcw } from 'lucide-react';
import { HoldToActionButton } from './HoldToActionButton';

export type ConfiguratorProductId = 'pavilion' | 'truss' | 'ledwall' | 'audio';
export type FinishOptionId = 'powderblue' | 'lavender' | 'peach' | 'indigo';
export type LightingMoodId = 'pastel' | 'studio' | 'sunset';
export type CameraPresetId = 'iso' | 'front' | 'top';

interface ProductSpec {
  id: ConfiguratorProductId;
  name: string;
  bookingTitle: string;
  specLine: string;
  capacityNote: string;
  priceRate: string;
}

const PRODUCTS: ProductSpec[] = [
  {
    id: 'pavilion',
    name: 'Mega Pavilion',
    bookingTitle: '20m Clear-Span Mega Pavilion',
    specLine: 'Anodized Aluminum Arch · Acoustic Canopy · Perimeter Uplight Deck',
    capacityNote: '500 – 1,500 Guests',
    priceRate: 'From UGX 4.5M',
  },
  {
    id: 'truss',
    name: 'Box Truss Rig',
    bookingTitle: 'Concert Aluminum Box Truss System',
    specLine: '4-Tower Ground Support · 6x Beam Moving Heads · 2.5T Load Rating',
    capacityNote: 'Concerts & Festivals',
    priceRate: 'From UGX 3.2M',
  },
  {
    id: 'ledwall',
    name: 'Curved LED Wall',
    bookingTitle: 'Curved P2.6 Indoor/Outdoor LED Wall',
    specLine: '4K Seamless Matte Panels · Spine Rigging · Dual Sub Array Base',
    capacityNote: 'Keynotes & Live Broadcast',
    priceRate: 'From UGX 2.8M',
  },
  {
    id: 'audio',
    name: 'Line Array Tower',
    bookingTitle: 'Imperial Line Array Acoustic System',
    specLine: 'Dual-Hang Acoustic Elements · Triple 18" Sub Cabinets · DSP Stage Rack',
    capacityNote: '2,000+ Audience Throw',
    priceRate: 'From UGX 2.5M',
  },
];

const FINISHES: { id: FinishOptionId; label: string; hex: string; metalness: number; roughness: number }[] = [
  { id: 'powderblue', label: 'Powder Blue', hex: '#7DB5E8', metalness: 0.72, roughness: 0.22 },
  { id: 'lavender', label: 'Soft Lavender', hex: '#A996EA', metalness: 0.68, roughness: 0.24 },
  { id: 'peach', label: 'Sunset Peach', hex: '#F4A684', metalness: 0.76, roughness: 0.24 },
  { id: 'indigo', label: 'Twilight Slate', hex: '#435185', metalness: 0.62, roughness: 0.32 },
];

const LIGHTING_MOODS: { id: LightingMoodId; label: string; keyHex: number; rimHex: number; keyIntensity: number }[] = [
  { id: 'pastel', label: 'Powder Sky', keyHex: 0xf6faff, rimHex: 0xb9a8ee, keyIntensity: 2.35 },
  { id: 'studio', label: 'Lavender Haze', keyHex: 0xf4f0fd, rimHex: 0x8cc2ef, keyIntensity: 2.15 },
  { id: 'sunset', label: 'Sunset Glow', keyHex: 0xfff3eb, rimHex: 0xf7b89b, keyIntensity: 2.25 },
];

const CAMERA_PRESETS: Record<CameraPresetId, [number, number, number]> = {
  iso: [4.8, 3.1, 5.2],
  front: [0.0, 2.0, 6.2],
  top: [0.01, 6.4, 2.2],
};

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(name);
  } catch {
    return true;
  }
}

function makeFloorShadow(): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 8, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(67, 81, 133, 0.34)');
    g.addColorStop(0.5, 'rgba(130, 146, 200, 0.14)');
    g.addColorStop(1, 'rgba(235, 243, 252, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

interface ExplodablePart {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeVec: THREE.Vector3;
}

interface Interactive3DProductConfiguratorProps {
  onBookConfigured: (productTitle: string) => void;
}

export const Interactive3DProductConfigurator: React.FC<Interactive3DProductConfiguratorProps> = ({
  onBookConfigured,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const [selectedProduct, setSelectedProduct] = useState<ConfiguratorProductId>('pavilion');
  const [selectedFinish, setSelectedFinish] = useState<FinishOptionId>('powderblue');
  const [lightingMood, setLightingMood] = useState<LightingMoodId>('pastel');
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('iso');
  const [controlsExpanded, setControlsExpanded] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);

  // Refs synced to imperative Three.js scene (prevents WebGL tear-down on UI state change)
  const configStateRef = useRef({
    product: selectedProduct,
    finish: selectedFinish,
    mood: lightingMood,
    explode: explodeFactor,
    cameraPreset,
    cameraResetPending: false,
  });

  useEffect(() => {
    configStateRef.current.product = selectedProduct;
    configStateRef.current.finish = selectedFinish;
    configStateRef.current.mood = lightingMood;
    configStateRef.current.explode = explodeFactor;
  }, [selectedProduct, selectedFinish, lightingMood, explodeFactor]);

  const triggerCameraPreset = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    configStateRef.current.cameraPreset = preset;
    configStateRef.current.cameraResetPending = true;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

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
    renderer.setSize(container.clientWidth || 720, container.clientHeight || 480);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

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
    const onContextRestored = () => setContextLost(false);
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.iso);

    const controls = new OrbitControls(camera, domEl);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0, 0.95, 0);

    // Subtle architectural horizon grid ring on floor
    const gridHelper = new THREE.PolarGridHelper(3.4, 8, 4, 64, 0xb2c8e4, 0xd8d2f4);
    gridHelper.position.y = 0.002;
    scene.add(gridHelper);

    const shadowTex = makeFloorShadow();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 6.8),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.78 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    scene.add(shadowPlane);

    // Lights
    const hemi = new THREE.HemisphereLight(0xf6f9fe, 0xdcd6f7, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf6faff, 2.35);
    keyLight.position.set(5, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb9a8ee, 1.35);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Shared configurable materials
    const primaryFinishMat = new THREE.MeshStandardMaterial({
      color: 0x7db5e8,
      metalness: 0.72,
      roughness: 0.22,
    });

    const obsidianBaseMat = new THREE.MeshStandardMaterial({
      color: 0xeaf1fb,
      metalness: 0.25,
      roughness: 0.34,
    });

    const slateTrimMat = new THREE.MeshStandardMaterial({
      color: 0x5c6ca8,
      metalness: 0.55,
      roughness: 0.28,
    });

    const emitterMat = new THREE.MeshStandardMaterial({
      color: 0xf7b89b,
      emissive: 0xf4a27d,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    });

    const canopyGlassMat = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xd4e6fa,
          metalness: 0.15,
          roughness: 0.2,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xe6e0fa,
          metalness: 0.04,
          roughness: 0.14,
          transmission: 0.72,
          thickness: 0.3,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
        });

    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const explodableRegistry: Record<ConfiguratorProductId, ExplodablePart[]> = {
      pavilion: [],
      truss: [],
      ledwall: [],
      audio: [],
    };

    const registerPart = (
      pid: ConfiguratorProductId,
      parent: THREE.Group,
      obj: THREE.Object3D,
      explodeVec: THREE.Vector3
    ) => {
      parent.add(obj);
      explodableRegistry[pid].push({
        obj,
        basePos: obj.position.clone(),
        explodeVec,
      });
    };

    // 1. PRODUCT: MEGA PAVILION
    const pavilionGroup = new THREE.Group();
    stageRoot.add(pavilionGroup);

    const pavFloor = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.16, 2.6), obsidianBaseMat);
    pavFloor.position.set(0, 0.08, 0);
    registerPart('pavilion', pavilionGroup, pavFloor, new THREE.Vector3(0, -0.25, 0));

    const pavStage = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.06, 2.0), slateTrimMat);
    pavStage.position.set(0, 0.19, 0);
    registerPart('pavilion', pavilionGroup, pavStage, new THREE.Vector3(0, 0.05, 0));

    const pavPillarsGroup = new THREE.Group();
    for (const sx of [-1.55, 0, 1.55]) {
      for (const sz of [-1.1, 1.1]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.48, 0.09), primaryFinishMat);
        col.position.set(sx, 0.9, sz);
        pavPillarsGroup.add(col);
      }
    }
    registerPart('pavilion', pavilionGroup, pavPillarsGroup, new THREE.Vector3(0, 0.42, 0));

    const pavRibsGroup = new THREE.Group();
    for (const sx of [-1.55, 0, 1.55]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.036, 12, 32, Math.PI), primaryFinishMat);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(sx, 1.62, 0);
      pavRibsGroup.add(arch);
    }
    const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.06, 0.07), primaryFinishMat);
    ridgeBeam.position.set(0, 2.74, 0);
    pavRibsGroup.add(ridgeBeam);
    registerPart('pavilion', pavilionGroup, pavRibsGroup, new THREE.Vector3(0, 0.95, 0));

    const canopyMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 3.2, 24, 1, true, 0, Math.PI),
      canopyGlassMat
    );
    canopyMesh.rotation.set(0, Math.PI / 2, Math.PI / 2);
    canopyMesh.position.set(0, 1.64, 0);
    registerPart('pavilion', pavilionGroup, canopyMesh, new THREE.Vector3(0, 1.55, 0));

    // 2. PRODUCT: CONCERT BOX TRUSS RIG
    const trussGroup = new THREE.Group();
    stageRoot.add(trussGroup);

    const trussDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.2), obsidianBaseMat);
    trussDeck.position.set(0, 0.11, 0);
    registerPart('truss', trussGroup, trussDeck, new THREE.Vector3(0, -0.25, 0));

    const trussTowers = new THREE.Group();
    for (const tx of [-1.45, 1.45]) {
      for (const tz of [-0.9, 0.9]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.14), primaryFinishMat);
        tower.position.set(tx, 1.25, tz);
        trussTowers.add(tower);

        const baseplate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.32), slateTrimMat);
        baseplate.position.set(tx, 0.24, tz);
        trussTowers.add(baseplate);
      }
    }
    registerPart('truss', trussGroup, trussTowers, new THREE.Vector3(0, 0.35, 0));

    const overheadGrid = new THREE.Group();
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.14, 0.14), primaryFinishMat);
    frontBeam.position.set(0, 2.34, 0.9);
    overheadGrid.add(frontBeam);

    const backBeam = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.14, 0.14), primaryFinishMat);
    backBeam.position.set(0, 2.34, -0.9);
    overheadGrid.add(backBeam);

    for (const sx of [-1.45, 0, 1.45]) {
      const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.85), slateTrimMat);
      sideBeam.position.set(sx, 2.34, 0);
      overheadGrid.add(sideBeam);
    }
    registerPart('truss', trussGroup, overheadGrid, new THREE.Vector3(0, 0.95, 0));

    const fixturesGroup = new THREE.Group();
    for (let i = -2; i <= 2; i++) {
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.18, 16), obsidianBaseMat);
      housing.position.set(i * 0.56, 2.15, 0.9);
      fixturesGroup.add(housing);

      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), emitterMat);
      lens.position.set(i * 0.56, 2.05, 0.9);
      fixturesGroup.add(lens);
    }
    registerPart('truss', trussGroup, fixturesGroup, new THREE.Vector3(0, 1.45, 0.55));

    // 3. PRODUCT: CURVED P2.6 LED WALL
    const ledGroup = new THREE.Group();
    stageRoot.add(ledGroup);

    const ledBallast = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 1.5), obsidianBaseMat);
    ledBallast.position.set(0, 0.12, 0);
    registerPart('ledwall', ledGroup, ledBallast, new THREE.Vector3(0, -0.25, 0));

    const spineFrame = new THREE.Group();
    for (const ax of [-1.25, -0.42, 0.42, 1.25]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 0.18), primaryFinishMat);
      rib.position.set(ax, 1.24, -0.22);
      spineFrame.add(rib);
    }
    registerPart('ledwall', ledGroup, spineFrame, new THREE.Vector3(0, 0.25, -0.65));

    const ledScreenPanels = new THREE.Group();
    for (let col = -2; col <= 2; col++) {
      const angle = col * 0.16;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.72, 0.06), slateTrimMat);
      panel.position.set(Math.sin(angle) * 2.15, 1.28, -Math.cos(angle) * 0.35 + 0.32);
      panel.rotation.y = -angle;
      ledScreenPanels.add(panel);

      const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.07), emitterMat);
      glowStrip.position.set(Math.sin(angle) * 2.15, 1.28 + (col % 2 === 0 ? 0.32 : -0.25), -Math.cos(angle) * 0.35 + 0.33);
      glowStrip.rotation.y = -angle;
      ledScreenPanels.add(glowStrip);
    }
    registerPart('ledwall', ledGroup, ledScreenPanels, new THREE.Vector3(0, 0.45, 0.72));

    const ledHeaderBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.22), primaryFinishMat);
    ledHeaderBar.position.set(0, 2.3, 0);
    registerPart('ledwall', ledGroup, ledHeaderBar, new THREE.Vector3(0, 1.15, 0));

    // 4. PRODUCT: IMPERIAL LINE ARRAY TOWER
    const audioGroup = new THREE.Group();
    stageRoot.add(audioGroup);

    const audioSubDeck = new THREE.Group();
    for (const side of [-1.15, 1.15]) {
      for (let row = 0; row < 2; row++) {
        const subBox = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.78), obsidianBaseMat);
        subBox.position.set(side, 0.23 + row * 0.48, 0.1);
        audioSubDeck.add(subBox);

        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.04, 0.8), primaryFinishMat);
        trim.position.set(side, 0.46 + row * 0.48, 0.1);
        audioSubDeck.add(trim);
      }
    }
    registerPart('audio', audioGroup, audioSubDeck, new THREE.Vector3(0, -0.22, 0));

    const audioMasts = new THREE.Group();
    for (const side of [-1.15, 1.15]) {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.45, 0.14), primaryFinishMat);
      mast.position.set(side, 1.35, -0.35);
      audioMasts.add(mast);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.78), primaryFinishMat);
      arm.position.set(side, 2.55, -0.05);
      audioMasts.add(arm);
    }
    registerPart('audio', audioGroup, audioMasts, new THREE.Vector3(0, 0.38, -0.5));

    const lineArrayHangs = new THREE.Group();
    for (const side of [-1.15, 1.15]) {
      for (let i = 0; i < 5; i++) {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.19, 0.48), slateTrimMat);
        cab.position.set(side, 2.34 - i * 0.22, 0.14 + Math.pow(i, 1.5) * 0.025);
        cab.rotation.x = i * 0.09;
        lineArrayHangs.add(cab);

        const waveguide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.5), emitterMat);
        waveguide.position.set(side, 2.34 - i * 0.22, 0.15 + Math.pow(i, 1.5) * 0.025);
        waveguide.rotation.x = i * 0.09;
        lineArrayHangs.add(waveguide);
      }
    }
    registerPart('audio', audioGroup, lineArrayHangs, new THREE.Vector3(0, 0.85, 0.62));

    const productGroups: Record<ConfiguratorProductId, THREE.Group> = {
      pavilion: pavilionGroup,
      truss: trussGroup,
      ledwall: ledGroup,
      audio: audioGroup,
    };

    Object.entries(productGroups).forEach(([key, grp]) => {
      grp.visible = key === configStateRef.current.product;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let rafId = 0;
    let timeoutId: number | null = null;
    let disposed = false;
    let dampedExplode = 0;
    const targetColor = new THREE.Color();
    const targetKeyColor = new THREE.Color();
    const targetRimColor = new THREE.Color();
    const targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.iso);
    const clock = new THREE.Clock();

    const afterDraw = (tick: () => void) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(tick);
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
        if (!disposed) rafId = requestAnimationFrame(tick);
      }, 80);
    };

    const animate = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta() || 0.016, 0.05);
      const state = configStateRef.current;

      // Toggle visible product group cleanly without recreating WebGL context
      (Object.keys(productGroups) as ConfiguratorProductId[]).forEach((pid) => {
        productGroups[pid].visible = pid === state.product;
      });

      // Smoothly damp material finish
      const finishSpec = FINISHES.find((f) => f.id === state.finish) || FINISHES[0];
      targetColor.set(finishSpec.hex);
      primaryFinishMat.color.lerp(targetColor, Math.min(1, dt * 8));
      primaryFinishMat.metalness = THREE.MathUtils.damp(primaryFinishMat.metalness, finishSpec.metalness, 7, dt);
      primaryFinishMat.roughness = THREE.MathUtils.damp(primaryFinishMat.roughness, finishSpec.roughness, 7, dt);

      // Smoothly damp lighting mood
      const moodSpec = LIGHTING_MOODS.find((m) => m.id === state.mood) || LIGHTING_MOODS[0];
      targetKeyColor.setHex(moodSpec.keyHex);
      targetRimColor.setHex(moodSpec.rimHex);
      keyLight.color.lerp(targetKeyColor, Math.min(1, dt * 6));
      rimLight.color.lerp(targetRimColor, Math.min(1, dt * 6));
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, moodSpec.keyIntensity, 6, dt);

      // Smoothly damp exploded assembly layers
      dampedExplode = THREE.MathUtils.damp(dampedExplode, state.explode, 6.5, dt);
      const activeParts = explodableRegistry[state.product];
      for (const part of activeParts) {
        part.obj.position.set(
          part.basePos.x + part.explodeVec.x * dampedExplode,
          part.basePos.y + part.explodeVec.y * dampedExplode,
          part.basePos.z + part.explodeVec.z * dampedExplode
        );
      }

      // Camera preset glide
      if (state.cameraResetPending) {
        const [cx, cy, cz] = CAMERA_PRESETS[state.cameraPreset];
        targetCamPos.set(cx, cy, cz);
        camera.position.lerp(targetCamPos, Math.min(1, dt * 7));
        if (camera.position.distanceTo(targetCamPos) < 0.03) {
          camera.position.copy(targetCamPos);
          state.cameraResetPending = false;
        }
      }

      // Gentle ambient rotation
      stageRoot.rotation.y += 0.08 * dt;

      controls.update();
      renderer.render(scene, camera);
      afterDraw(animate);
    };

    rafId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(240, Math.floor(entry.contentRect.width));
      const h = Math.max(260, Math.floor(entry.contentRect.height));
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
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      envTarget.dispose();
      pmrem.dispose();
      shadowTex.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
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

  const activeSpec = PRODUCTS.find((p) => p.id === selectedProduct) || PRODUCTS[0];

  return (
    <div
      className="relative rounded-[28px] bg-white/85 border border-[#5C6CA8]/18 overflow-hidden min-w-0 shadow-[0_26px_70px_-24px_rgba(78,69,142,0.2)]"
    >
      {/* Top Product Tabs + Specs Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b border-[#5C6CA8]/15 bg-gradient-to-r from-[#F3F8FE] via-[#F3EFFC] to-[#FDF2EB]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#4E458E] font-semibold">
            Interactive 3D Product Configurator
          </p>
          <h3 className="font-syne text-2xl sm:text-3xl font-bold text-[#18203B] mt-1 tracking-[-0.03em]">
            {activeSpec.name}
          </h3>
          <p className="text-sm text-[#566085] mt-1">
            {activeSpec.specLine} · <span className="text-[#18203B] font-medium">{activeSpec.capacityNote}</span> ·{' '}
            <span className="text-[#B55432] font-semibold">{activeSpec.priceRate}</span>
          </p>
        </div>

        {/* Product Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {PRODUCTS.map((prod) => {
            const active = prod.id === selectedProduct;
            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => setSelectedProduct(prod.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                  active
                    ? 'btn-effect-shimmer border-transparent'
                    : 'btn-effect-magnetic-outline bg-white/85 text-[#566085]'
                }`}
              >
                {prod.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dedicated Unobstructed 3D Viewport */}
      <div className="relative bg-gradient-to-br from-[#EDF4FC] via-[#F2EFFB] to-[#FCEEE6]">
        <div
          ref={mountRef}
          className="w-full h-[380px] sm:h-[460px] lg:h-[520px] cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D configurator for ${activeSpec.name}`}
        >
          {contextLost && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#F4F8FD]">
              <p className="font-syne text-xl font-bold text-[#18203B]">{activeSpec.name}</p>
              <p className="text-sm text-[#566085] mt-2 max-w-md">{activeSpec.specLine}</p>
            </div>
          )}
        </div>

        {/* Toggle HUD Collapse Button (solid surface, zero backdrop-blur over WebGL) */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setExplodeFactor(0);
              triggerCameraPreset('iso');
            }}
            className="btn-effect-magnetic-outline px-3 py-1.5 rounded-full bg-white text-xs text-[#566085] hover:text-[#18203B] inline-flex items-center gap-1.5 cursor-pointer"
            title="Reset angle and assembly"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setControlsExpanded((prev) => !prev)}
            className="btn-effect-glass-3d px-3.5 py-1.5 rounded-full bg-white text-xs text-[#18203B] inline-flex items-center gap-1.5 cursor-pointer font-medium"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#4E458E]" />
            <span>{controlsExpanded ? 'Hide Dock' : 'Configure'}</span>
            {controlsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Single Consolidated Collapsible Bottom Control Dock (Solid light surface, no backdrop-blur) */}
        {controlsExpanded && (
          <div className="border-t border-[#5C6CA8]/15 bg-white px-6 sm:px-8 py-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Material Finish Swatches */}
              <div className="md:col-span-3">
                <span className="block text-[11px] uppercase tracking-[0.16em] text-[#566085] font-semibold mb-2.5">
                  Structural Finish
                </span>
                <div className="flex items-center gap-2.5">
                  {FINISHES.map((fin) => {
                    const isSelected = fin.id === selectedFinish;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => setSelectedFinish(fin.id)}
                        title={fin.label}
                        className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                          isSelected
                            ? 'scale-110 ring-2 ring-[#4E458E] ring-offset-2 ring-offset-white border-[#18203B]/30'
                            : 'border-[#5C6CA8]/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: fin.hex }}
                        aria-label={`Select ${fin.label} finish`}
                      />
                    );
                  })}
                  <span className="text-xs text-[#18203B] font-medium ml-1.5">
                    {FINISHES.find((f) => f.id === selectedFinish)?.label}
                  </span>
                </div>
              </div>

              {/* Exploded Structural View Slider */}
              <div className="md:col-span-3">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#566085] font-semibold mb-2">
                  <span>Exploded Assembly</span>
                  <span className="font-mono text-[#4E458E]">{Math.round(explodeFactor * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeFactor}
                  onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
                  className="w-full accent-[#5B48A3] cursor-pointer h-1.5 bg-[#EBF3FC] rounded-lg"
                  aria-label="Exploded structural assembly slider"
                />
              </div>

              {/* Lighting Mood + Camera Presets */}
              <div className="md:col-span-4 flex flex-wrap gap-4 sm:justify-end">
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#566085] font-semibold mb-2">
                    Lighting
                  </span>
                  <div className="inline-flex rounded-full bg-[#EDF3FC] p-0.5 border border-[#5C6CA8]/18">
                    {LIGHTING_MOODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setLightingMood(m.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] transition-colors cursor-pointer ${
                          lightingMood === m.id
                            ? 'bg-[#4E458E] text-white font-semibold shadow-sm'
                            : 'text-[#566085] hover:text-[#18203B]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#566085] font-semibold mb-2">
                    Angle
                  </span>
                  <div className="inline-flex rounded-full bg-[#EDF3FC] p-0.5 border border-[#5C6CA8]/18">
                    {(['iso', 'front', 'top'] as CameraPresetId[]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => triggerCameraPreset(preset)}
                        className={`px-2.5 py-1 rounded-full text-[11px] capitalize transition-colors cursor-pointer ${
                          cameraPreset === preset
                            ? 'bg-white text-[#18203B] font-semibold shadow-sm'
                            : 'text-[#566085] hover:text-[#18203B]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Primary Tactile Pill CTA */}
              <div className="md:col-span-2 flex md:justify-end">
                <HoldToActionButton
                  variant="reserve"
                  size="md"
                  label="Hold to Reserve"
                  holdingLabel="Reserving"
                  trailingIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
                  onTrigger={() => onBookConfigured(activeSpec.bookingTitle)}
                  className="w-full md:w-auto"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
