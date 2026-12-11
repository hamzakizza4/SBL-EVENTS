import React from 'react';
import { useApp } from '../context/AppContext';
import {
  sblAboutGardenLightsImg,
  sblMegaTentImg,
  sblBridalDecorImg,
} from '../data/mockData';
import { IsometricHeroShowcase } from './IsometricHeroShowcase';
import { ScrollReveal, StaggerContainer, StaggerItem } from './ScrollReveal';
import { DepthParallaxSection, DepthLayer, ParallaxTiltCard } from './DepthParallaxLayers';
import {
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Truck,
  Calendar,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { HoldToActionButton } from './HoldToActionButton';
import { SplitConfirmButton } from './SplitConfirmButton';

export const AboutView: React.FC = () => {
  const { openBookingModal, inventory, isAdminLoggedIn, deleteInventoryItem, showToast } = useApp();
  const prefersReduced = useReducedMotion();

  const standards = [
    {
      num: '01.',
      title: 'Structural Wind-Load Certified',
      body: 'All clear-span and alpine marquees are engineered to withstand 100km/h wind loads with certified concrete ballast or steel earth anchoring.',
      icon: <ShieldCheck className="w-5 h-5 text-[#2B5C8F]" />,
      iconBg: 'bg-[#DCEBF9] border-[#9CC8EC]/55',
    },
    {
      num: '02.',
      title: '100% Uninterrupted Power',
      body: 'Major deployments are powered by synchronized Cummins silent diesel generators with automatic transfer failover.',
      icon: <Zap className="w-5 h-5 text-[#4E458E]" />,
      iconBg: 'bg-[#EFEAF9] border-[#C3B4EE]/55',
    },
    {
      num: '03.',
      title: 'Direct Rigging Engineers',
      body: 'Experienced stage managers and sound engineers remain stationed on-site throughout every ceremony and concert.',
      icon: <CheckCircle2 className="w-5 h-5 text-[#B55432]" />,
      iconBg: 'bg-[#FCE4D8] border-[#F7B89B]/60',
    },
    {
      num: '04.',
      title: 'Nationwide Fleet Dispatch',
      body: 'Dedicated heavy logistics trucks operate out of Lwengo and Masaka hubs to deliver on schedule across central and western Uganda.',
      icon: <Truck className="w-5 h-5 text-[#2B5C8F]" />,
      iconBg: 'bg-[#DCEBF9] border-[#9CC8EC]/55',
    },
  ];

  return (
    <div id="about-view" className="w-full overflow-x-clip pb-24 space-y-20 sm:space-y-24 text-[#18203B]">
      <IsometricHeroShowcase />

      <div className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-14 space-y-24">
        {/* Open-Canvas Visitor Story (No enclosing card container) */}
        <DepthParallaxSection id="about-story-section" className="py-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <DepthLayer depth={0.06} pointerFactor={0.08} className="lg:col-span-7 space-y-6 min-w-0">
              <ScrollReveal yOffset={20} className="space-y-3">
                <p className="text-xs uppercase tracking-[0.22em] text-[#4E458E] font-semibold">
                  Our Story · Masaka · Lwengo · All of Uganda
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-[#18203B] leading-[1.08]">
                  Built Around Celebrations You Can Simply Enjoy
                </h2>
                {!prefersReduced && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="h-[2px] w-24 origin-left rounded-full bg-gradient-to-r from-[#7EB3E6] via-[#8D7AD8] to-[#F4A684]"
                  />
                )}
              </ScrollReveal>

              <StaggerContainer className="space-y-5 text-sm sm:text-[16px] text-[#353E60] leading-[1.78] max-w-[65ch]" staggerDelay={0.1}>
                <StaggerItem>
                  <p>
                    SBL Events started in Lwengo and Masaka with a straightforward belief: when families and organizations come together for life&apos;s biggest moments, hosts should be able to welcome every guest without worrying about sudden rain, uneven stages, or muffled sound. Across more than 1,500 weddings, traditional Kwanjula ceremonies, corporate galas, and live concerts nationwide, our team has earned its reputation by building every temporary venue with the care of permanent architecture.
                  </p>
                </StaggerItem>
                <StaggerItem>
                  <p>
                    Guests notice that craftsmanship the moment they walk through the entrance. Our European clear-span marquees are tensioned and ballasted for calm shelter in any season, dressed in tailored draping, cooled quietly for midday comfort, and anchored by crisp P2.6 curved LED walls and concert-grade line-array acoustics so every toast, vow, and performance reaches the final table clearly.
                  </p>
                </StaggerItem>
                <StaggerItem>
                  <p>
                    From your first inquiry to the last truck leaving your grounds, we keep planning refreshing and transparent. You can preview stage layouts in live 3D, check real calendar dates ahead of time, choose transparent packages, and rely on dedicated site engineers who remain on hand throughout your entire celebration.
                  </p>
                </StaggerItem>
              </StaggerContainer>

              <ScrollReveal yOffset={16} delay={0.15} className="pt-5 border-t border-[#5C6CA8]/16 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#566085] font-medium tabular-nums">
                  <span>1,500+ Celebrations Hosted</span>
                  <span aria-hidden="true">·</span>
                  <span>25,000+ m² Tent Fleet</span>
                  <span aria-hidden="true">·</span>
                  <span>24/7 On-Site Technical Crew</span>
                </div>

                <HoldToActionButton
                  variant="reserve"
                  size="sm"
                  label="Hold to Plan Event"
                  holdingLabel="Opening..."
                  icon={<Calendar className="w-3.5 h-3.5" />}
                  trailingIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  onTrigger={() => openBookingModal()}
                />
              </ScrollReveal>
            </DepthLayer>

            {/* Floating Editorial Photography Column */}
            <DepthLayer depth={-0.08} pointerFactor={0.18} className="lg:col-span-5 grid grid-cols-1 gap-5 min-w-0">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-3xl overflow-hidden bg-[#EBF3FC] min-h-[240px] shadow-[0_24px_60px_-20px_rgba(56,72,128,0.28)] animate-float-slow"
              >
                <img
                  src={sblBridalDecorImg}
                  alt="Tailored SBL Events luxury bridal marquee interior"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/75 via-[#18203B]/15 to-transparent flex items-end p-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#FCE4D8] font-semibold">
                      Weddings &amp; Kwanjula
                    </p>
                    <p className="font-display text-base font-bold text-white mt-0.5">
                      Warm, Calm Pavilions Crafted for Every Guest
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-3xl overflow-hidden bg-[#EFEAF9] min-h-[195px] shadow-[0_24px_60px_-20px_rgba(78,69,142,0.26)] animate-float-reverse sm:ml-6"
              >
                <img
                  src={sblMegaTentImg}
                  alt="Clear-span mega marquee structure deployed by SBL Events"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/75 via-[#18203B]/15 to-transparent flex items-end p-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#DCEBF9] font-semibold">
                      Clear-Span Engineering
                    </p>
                    <p className="font-display text-base font-bold text-white mt-0.5">
                      Weather-Tested Shelters &amp; Uninterrupted Power
                    </p>
                  </div>
                </div>
              </motion.div>
            </DepthLayer>
          </div>
        </DepthParallaxSection>

        {/* Open-Canvas Engineering Commitments (Hairline ruled 2x2 grid, no heavy box borders) */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10" staggerDelay={0.08}>
          {standards.map((std) => (
            <StaggerItem key={std.num}>
              <div className="pt-6 border-t border-[#5C6CA8]/20 space-y-3 group">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <motion.div
                      whileHover={prefersReduced ? undefined : { y: -3, rotate: 6, scale: 1.06 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-xs ${std.iconBg}`}
                    >
                      {std.icon}
                    </motion.div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-[#18203B] group-hover:text-[#4E458E] transition-colors">
                      {std.num} {std.title}
                    </h3>
                  </div>
                </div>
                <p className="text-sm text-[#4B5478] leading-relaxed pl-[52px]">
                  {std.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Open-Canvas Certified Inventory Fleet */}
        <ScrollReveal
          className="relative pt-12 border-t border-[#5C6CA8]/18 space-y-8 overflow-hidden"
          yOffset={28}
        >
          <div className="absolute -top-6 right-0 w-full lg:w-1/2 h-56 pointer-events-none overflow-hidden rounded-3xl opacity-45">
            <img
              src={sblAboutGardenLightsImg}
              alt="SBL Events Garden Lighting Fleet"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#EBF3FC]/85 to-[#EBF3FC]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#EBF3FC] via-transparent to-[#EBF3FC]" />
          </div>

          <div className="relative z-10 space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#4E458E] font-semibold">Equipment Fleet</p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.025em] text-[#18203B]">
              Certified Inventory &amp; Rigging Arsenal
            </h2>
          </div>

          {inventory.length > 0 ? (
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
              {inventory.map((item) => (
                <ParallaxTiltCard
                  key={item.id}
                  className="p-5 rounded-2xl bg-white/90 border border-[#5C6CA8]/18 space-y-2 flex flex-col justify-between hover:border-[#4E458E]/40 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] gap-2 mb-1.5">
                      <span className="uppercase tracking-wider font-semibold text-[#4E458E] truncate">{item.category}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-mono tabular-nums text-[#B55432] bg-[#FCE4D8]/80 px-2 py-0.5 rounded">{item.totalQuantity} units</span>
                        {isAdminLoggedIn && (
                          <SplitConfirmButton
                            compact
                            intent="danger"
                            triggerLabel="Delete"
                            cancelLabel="No"
                            confirmLabel="Yes"
                            title="Permanently delete equipment item (Admin)"
                            onConfirm={() => {
                              deleteInventoryItem(item.id);
                              showToast('Equipment Deleted', `"${item.name}" permanently removed site-wide.`, 'success');
                            }}
                          />
                        )}
                      </div>
                    </div>
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#18203B] line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-[#566085] line-clamp-2 mt-1">{item.specs}</p>
                  </div>
                </ParallaxTiltCard>
              ))}
            </div>
          ) : (
            <div className="relative z-10 py-8 border-y border-[#5C6CA8]/14 text-center space-y-2">
              <p className="font-display font-bold text-base text-[#18203B]">Equipment Fleet Being Updated</p>
              <p className="text-xs sm:text-sm text-[#566085] max-w-md mx-auto">
                Our production inventory catalog is currently being populated. Contact us directly or book a venue inspection for custom marquee, stage, and audio quotes.
              </p>
            </div>
          )}

          <div className="relative z-10 pt-6 border-t border-[#5C6CA8]/16 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#566085]">
              <ShieldCheck className="w-4 h-4 text-[#2B5C8F]" />
              <span>Full liability insurance &amp; structural certifications included.</span>
            </div>

            <HoldToActionButton
              variant="reserve"
              size="sm"
              label="Hold to Book Inspection"
              holdingLabel="Opening..."
              trailingIcon={<ArrowRight className="w-4 h-4" />}
              onTrigger={() => openBookingModal()}
            />
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
