import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';

export function Toast() {
  const { toast, dismissToast } = useAuth();
  if (!toast) return null;

  const toneStyles =
    toast.tone === 'error'
      ? 'bg-red-700 text-white'
      : toast.tone === 'info'
      ? 'bg-slate-900 text-white'
      : 'bg-[#0B4EA2] text-white';

  const Icon =
    toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md pointer-events-none">
      <div
        role="status"
        className={`${toneStyles} pointer-events-auto rounded-xl px-4 py-3 shadow-lg flex items-center gap-3 text-sm font-medium`}
      >
        <Icon className="w-5 h-5 shrink-0" />
        <span className="flex-1 leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          className="p-1 rounded-lg hover:bg-white/15 transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
