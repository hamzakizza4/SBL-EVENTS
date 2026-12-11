import React from 'react';
import { motion } from 'motion/react';
import {
  Phone,
  Mail,
  MessageCircle,
  Film,
  ExternalLink,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { DepthParallaxSection, DepthLayer } from './DepthParallaxLayers';
import { HoldToActionButton } from './HoldToActionButton';

export interface HeroCtaProps {
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: React.ReactNode;
  isExternal?: boolean;
  variant?: 'primary' | 'secondary' | 'tiktok' | 'whatsapp';
  id?: string;
}

export interface GeometricHeroBannerProps {
  badgeText?: string;
  badgeIcon?: React.ReactNode;
  primaryHeading: string;
  accentHeading?: string;
  description: string | React.ReactNode;
  primaryCta?: HeroCtaProps;
  secondaryCta?: HeroCtaProps;
  tertiaryCta?: HeroCtaProps;
  mainImage: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  bgPatternImage?: string;
  showSocials?: boolean;
  bottomWebsite?: string;
  bottomPhone?: string;
  customSlot?: React.ReactNode;
  tagline?: string;
  stats?: { label: string; value: string }[];
  fullBleed?: boolean;
}

export const GeometricHeroBanner: React.FC<GeometricHeroBannerProps> = ({
  badgeText = 'We Design Your Dream',
  primaryHeading,
  accentHeading,
  description,
  primaryCta,
  secondaryCta,
  tertiaryCta,
  mainImage,
  secondaryImage,
  bgPatternImage,
  showSocials = true,
  bottomWebsite = 'www.sbleventsuganda.com',
  bottomPhone = '+256 752 420 911',
  customSlot,
  tagline = 'Masaka · Lwengo · Serving All Uganda',
  stats,
  fullBleed = true,
}) => {
  const renderCtaButton = (cta?: HeroCtaProps, isFirst?: boolean) => {
    if (!cta) return null;

    const isWhatsapp = cta.variant === 'whatsapp' || Boolean(cta.href?.includes('wa.me'));
    const isCall = Boolean(cta.href?.startsWith('tel:'));
    const isReserve =
      !cta.href &&
      (cta.variant === 'primary' || (!cta.variant && isFirst)) &&
      /book|reserve|plan/i.test(cta.label);

    if (isWhatsapp) {
      return (
        <HoldToActionButton
          key={cta.label}
          id={cta.id}
          variant="whatsapp"
          label={cta.label.toLowerCase().includes('hold') ? cta.label : `Hold · ${cta.label}`}
          holdingLabel="Opening WhatsApp"
          href={cta.href}
          external={cta.isExternal}
          onTrigger={cta.onClick}
          icon={cta.icon}
          size="lg"
        />
      );
    }

    if (isCall) {
      return (
        <HoldToActionButton
          key={cta.label}
          id={cta.id}
          variant="call"
          label={cta.label.toLowerCase().includes('hold') ? cta.label : `Hold · ${cta.label}`}
          holdingLabel="Dialing"
          href={cta.href}
          onTrigger={cta.onClick}
          icon={cta.icon}
          size="lg"
        />
      );
    }

    if (isReserve) {
      return (
        <HoldToActionButton
          key={cta.label}
          id={cta.id}
          variant="reserve"
          label={cta.label.toLowerCase().includes('hold') ? cta.label : `Hold · ${cta.label}`}
          holdingLabel="Reserving"
          onTrigger={cta.onClick}
          icon={cta.icon}
          size="lg"
        />
      );
    }

    const isPrimary = cta.variant === 'primary' || (!cta.variant && isFirst);
    const isTiktok = cta.variant === 'tiktok';
    const variantClasses = isPrimary
      ? 'tactile-pill-btn text-xs sm:text-sm px-7 py-3.5'
      : isTiktok
      ? 'btn-effect-peach text-xs sm:text-sm px-6 py-3.5'
      : 'btn-effect-magnetic-outline rounded-full bg-white/90 text-[#18203B] text-xs sm:text-sm px-6 py-3.5 font-semibold';

    const content = (
      <>
        {cta.icon}
        <span>{cta.label}</span>
        {cta.isExternal && <ExternalLink className="w-3.5 h-3.5 opacity-70" />}
      </>
    );

    if (cta.href) {
      return (
        <a
          key={cta.label}
          id={cta.id}
          href={cta.href}
          target={cta.isExternal ? '_blank' : undefined}
          rel={cta.isExternal ? 'noopener noreferrer' : undefined}
          className={`inline-flex items-center justify-center gap-2 cursor-pointer ${variantClasses}`}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        key={cta.label}
        id={cta.id}
        type="button"
        onClick={cta.onClick}
        className={`inline-flex items-center justify-center gap-2 cursor-pointer ${variantClasses}`}
      >
        {content}
      </button>
    );
  };

  return (
    <DepthParallaxSection
      className={`relative w-full overflow-hidden border-b border-[#5C6CA8]/18 bg-gradient-to-br from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8] text-[#18203B] ${
        fullBleed ? '' : 'rounded-3xl border'
      }`}
    >
      {/* Background Parallax Layer — Restored Full-Color Background Photography */}
      <DepthLayer depth={-0.3} pointerFactor={-0.3} className="absolute inset-0 z-0 pointer-events-none">
        <img
          src={bgPatternImage || mainImage}
          alt="SBL Event Backdrop"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#EBF3FC]/92 via-[#EFEAF9]/80 to-[#FCE4D8]/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#EBF3FC] via-transparent to-[#EFEAF9]/70" />
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] max-w-[140vw] h-[380px] rounded-full"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(247, 184, 155, 0.28), rgba(195, 180, 238, 0.18), transparent 70%)',
          }}
        />
      </DepthLayer>

      {/* Main Container */}
      <div className="relative z-20 max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-14 pt-28 sm:pt-32 pb-14">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#5C6CA8]/18 mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#4E458E] font-semibold">
            {badgeText} · {tagline}
          </p>

          {showSocials && (
            <div className="flex flex-wrap items-center gap-2">
              <HoldToActionButton
                variant="whatsapp"
                compact
                label="Hold for WhatsApp"
                holdingLabel="Opening"
                href={COMPANY_CONTACT_INFO.whatsappUrl}
                external
                title="Hold to open WhatsApp chat"
              />
              <a
                href={COMPANY_CONTACT_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-effect-glass-3d w-8 h-8 rounded-full bg-white text-[#4E458E] flex items-center justify-center"
                title="Watch TikTok Reels"
              >
                <Film className="w-3.5 h-3.5" />
              </a>
              <a
                href={`mailto:${COMPANY_CONTACT_INFO.email}?subject=SBL%20Events%20Inquiry`}
                className="btn-effect-glass-3d w-8 h-8 rounded-full bg-white text-[#B55432] flex items-center justify-center"
                title={COMPANY_CONTACT_INFO.email}
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
              <HoldToActionButton
                variant="call"
                compact
                label="Hold to Call"
                holdingLabel="Dialing"
                href={`tel:${COMPANY_CONTACT_INFO.primaryPhone}`}
                title="Hold to call SBL Hotline"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <DepthLayer depth={0.08} pointerFactor={0.1} className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              {accentHeading && (
                <p className="text-xs uppercase tracking-[0.22em] text-[#2B5C8F] font-semibold">
                  {accentHeading}
                </p>
              )}
              <h1 className="font-syne text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#18203B] tracking-[-0.03em] leading-[1.04]">
                {primaryHeading}
              </h1>
            </div>

            <div className="text-sm sm:text-base text-[#3E476B] max-w-2xl leading-relaxed font-medium">
              {description}
            </div>

            {customSlot && <div className="pt-1">{customSlot}</div>}

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              {renderCtaButton(primaryCta, true)}
              {renderCtaButton(secondaryCta, false)}
              {renderCtaButton(tertiaryCta, false)}
            </div>

            {stats && stats.length > 0 && (
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[#5C6CA8]/18 max-w-lg">
                {stats.map((stat, i) => (
                  <div key={i}>
                    <span className="font-syne text-xl sm:text-2xl font-bold text-[#18203B] block">
                      {stat.value}
                    </span>
                    <span className="text-xs text-[#566085] font-medium">{stat.label}</span>
                  </div>
                ))}
              </div>
            )}
          </DepthLayer>

          {/* Floating Architectural Right Visual Frame (No boxy outer padding container) */}
          <DepthLayer depth={-0.06} pointerFactor={0.22} className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
              className="relative h-72 sm:h-88 rounded-[28px] overflow-hidden bg-white shadow-[0_28px_64px_-20px_rgba(54,72,128,0.3)] border border-white/60"
            >
              <img
                src={mainImage}
                alt={primaryHeading}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/75 via-transparent to-transparent" />
              {secondaryImage && (
                <div className="animate-float-slow absolute bottom-4 right-4 w-24 h-24 rounded-2xl overflow-hidden border-2 border-white shadow-xl">
                  <img
                    src={secondaryImage}
                    alt="Production Detail"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="absolute bottom-4 left-5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#FCE4D8] font-semibold">Verified Fleet</p>
                <p className="font-display text-sm font-bold text-white">SBL Production Division</p>
              </div>
            </motion.div>
          </DepthLayer>
        </div>

        <div className="mt-10 pt-5 border-t border-[#5C6CA8]/18 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#566085]">
          <div className="flex items-center gap-2 font-mono">
            <Globe className="w-3.5 h-3.5 text-[#4E458E]" />
            <span className="text-[#18203B] font-semibold">{bottomWebsite}</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#18203B] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2B5C8F]" />
              Direct Rigging &amp; Dispatch
            </span>
            <span className="hidden sm:inline">·</span>
            <span>
              Hotline: <strong className="text-[#4E458E] font-mono">{bottomPhone}</strong>
            </span>
          </div>
        </div>
      </div>
    </DepthParallaxSection>
  );
};
