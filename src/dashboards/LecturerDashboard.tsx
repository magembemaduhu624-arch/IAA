import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Megaphone,
  Send,
  Users,
} from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { AvatarBadge } from '../assets/AvatarBadge';
import { StatCard } from '../components/StatCard';
import { ClassDetailModal } from '../components/ClassDetailModal';
import { Modal } from '../components/Modal';
import { hydrateTimetable } from '../services/database';
import {
  DAYS_OF_WEEK,
  formatFriendlyDate,
  getDurationMinutes,
  getTodayDayOfWeek,
} from '../services/scheduler';
import type { AppScreen, HydratedTimetableEntry } from '../services/types';

interface LecturerDashboardProps {
  onNavigate: (screen: AppScreen) => void;
}

export function LecturerDashboard({ onNavigate }: LecturerDashboardProps) {
  const { db, currentUser, publishAnnouncement } = useAuth();
  const [selectedClass, setSelectedClass] = useState<HydratedTimetableEntry | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');

  const todayDay = getTodayDayOfWeek();

  const mySessions = useMemo(() => {
    if (!currentUser?.lecturer) return [];
    const activeSem = db.academic_semesters.find((s) => s.isActive);
    return hydrateTimetable(
      db,
      db.timetable.filter(
        (t) =>
          t.lecturerId === currentUser.lecturer!.id &&
          (!activeSem || t.semesterId === activeSem.id)
      )
    );
  }, [db, currentUser]);

  const myCourses = useMemo(() => {
    if (!currentUser?.lecturer) return [];
    return db.courses.filter((c) => c.assignedLecturerId === currentUser.lecturer!.id);
  }, [db.courses, currentUser]);

  const todaySessions = mySessions.filter((s) => s.dayOfWeek === todayDay && s.status !== 'Cancelled');
  const totalHours = (
    mySessions
      .filter((s) => s.status !== 'Cancelled')
      .reduce((acc, s) => acc + getDurationMinutes(s.startTime, s.endTime), 0) / 60
  ).toFixed(1);

  const handleSendNotice = (e: React.FormEvent) => {
    e.preventDefault();
    const res = publishAnnouncement({
      title: noticeTitle,
      message: `${currentUser?.user.fullName}: ${noticeMessage}`,
      category: 'update',
      targetRoles: ['student', 'admin'],
    });
    if (res.ok) {
      setNoticeTitle('');
      setNoticeMessage('');
      setNoticeOpen(false);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-5">
      {/* Header card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4 min-w-0">
          <AvatarBadge initials={currentUser.user.avatarInitials} role="lecturer" size="lg" />
          <div className="min-w-0">
            <div className="text-xs sm:text-sm text-slate-500 font-medium">Lecturer Portal</div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 truncate">
              {currentUser.user.fullName}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600 mt-0.5">
              <span className="font-semibold text-violet-700">{currentUser.lecturer?.title}</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>{currentUser.lecturer?.department}</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline">{formatFriendlyDate()}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setNoticeOpen(true)}
          className="min-h-[44px] px-4 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
        >
          <Megaphone className="w-4 h-4" />
          Send Class Notice
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Assigned Courses"
          value={myCourses.length}
          icon={<BookOpen className="w-5 h-5" />}
          iconBgClass="bg-violet-50 text-violet-700"
        />
        <StatCard
          label="Today's Lectures"
          value={todaySessions.length}
          icon={<Clock className="w-5 h-5" />}
          iconBgClass="bg-[#E8F1FC] text-[#0B4EA2]"
          onClick={() => onNavigate('timetable')}
        />
        <StatCard
          label="Weekly Sessions"
          value={mySessions.length}
          icon={<Calendar className="w-5 h-5" />}
          iconBgClass="bg-sky-50 text-sky-700"
          onClick={() => onNavigate('timetable')}
        />
        <StatCard
          label="Weekly Hours"
          value={`${totalHours}h`}
          icon={<Users className="w-5 h-5" />}
          iconBgClass="bg-emerald-50 text-emerald-700"
        />
      </div>

      {/* Today's teaching & Weekly Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="bg-[#0B4EA2] text-white px-4 py-2.5 flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm sm:text-base">
              Today&apos;s Teaching Schedule ({todayDay})
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="text-xs font-medium text-blue-100 hover:text-white flex items-center gap-0.5"
            >
              Weekly view
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {todaySessions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No lectures assigned to you on {todayDay}.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {todaySessions.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedClass(entry)}
                  className="w-full p-4 flex items-center gap-3.5 hover:bg-[#F8FBFF] transition-colors text-left"
                >
                  <div className="w-[78px] shrink-0 rounded-xl bg-[#E8F1FC] text-[#0B4EA2] py-2 px-1.5 text-center font-mono text-xs font-semibold tabular-nums">
                    <div>{entry.startTime}</div>
                    <div className="text-[10px] opacity-75">– {entry.endTime}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm sm:text-base text-slate-900 truncate">
                      {entry.course?.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5">
                      <span>{entry.course?.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {entry.programme?.code} Year {entry.academicYear}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#0B4EA2] font-medium">
                        <MapPin className="w-3 h-3" />
                        {entry.classroom?.name}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
              Assigned Courses
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {myCourses.map((course) => {
              const prog = db.programmes.find((p) => p.id === course.programmeId);
              const sessions = mySessions.filter((s) => s.courseId === course.id);
              return (
                <div key={course.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 truncate">
                        {course.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {course.code} · {prog?.code} Year {course.academicYear} · {course.credits} credits
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-violet-50 text-violet-800 text-[11px] font-semibold shrink-0 tabular-nums">
                      {sessions.length} slots
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Compact Weekly Overview */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
        <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 mb-3">
          Weekly Teaching Overview
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {DAYS_OF_WEEK.map((day) => {
            const list = mySessions.filter((s) => s.dayOfWeek === day);
            return (
              <div key={day} className="rounded-xl bg-[#F4F7FB] p-3">
                <div className="text-xs font-bold text-[#0B4EA2] mb-2">{day}</div>
                {list.length === 0 ? (
                  <p className="text-xs text-slate-400">No classes</p>
                ) : (
                  <div className="space-y-2">
                    {list.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedClass(item)}
                        className="w-full text-left bg-white rounded-lg p-2.5 border border-slate-200/70 hover:border-[#0B4EA2]/50 transition-colors"
                      >
                        <div className="text-[11px] font-mono font-semibold text-[#0B4EA2] tabular-nums">
                          {item.startTime}–{item.endTime}
                        </div>
                        <div className="text-xs font-semibold text-slate-900 truncate mt-0.5">
                          {item.course?.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {item.classroom?.name} · {item.programme?.code} Y{item.academicYear}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <ClassDetailModal entry={selectedClass} onClose={() => setSelectedClass(null)} />

      <Modal
        open={noticeOpen}
        onClose={() => setNoticeOpen(false)}
        title="Send Class Notice"
        subtitle="Publish a quick update to students and administrators."
      >
        <form onSubmit={handleSendNotice} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Title</label>
            <input
              type="text"
              required
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              placeholder="e.g., Web Development Lab Preparation"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
            <textarea
              required
              rows={3}
              value={noticeMessage}
              onChange={(e) => setNoticeMessage(e.target.value)}
              placeholder="Share updated materials, venue notes, or session reminders..."
              className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-600"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNoticeOpen(false)}
              className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
