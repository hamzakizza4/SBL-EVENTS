import React, { useState, useEffect } from 'react';
import {
  Clock,
  Flame,
  Calendar,
  Sparkles,
  ArrowRight,
  MessageSquare,
  Tag,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import {
  COUNTDOWN_CAMPAIGNS,
  CountdownCampaign,
  COMPANY_CONTACT_INFO,
  sblMegaTentImg,
} from '../data/mockData';
import { useApp } from '../context/AppContext';
import { formatUGX } from '../utils/currencyUtils';
import { openExternalLink } from '../utils/browserSafe';

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  totalSeconds: number;
}

function calculateTimeRemaining(targetDateStr: string): TimeRemaining {
  const target = new Date(targetDateStr).getTime();
  const now = new Date().getTime();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, totalSeconds: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    isExpired: false,
    totalSeconds: Math.floor(diff / 1000),
  };
}

export const EventCountdownBanner: React.FC = () => {
  const { setCurrentPage, calendarEvents } = useApp();
  const [activeCampaignIndex, setActiveCampaignIndex] = useState(0);

  const campaigns = COUNTDOWN_CAMPAIGNS;
  const currentCampaign: CountdownCampaign | undefined = campaigns[activeCampaignIndex] || campaigns[0];

  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() =>
    currentCampaign ? calculateTimeRemaining(currentCampaign.targetDate) : { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, totalSeconds: 0 }
  );

  useEffect(() => {
    if (!currentCampaign) return;
    setTimeLeft(calculateTimeRemaining(currentCampaign.targetDate));
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeRemaining(currentCampaign.targetDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [currentCampaign?.targetDate]);

  if (!currentCampaign) {
    return null;
  }

  const handleCtaClick = (action: 'book' | 'calendar' | 'whatsapp') => {
    if (action === 'book') {
      setCurrentPage('contact');
      setTimeout(() => {
        const formEl = document.getElementById('booking-inquiry-form');
        if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (action === 'calendar') {
      setCurrentPage('calendar');
    } else if (action === 'whatsapp') {
      const msg = encodeURIComponent(
        `Hello SBL Events! I am inquiring about the "${currentCampaign.title}" (Target Date: ${new Date(currentCampaign.targetDate).toLocaleDateString()}). Please provide date availability and quote in Uganda Shillings (UGX).`
      );
      openExternalLink(`https://wa.me/${COMPANY_CONTACT_INFO.whatsapp}?text=${msg}`);
    }
  };

  const nextConfirmedCalendarEvent = calendarEvents
    .filter((e) => (e.status === 'booked' || e.status === 'public_showcase') && new Date(e.startDate).getTime() >= new Date().getTime())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

  return (
    <div
      id="landing-countdown-section"
      className="relative overflow-hidden rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 shadow-[0_24px_60px_-24px_rgba(46,62,118,0.22)] p-6 sm:p-10 text-[#18203B]"
    >
      {/* Restored Background Image behind Pastel Atmospheric Scrim */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={sblMegaTentImg}
          alt="SBL Event Production Season"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#EBF3FC]/90 via-[#EFEAF9]/88 to-[#FCE4D8]/85" />
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[#5C6CA8]/15">
        <span className="text-xs font-semibold tracking-[0.14em] text-[#4E458E] uppercase flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#B55432]" />
          Live Urgency Countdown &amp; Season Timelines
        </span>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white/85 rounded-xl border border-[#5C6CA8]/20">
          {campaigns.map((camp, idx) => {
            const isActive = idx === activeCampaignIndex;
            return (
              <button
                key={camp.id}
                id={`campaign-tab-${camp.id}`}
                onClick={() => setActiveCampaignIndex(idx)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#273668] to-[#4E458E] text-white font-semibold'
                    : 'text-[#566085] hover:text-[#18203B]'
                }`}
              >
                {camp.badgeType === 'promo' && <Flame className="w-3.5 h-3.5" />}
                {camp.badgeType === 'showcase' && <Sparkles className="w-3.5 h-3.5" />}
                {camp.badgeType === 'festival' && <Calendar className="w-3.5 h-3.5" />}
                <span>{camp.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E458E] uppercase tracking-[0.12em]">
              <Flame className="w-3.5 h-3.5 text-[#B55432]" />
              {currentCampaign.badge}
            </span>

            {currentCampaign.slotsLeft && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white/85 text-[#18203B] border border-[#5C6CA8]/20">
                <AlertCircle className="w-3 h-3 text-[#B55432]" />
                Only {currentCampaign.slotsLeft} Prime Weekend Slots Left
              </span>
            )}

            {currentCampaign.discountValue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#FCE4D8] text-[#B55432] border border-[#F7B89B]">
                <Tag className="w-3 h-3" />
                {currentCampaign.discountLabel}: {currentCampaign.discountValue}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em] leading-snug">
              {currentCampaign.title}
            </h3>
            <p className="mt-2 text-sm text-[#566085] leading-relaxed">{currentCampaign.subtitle}</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/90 border border-[#5C6CA8]/18 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-[#9CC8EC] to-[#C3B4EE] text-[#18203B] shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-semibold text-[#4E458E] uppercase tracking-[0.14em]">
                Campaign Benefit:
              </div>
              <div className="text-xs sm:text-sm font-medium text-[#18203B]">{currentCampaign.highlightText}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {currentCampaign.perks.map((perk, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-[#566085]">
                <CheckCircle2 className="w-4 h-4 text-[#2B5C8F] shrink-0 mt-0.5" />
                <span>{perk}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <button
              id="countdown-primary-cta"
              onClick={() => handleCtaClick(currentCampaign.actionType)}
              className="tactile-pill-btn px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{currentCampaign.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="countdown-whatsapp-cta"
              onClick={() => handleCtaClick('whatsapp')}
              className="btn-effect-peach px-5 py-3 text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>

            <button
              id="countdown-calendar-cta"
              onClick={() => setCurrentPage('calendar')}
              className="btn-effect-magnetic-outline px-5 py-3 font-medium text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-[#4E458E]" />
              <span>Full Calendar</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="w-full bg-white/95 rounded-2xl p-5 sm:p-6 border border-[#5C6CA8]/20 shadow-lg text-center space-y-4">
            <div className="flex items-center justify-between text-xs text-[#566085] font-medium px-1">
              <span className="uppercase tracking-[0.12em] font-semibold text-[#4E458E] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#B55432]" />
                Target Expiration:
              </span>
              <span className="text-[#18203B] font-mono">
                {new Date(currentCampaign.targetDate).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hours', value: timeLeft.hours },
                { label: 'Mins', value: timeLeft.minutes },
                { label: 'Secs', value: timeLeft.seconds },
              ].map((block, idx) => (
                <div
                  key={block.label}
                  className={`rounded-xl p-2.5 sm:p-3 border flex flex-col items-center justify-center ${
                    idx === 3
                      ? 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]'
                      : idx % 2 === 0
                      ? 'bg-[#EBF3FC] text-[#18203B] border-[#9CC8EC]'
                      : 'bg-[#EFEAF9] text-[#18203B] border-[#C3B4EE]'
                  }`}
                >
                  <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight">
                    {String(block.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest font-semibold mt-1 text-[#566085]">
                    {block.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#5C6CA8]/12 text-left space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#566085]">All pricing quoted in:</span>
                <span className="font-semibold text-[#18203B] font-mono">Uganda Shillings (UGX)</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#566085]">Standard Tent Packages from:</span>
                <span className="font-semibold text-[#4E458E] font-mono">{formatUGX(3500000)}</span>
              </div>
            </div>

            {nextConfirmedCalendarEvent && (
              <div className="mt-3 p-3 bg-[#EBF3FC]/75 rounded-xl border border-[#9CC8EC] text-left text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-[#2B5C8F] font-semibold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Next Confirmed Dispatch:</span>
                </div>
                <div className="text-[#18203B] font-medium truncate">
                  {nextConfirmedCalendarEvent.title} ({nextConfirmedCalendarEvent.location})
                </div>
                <div className="text-[11px] text-[#566085] font-mono">
                  Date: {nextConfirmedCalendarEvent.startDate} • Confirmed
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
