import React, { useRef, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Sparkles as SparklesIcon, Crown, Tent, Tv } from 'lucide-react';

const GlowingDistortSphere: React.FC<{ position?: [number, number, number]; scale?: number }> = ({
  position = [0, 0, 0],
  scale = 1.6,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.25;
      meshRef.current.rotation.y += delta * 0.35;
      const t = state.clock.getElapsedTime();
      meshRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.15;
    }
  });

  return (
    <Float speed={2.5} rotationIntensity={1.2} floatIntensity={1.8}>
      <mesh
        ref={meshRef}
        position={position}
        scale={hovered ? scale * 1.15 : scale}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial
          color={hovered ? '#C3B4EE' : '#8CC2EF'}
          emissive="#4E458E"
          emissiveIntensity={hovered ? 0.35 : 0.18}
          roughness={0.16}
          metalness={0.78}
          distort={hovered ? 0.52 : 0.35}
          speed={3}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>
    </Float>
  );
};

const OrbitalRiggingRing: React.FC<{
  position?: [number, number, number];
  radius?: number;
  tube?: number;
  color?: string;
  speed?: number;
}> = ({
  position = [0, 0, 0],
  radius = 2.4,
  tube = 0.08,
  color = '#8CC2EF',
  speed = 0.6,
}) => {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * speed * 0.8;
      ringRef.current.rotation.y += delta * speed;
      ringRef.current.rotation.z += delta * speed * 0.5;
    }
  });

  return (
    <mesh ref={ringRef} position={position}>
      <torusGeometry args={[radius, tube, 16, 100]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.22}
        metalness={0.82}
        roughness={0.2}
      />
    </mesh>
  );
};

const FloatingCrystalGem: React.FC<{
  position: [number, number, number];
  color: string;
  scale?: number;
  rotationSpeed?: number;
}> = ({ position, color, scale = 0.8, rotationSpeed = 1 }) => {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.5 * rotationSpeed;
      ref.current.rotation.y += delta * 0.8 * rotationSpeed;
    }
  });

  return (
    <Float speed={3} rotationIntensity={2} floatIntensity={2}>
      <mesh
        ref={ref}
        position={position}
        scale={hovered ? scale * 1.25 : scale}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 0.45 : 0.16}
          roughness={0.12}
          metalness={0.25}
          transmission={0.75}
          thickness={1.5}
          ior={1.55}
        />
      </mesh>
    </Float>
  );
};

const InteractiveCameraRig: React.FC = () => {
  const { mouse, camera } = useThree();

  useFrame(() => {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouse.x * 0.75, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, mouse.y * 0.5, 0.05);
    camera.lookAt(0, 0, 0);
  });

  return null;
};

const DynamicNeonRig: React.FC = () => {
  const cyanRef = useRef<THREE.PointLight>(null);
  const magentaRef = useRef<THREE.PointLight>(null);
  const spotRef = useRef<THREE.SpotLight>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (cyanRef.current) {
      cyanRef.current.position.set(Math.cos(t * 0.85) * 4.5, 1.5 + Math.sin(t * 1.2) * 0.6, Math.sin(t * 0.85) * 4.5);
      cyanRef.current.intensity = 3.2 + Math.sin(t * 2.1) * 0.7;
    }
    if (magentaRef.current) {
      magentaRef.current.position.set(Math.cos(-t * 0.7 + Math.PI) * 4.2, -1.2 + Math.cos(t * 1.1) * 0.5, Math.sin(-t * 0.7 + Math.PI) * 4.2);
      magentaRef.current.intensity = 3.0 + Math.cos(t * 1.8) * 0.7;
    }
    if (spotRef.current) {
      spotRef.current.position.x = Math.sin(t * 0.5) * 2.2;
    }
  });

  return (
    <>
      <hemisphereLight args={['#a5d8ff', '#161233', 0.75]} />
      <directionalLight
        castShadow
        position={[4.5, 7.5, 4.5]}
        intensity={2.2}
        color="#FFFFFF"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0005}
      />
      <pointLight ref={cyanRef} position={[4, 1.5, 2]} intensity={3.2} distance={12} decay={1.5} color="#22E3FF" />
      <pointLight ref={magentaRef} position={[-4, -1.2, -2]} intensity={3.0} distance={12} decay={1.5} color="#FF5E9C" />
      <spotLight
        ref={spotRef}
        castShadow
        position={[0, 7.5, 3.2]}
        angle={0.58}
        penumbra={0.85}
        intensity={4.2}
        color="#A855F7"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </>
  );
};

