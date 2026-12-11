import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SummarySceneMode = 'wedding' | 'concert' | 'corporate' | 'b2b' | 'confirmed' | 'pending' | 'summary';

interface Summary3DPreviewProps {
  mode?: SummarySceneMode | string;
  scaleFactor?: number;
  label?: string;
  sublabel?: string;
  heightClass?: string;
  className?: string;
}

function detectSoftwareWebGL(): boolean {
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

function resolveModePalette(mode: string) {
  const m = mode.toLowerCase();
  if (m.includes('concert') || m.includes('festival')) {
    return { primary: 0x9b86df, secondary: 0x7eb8e8, accent: 0xf7b090 };
  }
  if (m.includes('corporate') || m.includes('confirmed')) {
    return { primary: 0x7eb8e8, secondary: 0xb7a6ec, accent: 0xf6b89b };
  }
  if (m.includes('b2b') || m.includes('pending')) {
    return { primary: 0xf6b89b, secondary: 0x9ec8ed, accent: 0xc2b3ec };
  }
  return { primary: 0xb7a6ec, secondary: 0x9ec8ed, accent: 0xf7b89b };
}

/**
 * Interactive 3D Summary Jewel & Micro-Pavilion for Reservation Summaries, Rig Estimator, and Admin Metrics.
 * Crafted in Powder Blue, Soft Lavender, and Warm Sunset Peach PBR metals & transmissive glass.
 */
export const Summary3DPreview: React.FC<Summary3DPreviewProps> = ({
  mode = 'summary',
  scaleFactor = 1,
  label = '3D Setup Model',
  sublabel = 'Interactive Spatial Summary',
  heightClass = 'h-40 sm:h-44',
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({ mode, scaleFactor });
  useEffect(() => {
    stateRef.current = { mode, scaleFactor };
  }, [mode, scaleFactor]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    const w = container.clientWidth || 320;
    const h = container.clientHeight || 170;
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : isCoarsePointer ? 1.75 : 2)
    );
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const domEl = renderer.domElement;
    domEl.style.width = '100%';
    domEl.style.height = '100%';
    domEl.style.display = 'block';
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

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(2.9, 1.9, 3.3);
    camera.lookAt(0, 0.55, 0);

    const hemi = new THREE.HemisphereLight(0xdcebfa, 0xede6fa, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 1.95);
    keyLight.position.set(4, 5, 3.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ec8ed, 1.35);
    rimLight.position.set(-4, 2.5, -3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    const initialPalette = resolveModePalette(stateRef.current.mode);

    const lavenderMat = new THREE.MeshStandardMaterial({
      color: initialPalette.primary,
      metalness: 0.72,
      roughness: 0.24,
    });
    const powderBlueMat = new THREE.MeshStandardMaterial({
      color: initialPalette.secondary,
      metalness: 0.78,
      roughness: 0.2,
    });
    const peachAccentMat = new THREE.MeshStandardMaterial({
      color: initialPalette.accent,
      metalness: 0.65,
      roughness: 0.22,
      emissive: 0xf7b89b,
      emissiveIntensity: 0.18,
    });

    const crystalMat = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0xdcebfa,
          metalness: 0.2,
          roughness: 0.15,
          transparent: true,
          opacity: 0.55,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xeaf4fe,
          metalness: 0.05,
          roughness: 0.08,
          transmission: 0.8,
          thickness: 0.75,
          ior: 1.48,
          transparent: true,
          opacity: 0.92,
        });

    // Multi-part summary pavilion rig
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.24, 0.12, 48), powderBlueMat);
    plinth.position.y = 0.06;
    group.add(plinth);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.025, 16, 64), peachAccentMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.13;
    group.add(innerRing);

    // 4 architectural pillars supporting an elevated canopy halo
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.05, 14), lavenderMat);
      pillar.position.set(Math.cos(a) * 0.8, 0.64, Math.sin(a) * 0.8);
      group.add(pillar);
    }

    const crownTorus = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 16, 64), lavenderMat);
    crownTorus.rotation.x = Math.PI / 2;
    crownTorus.position.y = 1.15;
    group.add(crownTorus);

    const jewelGroup = new THREE.Group();
    jewelGroup.position.y = 0.65;
    group.add(jewelGroup);

    const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), crystalMat);
    prism.scale.set(1, 1.28, 1);
    jewelGroup.add(prism);

    const wireFrame = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf7b89b,
        metalness: 0.85,
        roughness: 0.2,
        wireframe: true,
      })
    );
    wireFrame.scale.set(1, 1.32, 1);
    jewelGroup.add(wireFrame);

    const orbitBand = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.014, 12, 56), peachAccentMat);
    orbitBand.rotation.set(Math.PI * 0.35, Math.PI * 0.15, 0);
    jewelGroup.add(orbitBand);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    let timeoutId: number | null = null;
    let disposed = false;
    const clock = new THREE.Clock();
    const targetScaleVec = new THREE.Vector3(1, 1, 1);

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
      const dt = Math.min(clock.getDelta(), 0.05) || 0.016;

      const palette = resolveModePalette(stateRef.current.mode);
      lavenderMat.color.lerp(new THREE.Color(palette.primary), 0.08);
      powderBlueMat.color.lerp(new THREE.Color(palette.secondary), 0.08);
      peachAccentMat.color.lerp(new THREE.Color(palette.accent), 0.08);

      const s = Math.max(0.85, Math.min(1.18, stateRef.current.scaleFactor));
      targetScaleVec.set(s, s, s);
      group.scale.lerp(targetScaleVec, 0.08);

      if (!prefersReduced) {
        group.rotation.y += 0.35 * dt + pointerX * 0.015;
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, pointerY * 0.12, 4, dt);
        jewelGroup.position.y = 0.65 + Math.sin(elapsed * 1.8) * 0.05;
        jewelGroup.rotation.y = elapsed * 0.55;
        orbitBand.rotation.z = elapsed * 0.4;
      }

      renderer.render(scene, camera);
      afterDraw(animate);
    };

    rafId = requestAnimationFrame(animate);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const nw = Math.max(160, Math.floor(entry.contentRect.width));
      const nh = Math.max(120, Math.floor(entry.contentRect.height));
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (timeoutId !== null) clearTimeout(timeoutId);
      ro.disconnect();
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);

      envTarget.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (domEl.parentNode === container) container.removeChild(domEl);
    };
  }, []);

  return (
    <div
      className={`rounded-2xl border border-[#5C6CA8]/20 overflow-hidden bg-gradient-to-br from-[#DCEBF9] via-[#EAE3FA] to-[#FCE4D7] ${className}`}
    >
      <div className="px-4 pt-3 pb-1 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold uppercase tracking-[0.16em] text-[#4E458E] truncate">
          {label}
        </span>
        <span className="font-mono text-[10px] text-[#566085] shrink-0">
          {sublabel}
        </span>
      </div>

      <div ref={mountRef} className={`relative w-full ${heightClass}`}>
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-[#566085]">
            3D Summary View Ready
          </div>
        )}
      </div>
    </div>
  );
};
