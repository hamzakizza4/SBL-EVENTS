import React from 'react';
import { useApp } from '../context/AppContext';
import { Interactive3DStagePlanner } from './Interactive3DStagePlanner';
import { Interactive3DProductConfigurator } from './Interactive3DProductConfigurator';
import { ScrollReveal, StaggerContainer, StaggerItem } from './ScrollReveal';
import { sblStageBlueTrussImg } from '../data/mockData';
import { ArrowLeft, Calendar, ShieldCheck, Box, PhoneCall, Users } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { HoldToActionButton } from './HoldToActionButton';

export const StagePlannerView: React.FC = () => {
  const { setCurrentPage, openBookingModal } = useApp();
  const prefersReduced = useReducedMotion();

  const guarantees = [
    {
      num: '01.',
      title: 'Certified Structural Rigging',
      body: 'All box trusses, ground support towers, and stage decks are engineered with certified load calculations and safety wire fail-safes.',
      icon: <Box className="w-5 h-5 text-[#2B5C8F]" />,
      bg: 'bg-[#DCEBF9] border-[#9CC8EC]/55',
    },
    {
      num: '02.',
      title: '100% Uninterrupted Power',
      body: 'Every stage deployment pairs with dedicated soundproof Cummins diesel generators and automatic transfer switches.',
      icon: <ShieldCheck className="w-5 h-5 text-[#4E458E]" />,
      bg: 'bg-[#EFEAF9] border-[#C3B4EE]/55',
    },
    {
      num: '03.',
      title: 'On-Site Technical Crew',
      body: 'SBL rigging engineers, light jockeys, audio mixers, and video directors stay on-site from load-in through strike.',
      icon: <PhoneCall className="w-5 h-5 text-[#B55432]" />,
      bg: 'bg-[#FCE4D8] border-[#F7B89B]/60',
    },
    {
      num: '04.',
      title: 'B2B Agency & Dry-Hire Support',
      body: 'Event planners and partner production agencies can dry-hire trusses, AC marquees, or LED panels with rapid warehouse dispatch.',
      icon: <Users className="w-5 h-5 text-[#2B5C8F]" />,
      bg: 'bg-[#DCEBF9] border-[#9CC8EC]/55',
    },
  ];

  return (
    <div className="w-full overflow-x-clip pt-28 sm:pt-32 pb-24 px-5 sm:px-10 lg:px-14 max-w-[1320px] mx-auto space-y-16 text-[#18203B]">
      {/* Top Breadcrumb & Action */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={() => {
            setCurrentPage('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="btn-effect-magnetic-outline px-4 py-2 inline-flex items-center gap-2 text-xs sm:text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <HoldToActionButton
          variant="reserve"
          size="sm"
          label="Hold to Request Rig"
          holdingLabel="Opening..."
          icon={<Calendar className="w-3.5 h-3.5" />}
          onTrigger={() => openBookingModal()}
        />
      </div>

      {/* Open-Canvas Editorial Studio Intro (No heavy outer box) */}
      <div className="relative py-6 border-b border-[#5C6CA8]/18 overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-full md:w-1/2 pointer-events-none overflow-hidden rounded-3xl opacity-45">
          <img
            src={sblStageBlueTrussImg}
            alt="SBL Events Blue Stage Truss Rig"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#EBF3FC] via-[#EBF3FC]/82 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#EBF3FC] via-transparent to-[#EBF3FC]/70" />
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-3xl space-y-3"
        >
          <p className="text-xs uppercase tracking-[0.22em] text-[#4E458E] font-semibold">
            Next-Gen Production Visualization
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#18203B] tracking-[-0.025em]">
            3D Stage &amp; Product Studio
          </h1>
          <p className="text-sm sm:text-base text-[#434D70] leading-relaxed max-w-2xl">
            Configure SBL structures with live metallic finishes and exploded assembly layers, or simulate stage trusses, moving heads, P2.6 LED screens, and line-array rigs in real time.
          </p>
        </motion.div>
      </div>

      {/* Interactive 3D Product Configurator */}
      <Interactive3DProductConfigurator
        onBookConfigured={(title) => openBookingModal({ customRequests: `Configured 3D Studio Asset: ${title}` })}
      />

      {/* Interactive 3D Stage Simulation (Direct, unboxed without redundant double container) */}
      <ScrollReveal className="space-y-5" yOffset={24}>
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[#4E458E] font-semibold">
            Stage Footprint Simulator
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#18203B] tracking-[-0.025em]">
            Rigging Truss &amp; Lighting Plot
          </h2>
        </div>

        <Interactive3DStagePlanner />
      </ScrollReveal>

      {/* Open-Canvas Production Engineering Guarantees (Hairline ruled 2x2 grid) */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 pt-4" staggerDelay={0.08}>
        {guarantees.map((item) => (
          <StaggerItem key={item.num}>
            <div className="pt-6 border-t border-[#5C6CA8]/18 space-y-2.5 group">
              <div className="flex items-center gap-3">
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -3, rotate: -6, scale: 1.06 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-xs ${item.bg}`}
                >
                  {item.icon}
                </motion.div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#18203B] group-hover:text-[#4E458E] transition-colors">
                  {item.num} {item.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4E577B] leading-relaxed pl-[52px]">
                {item.body}
              </p>
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </div>
  );
};
