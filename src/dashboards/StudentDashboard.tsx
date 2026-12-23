import { useMemo, useState } from 'react';
import {
  Bell,
  BellPlus,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Laptop,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { AvatarBadge } from '../assets/AvatarBadge';
import { StatCard } from '../components/StatCard';
import { ClassDetailModal } from '../components/ClassDetailModal';
import { getNotificationsForUser, hydrateTimetable } from '../services/database';
import {
  formatFriendlyDate,
  formatRelativeTime,
  formatTimeRange12h,
  getCurrentMinutesNow,
  getTodayDayOfWeek,
  timeToMinutes,
} from '../services/scheduler';
import type { AppScreen, HydratedTimetableEntry } from '../services/types';

interface StudentDashboardProps {
  onNavigate: (screen: AppScreen) => void;
  onOpenReminderForCourse: (courseId: string) => void;
}

export function StudentDashboard({ onNavigate, onOpenReminderForCourse }: StudentDashboardProps) {
  const { db, currentUser } = useAuth();
  const [selectedClass, setSelectedClass] = useState<HydratedTimetableEntry | null>(null);

  const todayDay = getTodayDayOfWeek();
  const nowMinutes = getCurrentMinutesNow();

  const studentTimetable = useMemo(() => {
    if (!currentUser?.student) return [];
    const activeSem = db.academic_semesters.find((s) => s.isActive);
    return hydrateTimetable(
      db,
      db.timetable.filter(
        (t) =>
          t.programmeId === currentUser.student!.programmeId &&
          t.academicYear === currentUser.student!.academicYear &&
          (!activeSem || t.semesterId === activeSem.id)
      )
    );
  }, [db, currentUser]);

  const todayClasses = useMemo(
    () => studentTimetable.filter((c) => c.dayOfWeek === todayDay && c.status !== 'Cancelled'),
    [studentTimetable, todayDay]
  );

  const completedCount = useMemo(() => {
    const passedToday = todayClasses.filter((c) => timeToMinutes(c.endTime) <= nowMinutes).length;
    // Count past-day classes if it's early morning so progress feels grounded
    return passedToday;
  }, [todayClasses, nowMinutes]);

  const nextClass = useMemo(() => {
    const upcomingToday = todayClasses.find((c) => timeToMinutes(c.endTime) > nowMinutes);
    return upcomingToday ?? todayClasses[0] ?? studentTimetable[0] ?? null;
  }, [todayClasses, studentTimetable, nowMinutes]);

  const myReminders = useMemo(() => {
    if (!currentUser) return [];
    return db.reminders
      .filter((r) => r.userId === currentUser.user.id && !r.completed)
      .slice(0, 3);
  }, [db.reminders, currentUser]);

  const recentNotifications = useMemo(() => {
    if (!currentUser) return [];
    return getNotificationsForUser(db, currentUser.user).slice(0, 3);
  }, [db, currentUser]);

  if (!currentUser) return null;

  return (
    <div className="space-y-5">
      {/* Welcome Row matching attached screenshot */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex items-center gap-4 shadow-xs">
        <AvatarBadge initials={currentUser.user.avatarInitials} role="student" size="lg" />
        <div className="min-w-0 flex-1">
          <div className="text-xs sm:text-sm text-slate-500 font-medium">Welcome,</div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 truncate leading-tight">
            {currentUser.user.fullName}
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-1">
            <span className="font-semibold text-[#0B4EA2]">Student</span>
            {currentUser.programme && (
              <>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-600">{currentUser.programme.code} Year {currentUser.student?.academicYear}</span>
              </>
            )}
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-slate-500 hidden sm:inline">{formatFriendlyDate()}</span>
          </div>
        </div>
      </div>

      {/* 2x2 Mobile / 4-col Desktop Stat Grid matching screenshot */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="My Classes"
          value={studentTimetable.length}
          icon={<Calendar className="w-5 h-5" />}
          iconBgClass="bg-[#E8F1FC] text-[#0B4EA2]"
          onClick={() => onNavigate('timetable')}
        />
        <StatCard
          label="Today"
          value={todayClasses.length}
          icon={<Clock className="w-5 h-5" />}
          iconBgClass="bg-sky-50 text-sky-700"
          onClick={() => onNavigate('timetable')}
        />
        <StatCard
          label="This Week"
          value={studentTimetable.filter((c) => c.status !== 'Cancelled').length}
          icon={<BookOpen className="w-5 h-5" />}
          iconBgClass="bg-indigo-50 text-indigo-700"
          onClick={() => onNavigate('timetable')}
        />
        <StatCard
          label="Completed"
          value={completedCount}
          icon={<CheckCircle2 className="w-5 h-5" />}
          iconBgClass="bg-emerald-50 text-emerald-700"
        />
      </div>

      {/* Quick Actions Blue Header Band matching screenshot */}
      <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="bg-[#0B4EA2] text-white px-4 py-2.5 flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm sm:text-base">Quick Actions</h3>
        </div>
        <div className="p-3.5 sm:p-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('timetable')}
            className="min-h-[68px] px-3 py-3 rounded-xl bg-[#F4F7FB] hover:bg-[#E8F1FC] border border-slate-200/80 flex flex-col items-center justify-center gap-1.5 text-[#0B4EA2] font-semibold text-xs sm:text-sm transition-colors"
          >
            <Calendar className="w-5 h-5" />
            <span>View Time Table</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            className="min-h-[68px] px-3 py-3 rounded-xl bg-[#F4F7FB] hover:bg-[#E8F1FC] border border-slate-200/80 flex flex-col items-center justify-center gap-1.5 text-[#0B4EA2] font-semibold text-xs sm:text-sm transition-colors"
          >
            <BellPlus className="w-5 h-5" />
            <span>Add Reminder</span>
          </button>
        </div>
      </section>

      {/* Next Class Blue Header Band matching screenshot */}
      <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => onNavigate('timetable')}
          className="w-full bg-[#0B4EA2] text-white px-4 py-2.5 flex items-center justify-between hover:bg-[#083D82] transition-colors"
        >
          <h3 className="font-display font-semibold text-sm sm:text-base">Next Class</h3>
          <ChevronRight className="w-4 h-4" />
        </button>

        {nextClass ? (
          <button
            type="button"
            onClick={() => setSelectedClass(nextClass)}
            className="w-full p-4 flex items-center gap-3.5 hover:bg-[#F8FBFF] transition-colors text-left"
          >
            <div className="w-11 h-11 rounded-xl bg-[#E8F1FC] text-[#0B4EA2] flex items-center justify-center shrink-0">
              <Laptop className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display font-bold text-base text-slate-900 truncate">
                {nextClass.course?.name}
              </div>
              <div className="text-xs text-slate-600 mt-0.5 tabular-nums">
                {nextClass.dayOfWeek} · {formatTimeRange12h(nextClass.startTime, nextClass.endTime)}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">
                {nextClass.lecturerUser?.fullName}
              </div>
            </div>
            <span className="shrink-0 px-3 py-1.5 rounded-lg bg-[#E8F1FC] text-[#0B4EA2] text-xs font-bold">
              {nextClass.classroom?.name}
            </span>
          </button>
        ) : (
          <div className="p-6 text-center text-sm text-slate-500">
            No classes scheduled yet for your programme.
          </div>
        )}
      </section>

      {/* Desktop 2-column secondary strip: Today's Schedule & Recent Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
              Today&apos;s Classes ({todayDay})
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="text-xs font-semibold text-[#0B4EA2] hover:underline"
            >
              See all
            </button>
          </div>
          {todayClasses.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No lectures scheduled for {todayDay}.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {todayClasses.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedClass(entry)}
                  className="w-full p-3.5 flex items-center gap-3 hover:bg-[#F8FBFF] transition-colors text-left"
                >
                  <div className="w-[74px] shrink-0 rounded-lg bg-[#E8F1FC] text-[#0B4EA2] py-2 px-1.5 text-center font-mono text-xs font-semibold tabular-nums leading-tight">
                    <div>{entry.startTime}</div>
                    <div className="text-[10px] text-[#0B4EA2]/70">– {entry.endTime}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-slate-900 truncate">
                      {entry.course?.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{entry.classroom?.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{entry.lecturerUser?.fullName}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
              Reminders &amp; Updates
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-xs font-semibold text-[#0B4EA2] hover:underline"
            >
              Notifications
            </button>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {myReminders.map((r) => (
              <div key={r.id} className="px-4 py-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 truncate">{r.courseName}</div>
                  <div className="text-xs text-slate-600 truncate">
                    {r.note || 'Class reminder'}
                  </div>
                </div>
                <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                  {r.date.slice(5)} · {r.time}
                </span>
              </div>
            ))}
            {recentNotifications.slice(0, 2).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onNavigate('notifications')}
                className="w-full px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors text-left"
              >
                <div className="w-8 h-8 rounded-full bg-[#E8F1FC] text-[#0B4EA2] flex items-center justify-center shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 truncate">{n.title}</div>
                  <div className="text-xs text-slate-600 line-clamp-1 mt-0.5">{n.message}</div>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {formatRelativeTime(n.createdAt)}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <ClassDetailModal
        entry={selectedClass}
        onClose={() => setSelectedClass(null)}
        onSetReminder={onOpenReminderForCourse}
      />
    </div>
  );
}
