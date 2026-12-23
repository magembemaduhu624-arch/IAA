interface IaaLogoProps {
  variant?: 'light' | 'blue';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function IaaLogo({ variant = 'light', size = 'md', showWordmark = true }: IaaLogoProps) {
  const iconSize = size === 'lg' ? 112 : size === 'sm' ? 42 : 76;
  const primary = variant === 'light' ? '#FFFFFF' : '#0B4EA2';
  const secondary = variant === 'light' ? '#BFDBFE' : '#1E3A8A';
  const accent = variant === 'light' ? '#93C5FD' : '#3B82F6';

  return (
    <div className="flex flex-col items-center select-none">
      <svg
        width={iconSize}
        height={Math.round(iconSize * 0.78)}
        viewBox="0 0 120 94"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Graduation cap */}
        <path
          d="M60 6L12 27L60 46L108 27L60 6Z"
          fill={primary}
          stroke={secondary}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M34 36V49C34 55 46 61 60 61C74 61 86 55 86 49V36L60 46L34 36Z"
          fill={secondary}
          fillOpacity={variant === 'light' ? 0.35 : 0.9}
        />
        {/* Tassel */}
        <path d="M97 31V50" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="97" cy="53" r="3.5" fill={accent} />
        {/* Open book */}
        <path
          d="M16 56C28 52 44 54 60 63C76 54 92 52 104 56V84C92 80 76 81 60 90C44 81 28 80 16 84V56Z"
          fill={variant === 'light' ? 'rgba(255,255,255,0.16)' : '#E8F1FC'}
          stroke={primary}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path d="M60 63V90" stroke={primary} strokeWidth="2.8" strokeLinecap="round" />
        {/* Subtle book page lines */}
        <path d="M26 65C36 63 45 65 52 69" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
        <path d="M26 73C36 71 45 73 52 77" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
        <path d="M94 65C84 63 75 65 68 69" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
        <path d="M94 73C84 71 75 73 68 77" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
      </svg>
      {showWordmark && (
        <div className="text-center mt-2">
          <div
            className={`font-display font-extrabold tracking-tight leading-none ${
              size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-xl' : 'text-3xl'
            } ${variant === 'light' ? 'text-white' : 'text-[#0B4EA2]'}`}
          >
            IAA
          </div>
          <div
            className={`font-display font-bold tracking-tight ${
              size === 'lg' ? 'text-2xl mt-1' : size === 'sm' ? 'text-xs' : 'text-lg mt-0.5'
            } ${variant === 'light' ? 'text-white/95' : 'text-slate-900'}`}
          >
            Time Table
          </div>
        </div>
      )}
    </div>
  );
}
