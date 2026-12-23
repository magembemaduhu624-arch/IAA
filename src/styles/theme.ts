import type { UserRole } from '../services/types';

export const ROLE_META: Record<
  UserRole,
  { label: string; buttonClass: string; textClass: string; softBgClass: string }
> = {
  student: {
    label: 'Student',
    buttonClass: 'bg-[#0B4EA2] hover:bg-[#083D82] text-white',
    textClass: 'text-[#0B4EA2]',
    softBgClass: 'bg-[#E8F1FC] text-[#0B4EA2]',
  },
  admin: {
    label: 'Administrator',
    buttonClass: 'bg-[#15803D] hover:bg-[#116530] text-white',
    textClass: 'text-[#15803D]',
    softBgClass: 'bg-emerald-50 text-emerald-800',
  },
  lecturer: {
    label: 'Lecturer',
    buttonClass: 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white',
    textClass: 'text-[#6D28D9]',
    softBgClass: 'bg-violet-50 text-violet-800',
  },
};
