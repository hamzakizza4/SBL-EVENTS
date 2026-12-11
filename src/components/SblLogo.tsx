import React from 'react';
import { sblWeddingCoupleLogoImg } from '../data/mockData';

interface SblLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  tagline?: string;
  className?: string;
  badge?: string;
  animated?: boolean;
  onDark?: boolean;
}

export const SblLogo: React.FC<SblLogoProps> = ({
  size = 'md',
  showText = true,
  tagline = 'We Design Your Dream',
  className = '',
  animated = false,
  onDark = false,
}) => {
  const sizeClasses = {
    xs: { icon: 'w-7 h-7', text: 'text-sm', sub: 'text-[9px]' },
    sm: { icon: 'w-8 h-8', text: 'text-sm', sub: 'text-[10px]' },
    md: { icon: 'w-9 h-9', text: 'text-base sm:text-lg', sub: 'text-[10px]' },
    lg: { icon: 'w-12 h-12', text: 'text-xl sm:text-2xl', sub: 'text-xs' },
    xl: { icon: 'w-16 h-16', text: 'text-2xl sm:text-3xl', sub: 'text-sm' },
    '2xl': { icon: 'w-24 h-24', text: 'text-3xl sm:text-4xl', sub: 'text-base' },
  }[size];

  return (
    <div className={`flex items-center gap-3 text-left shrink-0 ${className}`}>
      <div
        className={`relative ${sizeClasses.icon} rounded-xl overflow-hidden bg-white shrink-0 border border-[#5C6CA8]/25 shadow-md ${
          animated ? 'hover:border-[#C45E37]/60 transition-colors duration-200' : ''
        }`}
      >
        <img
          src={sblWeddingCoupleLogoImg}
          alt="SBL Events"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#273668]/25 via-transparent to-transparent pointer-events-none" />
      </div>

      {showText && (
        <div className="min-w-0">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span
              className={`font-syne font-extrabold tracking-[-0.03em] ${
                onDark ? 'text-white' : 'text-[#18203B]'
              } ${sizeClasses.text}`}
            >
              SBL <span className={onDark ? 'text-[#F7B89B]' : 'text-[#4E458E]'}>EVENTS</span>
            </span>
          </div>
          {tagline && (
            <p className={`tracking-wide truncate ${onDark ? 'text-white/75' : 'text-[#566085]'} ${sizeClasses.sub}`}>
              {tagline}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
