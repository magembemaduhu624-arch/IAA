import React from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  iconBgClass?: string;
  onClick?: () => void;
  subtext?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconBgClass = 'bg-[#E8F1FC] text-[#0B4EA2]',
  onClick,
  subtext,
}: StatCardProps) {
  const interactiveClass = onClick
    ? 'cursor-pointer hover:bg-[#F8FBFF] hover:border-[#BFD7F6] active:scale-[0.99] transition-all text-left'
    : 'text-left';

  const content = (
    <>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBgClass}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xs sm:text-sm font-medium text-slate-600 truncate">{label}</div>
        <div className="font-display font-bold text-2xl text-slate-900 tabular-nums leading-tight mt-0.5">
          {value}
        </div>
        {subtext && <div className="text-[11px] text-slate-500 mt-0.5 truncate">{subtext}</div>}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 flex items-center gap-3 shadow-xs ${interactiveClass}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`w-full bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 flex items-center gap-3 shadow-xs ${interactiveClass}`}
    >
      {content}
    </div>
  );
}
