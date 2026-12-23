import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { getISODateOffset } from '../services/scheduler';
import {
  getPushPermission,
  isPushSupported,
  requestPushPermission,
} from '../services/notificationService';

interface AddReminderPageProps {
  preselectedCourseId?: string;
}

export function AddReminderPage({ preselectedCourseId }: AddReminderPageProps) {
  const { db, currentUser, addReminder, toggleReminderCompleted, deleteReminder, showToast } =
    useAuth();

  const availableCourses = useMemo(() => {
    if (!currentUser) return db.courses;
    if (currentUser.student) {
      const own = db.courses.filter(
        (c) =>
          c.programmeId === currentUser.student!.programmeId &&
          c.academicYear === currentUser.student!.academicYear
      );
      return own.length > 0 ? own : db.courses;
    }
    if (currentUser.lecturer) {
      const own = db.courses.filter((c) => c.assignedLecturerId === currentUser.lecturer!.id);
      return own.length > 0 ? own : db.courses;
    }
    return db.courses;
  }, [db.courses, currentUser]);

  const [courseId, setCourseId] = useState(
    preselectedCourseId || availableCourses[0]?.id || ''
  );
  const [date, setDate] = useState(getISODateOffset(0));
  const [time, setTime] = useState('08:00');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [pushState, setPushState] = useState<NotificationPermission | 'unsupported'>(() =>
    getPushPermission()
  );

  useEffect(() => {
    if (preselectedCourseId) {
      setCourseId(preselectedCourseId);
    } else if (!courseId && availableCourses[0]?.id) {
      setCourseId(availableCourses[0].id);
    }
  }, [preselectedCourseId, availableCourses, courseId]);

  const myReminders = useMemo(() => {
    if (!currentUser) return [];
    return db.reminders.filter((r) => r.userId === currentUser.user.id);
  }, [db.reminders, currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = addReminder({ courseId, date, time, note });
    if (!res.ok) {
      setError(res.error ?? 'Could not save reminder.');
      return;
    }
    setNote('');
  };

  const handleEnablePush = async () => {
    const permission = await requestPushPermission();
    setPushState(permission);
    if (permission === 'granted') {
      showToast('Browser push reminders enabled', 'success');
    } else if (permission === 'denied') {
      showToast('Browser notifications blocked by your browser settings', 'info');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Add Reminder Form matching attached screenshot */}
      <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <h2 className="font-display font-bold text-lg text-slate-900 mb-1">
          Schedule a Class Reminder
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Receive a timely reminder before your lecture, lab, or deadline.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Select Subject
            </label>
            <div className="relative">
              <BookOpen className="w-4 h-4 text-[#0B4EA2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                required
                className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
              >
                {availableCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">Select Date</label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#0B4EA2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">Select Time</label>
            <div className="relative">
              <Clock className="w-4 h-4 text-[#0B4EA2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Add Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Bring laptop and notes."
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[50px] rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all"
          >
            <Plus className="w-5 h-5" />
            Save Reminder
          </button>
        </form>

        {isPushSupported() && pushState !== 'granted' && (
          <div className="mt-5 p-3.5 rounded-xl bg-[#E8F1FC] flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <BellRing className="w-4 h-4 text-[#0B4EA2] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 leading-snug">
                Enable browser alerts to receive push notifications when reminders are saved.
              </div>
            </div>
            <button
              type="button"
              onClick={handleEnablePush}
              className="min-h-[36px] px-3 rounded-lg bg-[#0B4EA2] text-white text-xs font-semibold shrink-0 hover:bg-[#083D82] transition-colors"
            >
              Enable
            </button>
          </div>
        )}
      </section>

      {/* Saved Reminders List */}
      <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-slate-900">
            Saved Reminders
          </h3>
          <span className="text-xs font-semibold text-[#0B4EA2] tabular-nums">
            {myReminders.length} total
          </span>
        </div>

        {myReminders.length === 0 ? (
          <div className="p-10 text-center">
            <BellRing className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <div className="text-sm font-semibold text-slate-700">No reminders yet</div>
            <p className="text-xs text-slate-500 mt-1">
              Use the form to add a reminder for your next class.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myReminders.map((r) => (
              <div key={r.id} className="p-4 flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleReminderCompleted(r.id)}
                  className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    r.completed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 hover:border-[#0B4EA2]'
                  }`}
                  aria-label={r.completed ? 'Mark reminder incomplete' : 'Mark reminder completed'}
                >
                  {r.completed && <Check className="w-3.5 h-3.5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-semibold text-sm ${
                      r.completed ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {r.courseName}
                  </div>
                  <div className="text-xs text-[#0B4EA2] font-medium tabular-nums mt-0.5">
                    {r.date} · {r.time}
                  </div>
                  {r.note && (
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{r.note}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => deleteReminder(r.id)}
                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  aria-label="Delete reminder"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
