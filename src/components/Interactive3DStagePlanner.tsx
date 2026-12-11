import React, { useState, useRef, Suspense, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import { HoldToActionButton } from './HoldToActionButton';
import { getThemeClasses } from '../utils/themeStyles';
import { copyTextSafely } from '../utils/browserSafe';
import { 
  Sparkles as SparklesIcon, 
  Layers, 
  Calendar, 
  Camera, 
  RotateCw, 
  Sliders, 
  Check, 
  Copy, 
  Maximize2, 
  Users, 
  Zap, 
  Tv, 
  Volume2, 
  Music, 
  Heart, 
  Briefcase, 
  Award,
  Download,
  Info,
  Image as ImageIcon
} from 'lucide-react';
import sblHallStageStockImg from '../assets/images/sbl_hall_stage_stock_1788000989414.jpg';
import sblStageBlueTrussImg from '../assets/images/sbl_stage_blue_truss_1788001016044.jpg';
import sblMegaTentImg from '../assets/images/sbl_mega_tent_1787463878262.jpg';

export type StageBackdrop = 'hall' | 'concert' | 'tent' | 'dark';

export type StageType = 'wedding' | 'concert' | 'corporate' | 'gala';
export type LightingMood = 'gold' | 'romantic' | 'concert' | 'daylight';
export type StageSize = 'standard' | 'grand' | 'arena';

interface StagePreset {
  id: StageType;
  name: string;
  subtitle: string;
  icon: React.ReactNode;
  description: string;
  defaultMood: LightingMood;
  guestCapacity: string;
  dimensions: {
    standard: string;
    grand: string;
    arena: string;
  };
  recommendedInventory: string[];
}

const STAGE_PRESETS: Record<StageType, StagePreset> = {
  wedding: {
    id: 'wedding',
    name: 'Royal Wedding & Kwanjula Pavilion',
    subtitle: 'Bridal Dais, Floral Runway & Romantic Lighting',
    icon: <Heart className="w-4 h-4 text-[#B55432]" />,
    description: 'Designed for bespoke bridal ceremonies, introduction functions (Kwanjula), and luxurious wedding receptions with floral arches and warm sunset glow.',
    defaultMood: 'romantic',
    guestCapacity: '300 – 1,200 Guests',
    dimensions: {
      standard: '24ft W × 16ft D (Height: 3.5ft)',
      grand: '36ft W × 20ft D (Height: 4.0ft)',
      arena: '48ft W × 24ft D (Height: 4.5ft)',
    },
    recommendedInventory: [
      'Heavy-duty aluminium elevated stage deck with white skirting',
      'Ceremonial floral arch with warm ivory fairy lighting',
      'Curved 6m × 3m P2.6 LED Video Wall for bridal monograms',
      '12× LED Par Soft Lavender & Sunset Peach uplights',
      'Low-fog heavy dry ice effect for bridal first dance',
      'High-fidelity distributed acoustic sound system & wireless lapel mics',
    ],
  },
  concert: {
    id: 'concert',
    name: 'Mega Concert & Festival Truss Rig',
    subtitle: 'Heavy Box Truss, Moving Heads & Line Array',
    icon: <Music className="w-4 h-4 text-[#2B5C8F]" />,
    description: 'Heavy structural box truss roof rig engineered for high-energy concerts, music festivals, crusade rallies, and live stadium events.',
    defaultMood: 'concert',
    guestCapacity: '1,000 – 10,000+ Guests',
    dimensions: {
      standard: '32ft W × 20ft D (Height: 4.5ft)',
      grand: '44ft W × 28ft D (Height: 5.0ft)',
      arena: '60ft W × 36ft D (Height: 6.0ft)',
    },
    recommendedInventory: [
      'Aluminium box truss ground support tower system (12m height)',
      '16× Beam 230W Computerized Moving Head Lights',
      'Main Center 8m × 4m P2.6 High-Definition LED Screen',
      'Dual 4m × 2.5m Side IMAG Relay Video Screens',
      'Flown Dual 8-Box Line Array System with 8× Dual 18" Subwoofers',
      '100kVA Ultra-Silent Backup Diesel Generator',
    ],
  },
  corporate: {
    id: 'corporate',
    name: 'Executive Summit & Corporate Keynote',
    subtitle: 'Branded Presentation Stage & Glass Lectern',
    icon: <Briefcase className="w-4 h-4 text-[#4E458E]" />,
    description: 'Crisp, professional staging tailored for national conferences, international summits, product launches, and AGM corporate gatherings.',
    defaultMood: 'gold',
    guestCapacity: '250 – 2,500 Guests',
    dimensions: {
      standard: '28ft W × 14ft D (Height: 3.0ft)',
      grand: '38ft W × 18ft D (Height: 3.5ft)',
      arena: '50ft W × 22ft D (Height: 4.0ft)',
    },
    recommendedInventory: [
      'Powder Blue finished stage platform with ramp accessibility',
      'Ultrawide Seamless 10m × 3m P2.6 Presentation LED Screen',
      'Frosted acrylic presidential speech lectern with dual gooseneck mics',
      'Executive studio crisp-white wash keylighting for clear videography',
      'Confidence monitors for keynote presenters & wireless clickers',
      'Multi-channel digital audio console with auto-feedback suppression',
    ],
  },
  gala: {
    id: 'gala',
    name: 'Imperial Awards Night & Banquet Stage',
    subtitle: 'Ivory Dais, Peach Glow & VIP Ambiance',
    icon: <Award className="w-4 h-4 text-[#4E458E]" />,
    description: 'Glamorous presentation stage for milestone anniversaries, sports awards, fundraising galas, and VIP corporate banquets.',
    defaultMood: 'gold',
    guestCapacity: '200 – 1,000 Guests',
    dimensions: {
      standard: '24ft W × 16ft D (Height: 3.5ft)',
      grand: '36ft W × 20ft D (Height: 4.0ft)',
      arena: '48ft W × 24ft D (Height: 4.5ft)',
    },
    recommendedInventory: [
      'Brushed porcelain & lavender stage surface with polished stanchions',
      'Velvet backdrop drape with moving logo spotlights',
      'Powder Blue mirror-finish award trophy presentation pedestals',
      '8× Beam pinspots focused on VIP table centerpieces',
      'P2.6 LED screen with live camera feeds and nominee graphics',
      'Chamber music acoustic tuning & wireless handheld microphones',
    ],
  },
};

const LIGHTING_CONFIGS: Record<LightingMood, {
  name: string;
  ambientColor: string;
  primaryLight: string;
  beamColor1: string;
  beamColor2: string;
  glowColor: string;
}> = {
  gold: {
    name: 'Sunset Peach',
    ambientColor: '#FDF4EE',
    primaryLight: '#FFF6EE',
    beamColor1: '#F7B89B',
    beamColor2: '#9CC8EC',
    glowColor: '#F7B89B',
  },
  romantic: {
    name: 'Soft Lavender',
    ambientColor: '#F3EFFC',
    primaryLight: '#F9F6FF',
    beamColor1: '#C3B4EE',
    beamColor2: '#F7B89B',
    glowColor: '#C3B4EE',
  },
  concert: {
    name: 'Powder Blue',
    ambientColor: '#EBF3FC',
    primaryLight: '#FFFFFF',
    beamColor1: '#7EB3E6',
    beamColor2: '#A996EA',
    glowColor: '#9CC8EC',
  },
  daylight: {
    name: 'Studio Ivory',
    ambientColor: '#F7FAFE',
    primaryLight: '#FFFFFF',
    beamColor1: '#9CC8EC',
    beamColor2: '#C3B4EE',
    glowColor: '#EBF3FC',
  },
};

// --- 3D Scene Components ---

// Elevated 3D Staging Deck with Beveled Edge & Skirt
const StagePlatform: React.FC<{ 
  stageType: StageType; 
  stageSize: StageSize;
  lighting: typeof LIGHTING_CONFIGS['gold'];
}> = ({ stageType, stageSize, lighting }) => {
  const sizeMultiplier = stageSize === 'arena' ? 1.4 : stageSize === 'grand' ? 1.15 : 1.0;
  const width = 6 * sizeMultiplier;
  const depth = 3.6 * sizeMultiplier;
  const height = 0.5;

  const carpetColor = useMemo(() => {
    switch (stageType) {
      case 'wedding': return '#F9FBFF';
      case 'gala': return '#5B48A3';
      case 'corporate': return '#3B598C';
      case 'concert': return '#26345C';
      default: return '#3B598C';
    }
  }, [stageType]);

  return (
    <group position={[0, -0.2, 0]}>
      {/* Main Elevated Deck */}
      <mesh position={[0, height / 2, 0]} receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={carpetColor}
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>

      {/* Stage Front Skirting (Metallic Trim) */}
      <mesh position={[0, height / 2, depth / 2 + 0.02]}>
        <boxGeometry args={[width + 0.05, height, 0.04]} />
        <meshStandardMaterial 
          color="#4E458E" 
          metalness={0.65} 
          roughness={0.22} 
        />
      </mesh>

      {/* Front Steps */}
      <mesh position={[0, height / 4, depth / 2 + 0.35]} receiveShadow>
        <boxGeometry args={[1.8, height / 2, 0.6]} />
        <meshStandardMaterial color={carpetColor} roughness={0.5} />
      </mesh>

      {/* Floor Glow Accent Strip */}
      <mesh position={[0, 0.02, depth / 2 + 0.04]}>
        <boxGeometry args={[width * 0.95, 0.03, 0.04]} />
        <meshBasicMaterial color={lighting.beamColor1} />
      </mesh>
    </group>
  );
};

// Overhead Aluminium Box Truss Rig
const AluminiumTrussRig: React.FC<{ stageSize: StageSize }> = ({ stageSize }) => {
  const sizeMultiplier = stageSize === 'arena' ? 1.4 : stageSize === 'grand' ? 1.15 : 1.0;
  const width = 6.4 * sizeMultiplier;
  const height = 3.8;
  const depth = 3.6 * sizeMultiplier;

  return (
    <group position={[0, 0, 0]}>
      {/* Top Cross Beam Truss */}
      <mesh position={[0, height, -depth / 3]}>
        <boxGeometry args={[width, 0.18, 0.18]} />
        <meshStandardMaterial color="#EFE4D9" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Front Top Truss */}
      <mesh position={[0, height, depth / 3]}>
        <boxGeometry args={[width, 0.18, 0.18]} />
        <meshStandardMaterial color="#EFE4D9" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Left Vertical Tower */}
      <mesh position={[-width / 2, height / 2, -depth / 3]}>
        <boxGeometry args={[0.18, height, 0.18]} />
        <meshStandardMaterial color="#EFE4D9" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Right Vertical Tower */}
      <mesh position={[width / 2, height / 2, -depth / 3]}>
        <boxGeometry args={[0.18, height, 0.18]} />
        <meshStandardMaterial color="#EFE4D9" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
};

