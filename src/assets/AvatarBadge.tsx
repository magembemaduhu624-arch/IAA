import type { UserRole } from '../services/types';

interface AvatarBadgeProps {
  initials: string;
  role: UserRole;
  size?: 'sm' | 'md' | 'lg';
}

export function AvatarBadge({ initials, role, size = 'md' }: AvatarBadgeProps) {
  const dim = size === 'lg' ? 'w-16 h-16 text-xl' : size === 'sm' ? 'w-9 h-9 text-xs' : 'w-14 h-14 text-lg';
  const palette =
    role === 'admin'
      ? 'bg-emerald-700 text-white'
      : role === 'lecturer'
      ? 'bg-violet-700 text-white'
      : 'bg-[#0B4EA2] text-white';

  return (
    <div
      className={`${dim} ${palette} rounded-full flex items-center justify-center font-display font-bold tracking-tight shrink-0 ring-2 ring-white shadow-sm`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
