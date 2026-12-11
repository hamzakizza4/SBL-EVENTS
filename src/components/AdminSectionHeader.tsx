import React from 'react';
import { ArrowLeft, LucideIcon } from 'lucide-react';

interface AdminSectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string | number;
  badgeColor?: 'blue' | 'amber' | 'emerald' | 'purple' | 'red';
  icon?: LucideIcon;
  onBack: () => void;
  backLabel?: string;
  children?: React.ReactNode;
}

export const AdminSectionHeader: React.FC<AdminSectionHeaderProps> = ({
  title,
  subtitle,
  badge,
  badgeColor = 'blue',
  icon: Icon,
  onBack,
  backLabel = 'Back to Overview',
  children,
}) => {
  const badgeColorClasses = {
    blue: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
    amber: 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]',
    emerald: 'bg-[#E5F6EE] text-[#176443] border-[#8CD3B0]',
    purple: 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]',
    red: 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82]',
  }[badgeColor];

  return (
    <div className="p-5 sm:p-6 rounded-[24px] border border-[#5C6CA8]/20 bg-white/92 text-[#18203B] shadow-[0_18px_45px_-22px_rgba(46,62,118,0.2)] space-y-4">
      {/* Top Bar: Navigation Back Button & Breadcrumbs */}
      <div className="flex items-center justify-between gap-3 border-b border-[#5C6CA8]/14 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="btn-effect-magnetic-outline inline-flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-medium cursor-pointer group"
          title={backLabel}
        >
          <ArrowLeft className="w-4 h-4 text-[#4E458E] group-hover:-translate-x-1 transition-transform" />
          <span>{backLabel}</span>
        </button>

        <div className="flex items-center gap-2 text-[#566085] text-xs font-mono">
          <span className="hidden sm:inline">Admin Panel</span>
          <span className="hidden sm:inline">/</span>
          <span className="text-[#18203B] font-medium truncate max-w-[120px] sm:max-w-none">{title}</span>
        </div>
      </div>

      {/* Main Header Content and Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            {Icon && (
              <div className="p-2 rounded-xl bg-[#EFEAF9] border border-[#C3B4EE] text-[#4E458E]">
                <Icon className="w-5 h-5" />
              </div>
            )}
            <h2 className="text-xl sm:text-2xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
              {title}
            </h2>
            {badge !== undefined && (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border ${badgeColorClasses}`}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs sm:text-sm text-[#566085] max-w-2xl leading-relaxed">{subtitle}</p>}
        </div>

        {/* Action Buttons Slot */}
        {children && (
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};