const Hero3DScene: React.FC = () => {
  return (
    <>
      <InteractiveCameraRig />
      <DynamicNeonRig />

      <Sparkles
        count={80}
        scale={10}
        size={3.4}
        speed={0.85}
        color="#22E3FF"
        opacity={0.75}
      />
      <Sparkles
        count={50}
        scale={12}
        size={2.6}
        speed={0.55}
        color="#FF7AA8"
        opacity={0.72}
      />

      <group castShadow receiveShadow>
        <GlowingDistortSphere position={[0, 0.25, 0]} scale={1.45} />
        <OrbitalRiggingRing radius={2.3} tube={0.06} color="#22E3FF" speed={0.7} />
        <OrbitalRiggingRing radius={2.8} tube={0.04} color="#FF7AA8" speed={-0.5} />

        <FloatingCrystalGem position={[-2.8, 1.8, -0.5]} color="#22E3FF" scale={0.65} rotationSpeed={1.2} />
        <FloatingCrystalGem position={[2.9, -1.5, -0.8]} color="#A855F7" scale={0.7} rotationSpeed={0.9} />
        <FloatingCrystalGem position={[-2.4, -1.7, 0.5]} color="#FF7AA8" scale={0.55} rotationSpeed={1.5} />
        <FloatingCrystalGem position={[2.7, 1.9, 0.3]} color="#60A5FA" scale={0.6} rotationSpeed={1.1} />
      </group>

      {/* Shadow-catching stage plane beneath scene */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.25, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial opacity={0.42} color="#090E23" />
      </mesh>
    </>
  );
};

interface Hero3DCanvasProps {
  onNavigateToBooking?: () => void;
  onNavigateToCategory?: (category: string) => void;
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({
  onNavigateToBooking,
  onNavigateToCategory,
}) => {
  const [hasWebGLError, setHasWebGLError] = useState(false);

  const handleCardClick = (target: string) => {
    if (target === 'booking') {
      onNavigateToBooking?.();
    } else {
      onNavigateToCategory?.(target);
    }
  };

  if (hasWebGLError) {
    return null;
  }

  return (
    <div
      id="hero-3d-interactive-canvas-container"
      className="w-full h-[380px] sm:h-[450px] md:h-[510px] relative pointer-events-auto flex flex-col"
      style={{ touchAction: 'none' }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#0D1328] via-[#171E3E] to-[#231942] rounded-3xl pointer-events-none" />

      <div className="relative flex-1 min-h-0">
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center text-[#7DE2FF] text-xs font-semibold gap-2">
              <div className="w-4 h-4 border-2 border-[#7DE2FF] border-t-transparent rounded-full animate-spin" />
              <span>Initializing 3D Interactive Stage...</span>
            </div>
          }
        >
          <Canvas
            shadows
            camera={{ position: [0, 0, 6.2], fov: 45 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            dpr={[1, 2]}
            onError={() => setHasWebGLError(true)}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            <Hero3DScene />
          </Canvas>
        </Suspense>
      </div>

      {/* 2-Card-Per-Row Category & Booking Dock (Zero WebGL occlusion) */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => handleCardClick('tents')}
          className="btn-effect-glass-3d p-3 rounded-2xl border border-[#5C6CA8]/18 bg-white/95 text-[#18203B] flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#DCEBFA] border border-[#9CC8EC]/50 flex items-center justify-center shrink-0 text-[#2B5C8F]">
            <Tent className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider block text-[#566085] truncate">
              100 - 5,000+ Guests
            </span>
            <h4 className="text-xs font-bold tracking-tight text-[#18203B] truncate font-['Syne']">
              Mega Marquees
            </h4>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleCardClick('av')}
          className="btn-effect-glass-3d p-3 rounded-2xl border border-[#5C6CA8]/18 bg-white/95 text-[#18203B] flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#ECE6FA] border border-[#C3B4EE]/50 flex items-center justify-center shrink-0 text-[#4E458E]">
            <Tv className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider block text-[#566085] truncate">
              Concert &amp; Stage Rig
            </span>
            <h4 className="text-xs font-bold tracking-tight text-[#18203B] truncate font-['Syne']">
              P2.6 LED Video Walls
            </h4>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleCardClick('lighting')}
          className="btn-effect-magnetic-outline p-3 rounded-2xl bg-white/95 text-[#18203B] flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#FCE4D8] border border-[#F7B89B]/50 flex items-center justify-center shrink-0 text-[#B55432]">
            <SparklesIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider block text-[#566085] truncate">
              Concert Beams &amp; Sound
            </span>
            <h4 className="text-xs font-bold tracking-tight text-[#18203B] truncate font-['Syne']">
              Audio &amp; Lighting FX
            </h4>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleCardClick('booking')}
          className="btn-effect-shimmer p-3 rounded-2xl flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-white/25 text-white flex items-center justify-center shrink-0">
            <Crown className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider block text-white/80 truncate">
              SBL Uganda Official
            </span>
            <h4 className="text-xs font-bold tracking-tight text-white truncate font-['Syne']">
              We Design Your Dream
            </h4>
          </div>
        </button>
      </div>

      <div className="mt-2 mx-auto px-3 py-1 rounded-full bg-white/90 border border-[#5C6CA8]/18 text-[10px] text-[#4E458E] font-medium shadow-sm flex items-center gap-1.5 pointer-events-none">
        <SparklesIcon className="w-3 h-3 text-[#B55432]" />
        <span>Interactive 3D Stage • Move mouse to inspect</span>
      </div>
    </div>
  );
};
