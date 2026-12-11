import React from 'react';
import {
  User,
  Sparkles,
  Heart,
  Award,
  Crown,
  Building2,
  Star,
  Music,
  Mic,
  Flame,
  ShieldCheck,
  Gem,
  Tent,
} from 'lucide-react';

interface ReviewAvatarProps {
  name: string;
  avatarIcon?: string;
  avatarBg?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ICON_PALETTES = [
  { bg: 'bg-[#EBF3FC] border-[#9CC8EC] text-[#2B5C8F]', Icon: Sparkles },
  { bg: 'bg-[#EFEAF9] border-[#C3B4EE] text-[#4E458E]', Icon: Building2 },
  { bg: 'bg-[#FCE4D8] border-[#F7B89B] text-[#B55432]', Icon: Heart },
  { bg: 'bg-gradient-to-br from-[#273668] to-[#4E458E] border-[#4E458E] text-white', Icon: Award },
  { bg: 'bg-[#EBF3FC] border-[#9CC8EC] text-[#4E458E]', Icon: Music },
  { bg: 'bg-[#EFEAF9] border-[#C3B4EE] text-[#4E458E]', Icon: Crown },
  { bg: 'bg-[#FCE4D8] border-[#F7B89B] text-[#B55432]', Icon: Star },
  { bg: 'bg-[#E5F6EE] border-[#8CD3B0] text-[#176443]', Icon: ShieldCheck },
  { bg: 'bg-[#EBF3FC] border-[#9CC8EC] text-[#B55432]', Icon: Flame },
  { bg: 'bg-[#EFEAF9] border-[#C3B4EE] text-[#2B5C8F]', Icon: Gem },
  { bg: 'bg-[#FCE4D8] border-[#F7B89B] text-[#18203B]', Icon: Tent },
];

export const ReviewAvatar: React.FC<ReviewAvatarProps> = ({
  name,
  avatarIcon,
  size = 'md',
}) => {
  const hash = (name || 'Client').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const palette = ICON_PALETTES[hash % ICON_PALETTES.length];

  let SelectedIcon = palette.Icon;
  if (avatarIcon === 'heart') SelectedIcon = Heart;
  else if (avatarIcon === 'building') SelectedIcon = Building2;
  else if (avatarIcon === 'sparkles') SelectedIcon = Sparkles;
  else if (avatarIcon === 'music') SelectedIcon = Music;
  else if (avatarIcon === 'award') SelectedIcon = Award;
  else if (avatarIcon === 'crown') SelectedIcon = Crown;
  else if (avatarIcon === 'star') SelectedIcon = Star;
  else if (avatarIcon === 'mic') SelectedIcon = Mic;
  else if (avatarIcon === 'user') SelectedIcon = User;

  const sizeClasses = {
    sm: 'w-9 h-9 min-w-[36px] min-h-[36px]',
    md: 'w-11 h-11 min-w-[44px] min-h-[44px]',
    lg: 'w-14 h-14 min-w-[56px] min-h-[56px]',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-2xl flex items-center justify-center border shadow-sm ${palette.bg} transition-transform hover:scale-105 shrink-0`}
      title={name}
      aria-label={`Review avatar for ${name}`}
    >
      <SelectedIcon className={`${iconSizes[size]} shrink-0`} />
    </div>
  );
};
