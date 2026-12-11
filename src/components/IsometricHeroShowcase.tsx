import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import kwanjulaRoyalStageImg from '../assets/images/kwanjula_royal_stage_1787463864885.jpg';
import sblMegaTentImg from '../assets/images/sbl_mega_tent_1787463878262.jpg';
import sblLedScreenImg from '../assets/images/sbl_led_screen_1787463891580.jpg';
import sblStageBlueTrussImg from '../assets/images/sbl_stage_blue_truss_1788001016044.jpg';
import {
  ArrowRight,
  MessageCircle,
  Tv,
  Tent,
  Volume2,
  CheckCircle2,
  Sliders,
  ChevronRight,
} from 'lucide-react';

export const IsometricHeroShowcase: React.FC = () => {
  const { openBookingModal, setCurrentPage, openSearch } = useApp();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  return (
    <section
      id="isometric-hero-showcase"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      className="relative w-full overflow-hidden bg-gradient-to-br from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8] text-[#18203B] pt-28 sm:pt-32 pb-20 sm:pb-24 border-b border-[#5C6CA8]/18"
    >
      {/* Subtle Pastel Radial & Perspective Grid */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[420px] rounded-full opacity-85"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(247, 184, 155, 0.25), rgba(195, 180, 238, 0.2), transparent 72%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(92, 108, 168, 0.14) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(244, 166, 132, 0.18) 1px, transparent 1px)
            `,
            backgroundSize: '54px 54px',
            transform: 'perspective(1000px) rotateX(60deg) scale(2.1)',
            transformOrigin: '50% 65%',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#EBF3FC] via-transparent to-[#EFEAF9]/70" />
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 border-b border-[#5C6CA8]/18">
          <p className="text-xs uppercase tracking-[0.2em] text-[#4E458E] font-semibold">
            SBL Production &amp; Rigging Division · Masaka &amp; Lwengo
          </p>
          <a
            href={`mailto:${COMPANY_CONTACT_INFO.email}`}
            className="text-xs font-mono text-[#566085] hover:text-[#18203B] transition-colors"
          >
            {COMPANY_CONTACT_INFO.email}
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left 7 Cols: 3D Isometric Stacked Production Cards */}
          <div className="lg:col-span-7 relative flex items-center justify-center min-h-[440px] sm:min-h-[520px] py-4">
            <motion.div
              animate={{
                rotateY: mousePos.x * 10,
                rotateX: -mousePos.y * 10,
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              style={{ transformStyle: 'preserve-3d', perspective: 1200 }}
              className="relative w-full max-w-xl mx-auto flex items-center justify-center"
            >
              {/* Base Iso Card */}
              <div
                className="relative w-[320px] sm:w-[460px] h-[230px] sm:h-[290px] rounded-3xl bg-white/95 p-3 border border-[#5C6CA8]/20 shadow-2xl"
                style={{
                  transform: 'rotateX(22deg) rotateY(-18deg) rotateZ(7deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div className="w-full h-full rounded-2xl overflow-hidden bg-[#EBF3FC] relative">
                  <img
                    src={sblStageBlueTrussImg}
                    alt="SBL Stage"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/80 via-transparent to-transparent flex items-end p-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#FCE4D8] block font-semibold">
                        Live Stage Rig
                      </span>
                      <h4 className="font-syne text-sm font-bold text-white">
                        European Box Truss &amp; P2.6 LED
                      </h4>
                    </div>
                  </div>
                </div>
              </div>

              {/* Layer 1 Floating Card */}
              <div
                className="absolute top-2 -left-2 sm:left-2 z-30 w-[240px] sm:w-[290px] rounded-2xl bg-white/95 p-4 border border-[#9CC8EC]/45 shadow-xl"
                style={{
                  transform: 'rotateX(18deg) rotateY(-16deg) rotateZ(5deg) translateZ(42px)',
                }}
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#5C6CA8]/15">
                  <div className="flex items-center gap-2">
                    <Tent className="w-4 h-4 text-[#2B5C8F]" />
                    <h4 className="font-syne text-xs font-bold text-[#18203B]">Mega Marquee Fleet</h4>
                  </div>
                  <span className="text-[10px] font-mono text-[#2B5C8F] font-semibold">2,500+ Pax</span>
                </div>
                <div className="mt-2.5 relative rounded-xl overflow-hidden h-20">
                  <img src={sblMegaTentImg} alt="Mega Tent" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Layer 2 Floating Card */}
              <div
                className="hidden sm:block absolute top-32 right-0 z-20 w-[260px] rounded-2xl bg-white/95 p-4 border border-[#C3B4EE]/45 shadow-xl"
                style={{
                  transform: 'rotateX(18deg) rotateY(-16deg) rotateZ(5deg) translateZ(20px)',
                }}
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-[#5C6CA8]/15">
                  <div className="flex items-center gap-2">
                    <Tv className="w-4 h-4 text-[#4E458E]" />
                    <h4 className="font-syne text-xs font-bold text-[#18203B]">Curved P2.6 LED</h4>
                  </div>
                  <span className="text-[10px] font-mono text-[#566085] font-semibold">4K IP65</span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <img src={sblLedScreenImg} alt="LED Screen" referrerPolicy="no-referrer" className="w-full h-14 rounded-lg object-cover" />
                  <img src={kwanjulaRoyalStageImg} alt="Royal Stage" referrerPolicy="no-referrer" className="w-full h-14 rounded-lg object-cover" />
                </div>
              </div>

              {/* Layer 3 Floating Card */}
              <div
                className="absolute -bottom-4 left-4 sm:left-14 z-40 w-[260px] sm:w-[300px] rounded-2xl bg-white/95 p-4 border border-[#F7B89B]/55 shadow-xl"
                style={{
                  transform: 'rotateX(18deg) rotateY(-16deg) rotateZ(5deg) translateZ(62px)',
                }}
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#5C6CA8]/15">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-[#B55432]" />
                    <h4 className="font-syne text-xs font-bold text-[#18203B]">Line Array Audio</h4>
                  </div>
                  <span className="text-[10px] font-mono text-[#B55432] font-semibold">118 dB</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#566085]">Daily Dispatch</span>
                  <span className="font-mono font-bold text-[#18203B]">UGX 850,000+</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right 5 Cols */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.22em] text-[#4E458E] font-semibold">
                Uganda Production Powerhouse
              </p>
              <h1 className="font-syne text-4xl sm:text-5xl font-extrabold text-[#18203B] tracking-[-0.03em] leading-[1.04]">
                Event Rigging &amp; <span className="text-[#4E458E]">Spatial Craft</span>
              </h1>
            </div>

            <p className="text-sm sm:text-base text-[#566085] leading-relaxed">
              From Masaka and Lwengo to national galas across Uganda, SBL Events delivers European clear-span marquees, box truss stages, P2.6 curved LED walls, and concert line-array acoustics.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                '100km/h Wind Anchored',
                'Ducted HVAC Cooling',
                '100kVA Silent Power',
                'B2B Sub-Hiring Fleet',
              ].map((feat) => (
                <div
                  key={feat}
                  className="p-3 rounded-2xl bg-white/90 border border-[#5C6CA8]/18 flex items-center gap-2 text-[#18203B] font-medium shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2B5C8F] shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="isometric-hero-book-btn"
                onClick={() => openBookingModal()}
                className="tactile-pill-btn px-7 py-3.5 text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Book Inspection</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setCurrentPage('gallery')}
                className="btn-effect-glass-3d px-6 py-3.5 rounded-full bg-white text-[#18203B] text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer font-semibold"
              >
                <span>Portfolio</span>
                <ChevronRight className="w-4 h-4 text-[#4E458E]" />
              </button>

              <button
                onClick={() => openSearch()}
                className="btn-effect-magnetic-outline px-4 py-3.5 rounded-full bg-white text-[#566085] hover:text-[#18203B] text-xs inline-flex items-center gap-1.5 cursor-pointer font-medium"
              >
                <Sliders className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>Search Fleet</span>
              </button>

              <a
                href={COMPANY_CONTACT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-effect-peach px-5 py-3.5 text-xs inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