// Center LED Video Wall Backdrop
const LEDVideoScreen: React.FC<{ stageType: StageType; lighting: typeof LIGHTING_CONFIGS['gold'] }> = ({ stageType, lighting }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime();
      const intensity = 0.85 + Math.sin(t * 2) * 0.1;
      (meshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
    }
  });

  const screenTitle = useMemo(() => {
    switch (stageType) {
      case 'wedding': return 'SBL ROYAL BRIDAL';
      case 'concert': return 'SBL LIVE TOUR';
      case 'corporate': return 'SBL GLOBAL SUMMIT';
      case 'gala': return 'ANNUAL EXCELLENCE GALA';
      default: return 'SBL EVENTS UGANDA';
    }
  }, [stageType]);

  const screenTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(512, 256, 40, 512, 256, 540);
      grad.addColorStop(0, '#5B48A3');
      grad.addColorStop(0.55, '#2B5C8F');
      grad.addColorStop(1, '#18203B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(247, 184, 155, 0.72)';
      ctx.lineWidth = 8;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F7B89B';
      ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('P2.6 HIGH-DEFINITION LED', 512, 175);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 56px "Bricolage Grotesque", sans-serif';
      ctx.fillText(screenTitle, 512, 270);

      ctx.fillStyle = '#CFE3FA';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('We Design Your Dream • SBL Uganda', 512, 345);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [screenTitle, lighting.beamColor1]);

  useEffect(() => {
    return () => {
      screenTexture.dispose();
    };
  }, [screenTexture]);

  return (
    <group position={[0, 1.8, -1.3]}>
      {/* Screen Frame Bezel */}
      <mesh>
        <boxGeometry args={[4.4, 2.4, 0.1]} />
        <meshStandardMaterial color="#121216" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Active Glowing LED Panel Face */}
      <mesh ref={meshRef} position={[0, 0, 0.06]}>
        <planeGeometry args={[4.2, 2.2]} />
        <meshStandardMaterial
          map={screenTexture}
          emissiveMap={screenTexture}
          emissive="#FFFFFF"
          emissiveIntensity={0.85}
          roughness={0.2}
          metalness={0.35}
        />
      </mesh>
    </group>
  );
};

