import React from 'react';

const SBL_BRAND_LOGO_URL = '/assets/aistudio/Analysis_output_1_c301c09a.png';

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
    xs: { icon: 'w-8 h-8 rounded-lg', text: 'text-sm', sub: 'text-[9px]' },
    sm: { icon: 'w-9 h-9 rounded-xl', text: 'text-sm', sub: 'text-[10px]' },
    md: { icon: 'w-10 h-10 rounded-xl', text: 'text-base sm:text-lg', sub: 'text-[10px]' },
    lg: { icon: 'w-14 h-14 rounded-2xl', text: 'text-xl sm:text-2xl', sub: 'text-xs' },
    xl: { icon: 'w-16 h-16 rounded-2xl', text: 'text-2xl sm:text-3xl', sub: 'text-sm' },
    '2xl': { icon: 'w-24 h-24 rounded-2xl', text: 'text-3xl sm:text-4xl', sub: 'text-base' },
  }[size];

  return (
    <div className={`flex items-center gap-3 text-left shrink-0 ${className}`}>
      <div
        className={`relative ${sizeClasses.icon} overflow-hidden bg-[#080A10] shrink-0 border border-[#7D8CE0]/35 shadow-md ${
          animated ? 'hover:border-[#22D3EE]/70 transition-colors duration-200' : ''
        }`}
      >
        <img
          src={SBL_BRAND_LOGO_URL}
          alt="SBL Events Logo"
          className="w-full h-full object-contain object-center p-0.5"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#22D3EE]/10 via-transparent to-[#C3B4EE]/10 pointer-events-none" />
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
