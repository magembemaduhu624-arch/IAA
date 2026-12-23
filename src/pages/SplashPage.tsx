import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { IaaLogo } from '../assets/IaaLogo';
import { CampusScene } from '../assets/CampusScene';

interface SplashPageProps {
  onFinish: () => void;
}

export function SplashPage({ onFinish }: SplashPageProps) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1750);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      className="min-h-screen w-full flex flex-col justify-between relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #07336E 0%, #0B4EA2 48%, #1565C0 100%)',
      }}
    >
      {/* Top logo & welcome section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-6 z-10 text-center">
        <IaaLogo variant="light" size="lg" />
        <p className="mt-4 text-sm sm:text-base font-medium tracking-wide text-blue-100">
          Plan <span className="mx-1.5 opacity-70">•</span> Organize{' '}
          <span className="mx-1.5 opacity-70">•</span> Succeed
        </p>
        <p className="mt-2 text-xs text-blue-200/85 max-w-xs leading-relaxed">
          Institute of Accountancy Arusha — Academic Timetable Scheduling System
        </p>
      </div>

      {/* Campus illustration & loading state matching the attached screenshot */}
      <div className="relative w-full">
        <CampusScene className="w-full h-56 sm:h-72 lg:h-80" />
        <div className="absolute inset-x-0 bottom-0 pb-8 pt-10 flex flex-col items-center justify-end bg-gradient-to-t from-[#052452] via-[#052452]/70 to-transparent">
          <Loader2 className="w-7 h-7 text-white animate-spin" />
          <span className="mt-2 text-xs font-medium text-blue-100 tracking-wide">Loading...</span>
          <button
            type="button"
            onClick={onFinish}
            className="mt-3 text-[11px] font-medium text-blue-200 hover:text-white underline underline-offset-4 transition-colors"
          >
            Continue now
          </button>
        </div>
      </div>
    </div>
  );
}