// Moving Head Fixtures with Volumetric Light Cones
const MovingHeadBeams: React.FC<{ lighting: typeof LIGHTING_CONFIGS['gold']; stageType: StageType }> = ({ lighting }) => {
  const beamGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (beamGroupRef.current) {
      const t = state.clock.getElapsedTime();
      // Gentle sweeping beam motion
      beamGroupRef.current.children.forEach((child, idx) => {
        child.rotation.z = Math.sin(t * 1.5 + idx * 0.8) * 0.25;
        child.rotation.x = Math.cos(t * 1.2 + idx * 0.5) * 0.15;
      });
    }
  });

  const positions: [number, number, number][] = [
    [-2.2, 3.6, 0.4],
    [-1.1, 3.6, 0.4],
    [0, 3.6, 0.4],
    [1.1, 3.6, 0.4],
    [2.2, 3.6, 0.4],
  ];

  return (
    <group ref={beamGroupRef}>
      {positions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh>
            <cylinderGeometry args={[0.08, 0.1, 0.2, 16]} />
            <meshStandardMaterial color="#2B1508" metalness={0.8} roughness={0.3} />
          </mesh>

          <mesh position={[0, -1.4, 0]} rotation={[0, 0, 0]}>
            <coneGeometry args={[0.6, 2.8, 24, 1, true]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? lighting.beamColor1 : lighting.beamColor2}
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          <pointLight
            color={idx % 2 === 0 ? lighting.beamColor1 : lighting.beamColor2}
            intensity={1.5}
            distance={4}
          />
        </group>
      ))}
    </group>
  );
};

