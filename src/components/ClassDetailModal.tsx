import { BellPlus, BookOpen, Calendar, Clock, Edit3, MapPin, User } from 'lucide-react';
import { Modal } from './Modal';
import type { HydratedTimetableEntry } from '../services/types';
import { formatTimeRange12h } from '../services/scheduler';

interface ClassDetailModalProps {
  entry: HydratedTimetableEntry | null;
  onClose: () => void;
  onSetReminder?: (courseId: string) => void;
  canEdit?: boolean;
  onEdit?: (entry: HydratedTimetableEntry) => void;
}

export function ClassDetailModal({
  entry,
  onClose,
  onSetReminder,
  canEdit,
  onEdit,
}: ClassDetailModalProps) {
  if (!entry) return null;

  const statusTone =
    entry.status === 'Cancelled'
      ? 'text-red-700 bg-red-50'
      : entry.status === 'Rescheduled'
      ? 'text-amber-800 bg-amber-50'
      : 'text-emerald-800 bg-emerald-50';

  return (
    <Modal
      open={Boolean(entry)}
      onClose={onClose}
      title={entry.course?.name ?? 'Class Details'}
      subtitle={`${entry.course?.code ?? ''} · ${entry.sessionType} · ${entry.programme?.code ?? ''} Year ${entry.academicYear}`}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="text-sm text-slate-600 font-medium">
            {entry.semester?.name} ({entry.semester?.academicYear})
          </div>
          <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${statusTone}`}>
            {entry.status}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
            <Calendar className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Day</div>
              <div className="text-sm font-semibold text-slate-900">{entry.dayOfWeek}</div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
            <Clock className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Time</div>
              <div className="text-sm font-semibold text-slate-900 tabular-nums">
                {formatTimeRange12h(entry.startTime, entry.endTime)}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
            <MapPin className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-500">Lecture Room</div>
              <div className="text-sm font-semibold text-slate-900">{entry.classroom?.name}</div>
              <div className="text-xs text-slate-500">
                {entry.classroom?.building} · Cap. {entry.classroom?.capacity}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
            <User className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Lecturer</div>
              <div className="text-sm font-semibold text-slate-900 truncate">
                {entry.lecturerUser?.fullName ?? 'Unassigned'}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {entry.lecturer?.officeRoom ?? ''}
              </div>
            </div>
          </div>
        </div>

        {entry.course?.description && (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F4F7FB]">
            <BookOpen className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-0.5">Course Overview</div>
              <p className="text-sm text-slate-600 leading-relaxed">{entry.course.description}</p>
            </div>
          </div>
        )}

        {entry.classroom && entry.classroom.facilities.length > 0 && (
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-700">Room facilities: </span>
            {entry.classroom.facilities.join(' · ')}
          </div>
        )}

        {entry.notes && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/70 text-sm text-amber-900">
            <span className="font-semibold">Note: </span>
            {entry.notes}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          {onSetReminder && entry.course && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSetReminder(entry.course!.id);
              }}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <BellPlus className="w-4 h-4" />
              Set Reminder
            </button>
          )}
          {canEdit && onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(entry);
              }}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#0B4EA2] text-[#0B4EA2] hover:bg-[#E8F1FC] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              Edit Entry
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