const LineArraySpeakers: React.FC<{ stageSize: StageSize }> = ({ stageSize }) => {
  const sizeMultiplier = stageSize === 'arena' ? 1.4 : stageSize === 'grand' ? 1.15 : 1.0;
  const xOffset = 3.2 * sizeMultiplier;

  return (
    <group>
      <group position={[-xOffset, 2.2, 0.4]}>
        {[0, 0.3, 0.6, 0.9].map((y, i) => (
          <mesh key={i} position={[0, -y, 0]} rotation={[0.05 * i, 0.15, 0]}>
            <boxGeometry args={[0.45, 0.22, 0.35]} />
            <meshStandardMaterial color="#2B1508" roughness={0.4} metalness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, -2.0, 0]}>
          <boxGeometry args={[0.6, 0.7, 0.6]} />
          <meshStandardMaterial color="#3D1F0D" roughness={0.5} metalness={0.5} />
        </mesh>
      </group>

      <group position={[xOffset, 2.2, 0.4]}>
        {[0, 0.3, 0.6, 0.9].map((y, i) => (
          <mesh key={i} position={[0, -y, 0]} rotation={[0.05 * i, -0.15, 0]}>
            <boxGeometry args={[0.45, 0.22, 0.35]} />
            <meshStandardMaterial color="#2B1508" roughness={0.4} metalness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, -2.0, 0]}>
          <boxGeometry args={[0.6, 0.7, 0.6]} />
          <meshStandardMaterial color="#3D1F0D" roughness={0.5} metalness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

const StageDecorations: React.FC<{ stageType: StageType; lighting: typeof LIGHTING_CONFIGS['gold'] }> = ({ stageType }) => {
  switch (stageType) {
    case 'wedding':
      return (
        <group position={[0, 0.2, -0.2]}>
          <mesh position={[0, 1.4, 0]}>
            <torusGeometry args={[1.3, 0.1, 16, 50, Math.PI]} />
            <meshStandardMaterial color="#EFE4D9" metalness={0.4} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.4, -0.3]}>
            <boxGeometry args={[1.4, 0.6, 0.6]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.9, -0.55]}>
            <boxGeometry args={[1.4, 0.7, 0.15]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          </mesh>
        </group>
      );

    case 'corporate':
      return (
        <group position={[0, 0.2, 0.6]}>
          <mesh position={[-0.8, 0.5, 0]}>
            <boxGeometry args={[0.45, 1.0, 0.35]} />
            <meshPhysicalMaterial 
              color="#EFE4D9" 
              transmission={0.8} 
              roughness={0.1} 
              ior={1.5} 
            />
          </mesh>
          <mesh position={[0.8, 0.1, 0.4]} rotation={[-0.4, 0, 0]}>
            <boxGeometry args={[0.5, 0.35, 0.08]} />
            <meshStandardMaterial color="#2B1508" />
          </mesh>
        </group>
      );

    case 'gala':
      return (
        <group position={[0, 0.2, 0.4]}>
          {[-0.8, 0, 0.8].map((x, i) => (
            <mesh key={i} position={[x, 0.45, 0]}>
              <cylinderGeometry args={[0.2, 0.25, 0.9, 24]} />
              <meshStandardMaterial color="#8B5A2B" metalness={0.9} roughness={0.15} />
            </mesh>
          ))}
        </group>
      );

    case 'concert':
    default:
      return (
        <group position={[0, 0.2, 0]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1.6, 0.8, 0.6]} />
            <meshStandardMaterial color="#3D1F0D" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      );
  }
};

const Stage3DScene: React.FC<{
  stageType: StageType;
  stageSize: StageSize;
  lightingMood: LightingMood;
  autoRotate: boolean;
}> = ({ stageType, stageSize, lightingMood, autoRotate }) => {
  const lighting = LIGHTING_CONFIGS[lightingMood];

  return (
    <>
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        autoRotate={autoRotate}
        autoRotateSpeed={0.8}
        minDistance={4}
        maxDistance={14}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={[0, 1.2, 0]}
      />

      <ambientLight intensity={0.7} color={lighting.ambientColor} />
      <directionalLight
        position={[4, 8, 5]}
        intensity={1.8}
        color={lighting.primaryLight}
        castShadow
      />
      <pointLight position={[-4, 4, 3]} intensity={1.2} color={lighting.beamColor1} />
      <pointLight position={[4, 4, -3]} intensity={1.0} color={lighting.beamColor2} />

      <Sparkles
        count={50}
        scale={8}
        size={2.5}
        speed={0.6}
        color={lighting.glowColor}
        opacity={0.6}
      />

      <StagePlatform stageType={stageType} stageSize={stageSize} lighting={lighting} />
      <AluminiumTrussRig stageSize={stageSize} />
      <LEDVideoScreen stageType={stageType} lighting={lighting} />
      <MovingHeadBeams lighting={lighting} stageType={stageType} />
      <LineArraySpeakers stageSize={stageSize} />
      <StageDecorations stageType={stageType} lighting={lighting} />

      <gridHelper args={[20, 20, '#8FA8DF', '#D9E5F7']} position={[0, -0.21, 0]} />
    </>
  );
};

export const Interactive3DStagePlanner: React.FC<{
  onBookStage?: (preset: StagePreset, size: StageSize, mood: LightingMood) => void;
}> = ({ onBookStage }) => {
  const { openBookingModal, showToast } = useApp();
  const t = getThemeClasses();

  const [selectedType, setSelectedType] = useState<StageType>('wedding');
  const [selectedSize, setSelectedSize] = useState<StageSize>('grand');
  const [selectedMood, setSelectedMood] = useState<LightingMood>('romantic');
  const [backdropType, setBackdropType] = useState<StageBackdrop>('hall');
  const [autoRotate, setAutoRotate] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [webGLError, setWebGLError] = useState(false);

  const backdropImages: Record<StageBackdrop, string | null> = {
    hall: sblHallStageStockImg,
    concert: sblStageBlueTrussImg,
    tent: sblMegaTentImg,
    dark: null,
  };

  const activePreset = STAGE_PRESETS[selectedType];
  const activeLighting = LIGHTING_CONFIGS[selectedMood];

  const handleSelectType = (type: StageType) => {
    setSelectedType(type);
    setSelectedMood(STAGE_PRESETS[type].defaultMood);
  };

  const handleBookCurrentSetup = () => {
    if (onBookStage) {
      onBookStage(activePreset, selectedSize, selectedMood);
    } else {
      openBookingModal();
      showToast(
        'Stage Plan Applied!',
        `Custom 3D ${activePreset.name} (${selectedSize.toUpperCase()}) added to your event request.`,
        'success'
      );
    }
  };

  const handleCopySpecs = () => {
    const specs = `SBL Events 3D Stage Specifications:
Preset: ${activePreset.name}
Stage Size: ${selectedSize.toUpperCase()} (${activePreset.dimensions[selectedSize]})
Lighting Ambiance: ${activeLighting.name}
Capacity: ${activePreset.guestCapacity}
Recommended Gear:
${activePreset.recommendedInventory.map(item => `• ${item}`).join('\n')}
Booking Reference: SBL-STAGE-${Date.now().toString().slice(-6)}`;

    void copyTextSafely(specs);
    setIsCopied(true);
    showToast('Stage Specs Copied!', 'All technical rigging and gear specs copied to clipboard.', 'info');
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div id="interactive-3d-stage-planner" className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#5C6CA8]/18">
        <div>
          <div className="inline-flex items-center gap-2 text-[#4E458E] text-[11px] font-semibold uppercase tracking-[0.16em] mb-2">
            <SparklesIcon className="w-3.5 h-3.5 text-[#B55432]" />
            <span>Interactive 3D Event Stage Planner</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
            Design Your 3D Stage &amp; Production Setup
          </h2>
          <p className="text-xs sm:text-sm text-[#566085] mt-1.5 max-w-2xl">
            Simulate elevated decks, box truss rigging, P2.6 LED screens, moving beams, and guest capacities in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer ${
              autoRotate
                ? 'btn-effect-shimmer border-transparent'
                : 'btn-effect-magnetic-outline bg-white text-[#566085]'
            }`}
            title="Toggle 360° Auto Rotation"
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
            <span>{autoRotate ? 'Rotating' : 'Paused'}</span>
          </button>

          <button
            onClick={handleCopySpecs}
            className="btn-effect-glass-3d px-3.5 py-2 rounded-full text-xs font-medium bg-white text-[#18203B] flex items-center gap-1.5 cursor-pointer"
            title="Copy Technical Specifications"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-[#2B5C8F]" /> : <Copy className="w-3.5 h-3.5 text-[#4E458E]" />}
            <span className="hidden sm:inline">{isCopied ? 'Copied' : 'Copy Specs'}</span>
          </button>

          <button
            onClick={handleBookCurrentSetup}
            className="tactile-pill-btn px-5 py-2 text-xs cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book This Setup</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="relative w-full h-[380px] sm:h-[460px] md:h-[520px] rounded-3xl overflow-hidden border border-[#5C6CA8]/20 bg-gradient-to-br from-[#E7F1FC] via-[#EFEAF9] to-[#FCE9DF] shadow-[0_24px_64px_-22px_rgba(78,69,142,0.24)]">
            {backdropImages[backdropType] ? (
              <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <img
                  src={backdropImages[backdropType]!}
                  alt="3D Screen Event Background"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center opacity-55 scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#EBF3FC]/90 via-[#EFEAF9]/40 to-[#FCE4D8]/35" />
                <div
                  className="absolute inset-0 transition-colors duration-700 opacity-20 filter blur-3xl"
                  style={{ backgroundColor: activeLighting.glowColor }}
                />
              </div>
            ) : (
              <div
                className="absolute inset-0 pointer-events-none transition-colors duration-700 opacity-35 filter blur-3xl"
                style={{ backgroundColor: activeLighting.glowColor }}
              />
            )}

            {!webGLError ? (
              <Suspense
                fallback={
                  <div className="relative z-10 w-full h-full flex flex-col items-center justify-center gap-3 text-[#566085]">
                    <div className="w-8 h-8 border-2 border-[#4E458E] border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-medium">Constructing 3D Aluminium Stage Rig...</span>
                  </div>
                }
              >
                <Canvas
                  camera={{ position: [0, 3.2, 7.8], fov: 45 }}
                  gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                  dpr={[1, 1.5]}
                  onError={() => setWebGLError(true)}
                  className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing"
                >
                  <Stage3DScene
                    stageType={selectedType}
                    stageSize={selectedSize}
                    lightingMood={selectedMood}
                    autoRotate={autoRotate}
                  />
                </Canvas>
              </Suspense>
            ) : (
              <div className="relative z-10 w-full h-full flex items-center justify-center text-[#566085] text-xs p-6 text-center">
                WebGL is restricted on this browser. Use the controls below to configure and request your stage equipment.
              </div>
            )}

            <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-lg bg-white/95 border border-[#5C6CA8]/20 text-[#18203B] text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                {activePreset.icon}
                <span>{activePreset.name}</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#FCE4D8] border border-[#F4A684]/40 text-[#B55432] text-[11px] font-semibold shadow-sm">
                {activePreset.dimensions[selectedSize]}
              </span>
            </div>

            <div className="absolute top-4 right-4 z-20 flex items-center gap-1 p-1 rounded-xl bg-white/95 border border-[#5C6CA8]/20 shadow-sm">
              <span className="text-[10px] font-semibold text-[#566085] px-2 flex items-center gap-1">
                <ImageIcon className="w-3 h-3 text-[#4E458E]" />
                <span className="hidden sm:inline">Venue:</span>
              </span>
              {(['hall', 'concert', 'tent', 'dark'] as StageBackdrop[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBackdropType(mode)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold capitalize transition-all cursor-pointer ${
                    backdropType === mode
                      ? 'bg-[#4E458E] text-white shadow-xs'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                >
                  {mode === 'dark' ? 'Clean' : mode}
                </button>
              ))}
            </div>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#5C6CA8]/20 text-[11px] text-[#566085] pointer-events-none flex items-center gap-2 shadow-sm">
              <span>Drag to rotate • Scroll to zoom • Right-click to pan</span>
            </div>
          </div>

          {/* Strict 2-Card Row Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(Object.keys(STAGE_PRESETS) as StageType[]).map((type) => {
              const preset = STAGE_PRESETS[type];
              const isSelected = selectedType === type;
              return (
                <button
                  key={type}
                  onClick={() => handleSelectType(type)}
                  className={`p-4 rounded-2xl border transition-all text-left flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#DCEBFA] via-[#ECE6FA] to-[#FCEAE0] border-[#4E458E] text-[#18203B] shadow-md'
                      : 'bg-white/90 border-[#5C6CA8]/18 hover:border-[#4E458E]/40 text-[#18203B]'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${isSelected ? 'bg-white text-[#4E458E] shadow-xs' : 'bg-[#EBF3FC] text-[#4E458E]'}`}>
                    {preset.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-xs block truncate">
                      {preset.name}
                    </span>
                    <span className="text-[11px] text-[#566085] block truncate mt-0.5">
                      {preset.guestCapacity}
                    </span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#4E458E] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white/90 p-5 rounded-3xl border border-[#5C6CA8]/18 shadow-[0_18px_46px_-22px_rgba(78,69,142,0.16)] space-y-5 text-[#18203B]">
            <div className="flex items-center justify-between pb-3 border-b border-[#5C6CA8]/15">
              <h3 className="font-bold text-sm text-[#18203B] flex items-center gap-2 font-['Syne']">
                <Sliders className="w-4 h-4 text-[#4E458E]" />
                <span>Rigging Controls</span>
              </h3>
              <span className="text-[10px] uppercase tracking-[0.14em] font-semibold text-[#B55432]">
                Live Specs
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#566085] block mb-2">
                1. Stage Footprint &amp; Dimensions:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['standard', 'grand', 'arena'] as StageSize[]).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-medium capitalize transition-all cursor-pointer border ${
                      selectedSize === size
                        ? 'bg-[#4E458E] text-white border-[#4E458E] font-semibold shadow-sm'
                        : 'bg-[#F4F8FE] border-[#5C6CA8]/18 text-[#566085] hover:text-[#18203B]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#2B5C8F] mt-2 font-semibold">
                {activePreset.dimensions[selectedSize]}
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#566085] block mb-2">
                2. Intelligent Lighting Ambiance:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(LIGHTING_CONFIGS) as LightingMood[]).map((mood) => {
                  const cfg = LIGHTING_CONFIGS[mood];
                  const isSelected = selectedMood === mood;
                  return (
                    <button
                      key={mood}
                      onClick={() => setSelectedMood(mood)}
                      className={`p-2.5 rounded-xl text-xs text-left border transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[#DCEBFA] border-[#2B5C8F] text-[#18203B] font-semibold'
                          : 'bg-[#F4F8FE] border-[#5C6CA8]/18 text-[#566085] hover:text-[#18203B]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#5C6CA8]/30 shrink-0"
                        style={{ backgroundColor: cfg.beamColor1 }}
                      />
                      <span className="truncate">{cfg.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#5C6CA8]/15 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#18203B]">
                <span className="flex items-center gap-1.5 text-[#566085]">
                  <Users className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span>Audience Capacity:</span>
                </span>
                <span className="text-[#2B5C8F]">{activePreset.guestCapacity}</span>
              </div>

              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold text-[#18203B] block">
                  Recommended SBL Equipment:
                </span>
                <ul className="space-y-1.5">
                  {activePreset.recommendedInventory.map((item, idx) => (
                    <li key={idx} className="text-[11px] text-[#566085] flex items-start gap-2">
                      <Check className="w-3 h-3 text-[#2B5C8F] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <HoldToActionButton
              variant="reserve"
              fullWidth
              size="md"
              label="Hold to Reserve Configuration"
              holdingLabel="Reserving"
              onTrigger={handleBookCurrentSetup}
              className="mt-2"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
