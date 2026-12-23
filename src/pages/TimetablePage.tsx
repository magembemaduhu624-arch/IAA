import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { ClassDetailModal } from '../components/ClassDetailModal';
import { TimetableEntryModal } from '../components/TimetableEntryModal';
import { hydrateTimetable } from '../services/database';
import {
  DAYS_OF_WEEK,
  SHORT_DAY_LABEL,
  formatFriendlyDate,
  getDayOfWeekFromDate,
  getTodayDayOfWeek,
} from '../services/scheduler';
import type { DayOfWeek, HydratedTimetableEntry, TimetableEntryRecord } from '../services/types';

interface TimetablePageProps {
  onOpenReminderForCourse: (courseId: string) => void;
}

type ViewTab = 'today' | 'week' | 'month';

export function TimetablePage({ onOpenReminderForCourse }: TimetablePageProps) {
  const { db, currentUser } = useAuth();
  const [viewTab, setViewTab] = useState<ViewTab>('today');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | 'All'>(getTodayDayOfWeek());
  const [searchQuery, setSearchQuery] = useState('');
  const [programmeFilter, setProgrammeFilter] = useState<string>('all');
  const [selectedEntry, setSelectedEntry] = useState<HydratedTimetableEntry | null>(null);
  const [editingEntry, setEditingEntry] = useState<TimetableEntryRecord | null>(null);

  // Month calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDateStr, setSelectedDateStr] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  });

  const activeSemester = db.academic_semesters.find((s) => s.isActive);

  const scopedEntries = useMemo(() => {
    if (!currentUser) return [];
    let base = db.timetable.filter((t) => !activeSemester || t.semesterId === activeSemester.id);

    if (currentUser.user.role === 'student' && currentUser.student) {
      base = base.filter(
        (t) =>
          t.programmeId === currentUser.student!.programmeId &&
          t.academicYear === currentUser.student!.academicYear
      );
    } else if (currentUser.user.role === 'lecturer' && currentUser.lecturer) {
      base = base.filter((t) => t.lecturerId === currentUser.lecturer!.id);
    } else if (currentUser.user.role === 'admin' && programmeFilter !== 'all') {
      base = base.filter((t) => t.programmeId === programmeFilter);
    }

    return hydrateTimetable(db, base);
  }, [db, currentUser, activeSemester, programmeFilter]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedEntries.filter((entry) => {
      if (!q) return true;
      return (
        entry.course?.name.toLowerCase().includes(q) ||
        entry.course?.code.toLowerCase().includes(q) ||
        entry.lecturerUser?.fullName.toLowerCase().includes(q) ||
        entry.classroom?.name.toLowerCase().includes(q) ||
        entry.dayOfWeek.toLowerCase().includes(q)
      );
    });
  }, [scopedEntries, searchQuery]);

  const todayDay = getTodayDayOfWeek();
  const todayList = useMemo(
    () =>
      filteredEntries.filter((e) =>
        selectedDay === 'All' ? true : e.dayOfWeek === (viewTab === 'today' ? selectedDay : todayDay)
      ),
    [filteredEntries, selectedDay, viewTab, todayDay]
  );

  // Calendar matrix for current calendarMonth
  const monthDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay(); // 0 Sun..6 Sat
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { dateStr: string; dayNum: number; classCount: number }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ dateStr: '', dayNum: 0, classCount: 0 });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dow = getDayOfWeekFromDate(dateStr);
      const classCount = dow
        ? filteredEntries.filter((e) => e.dayOfWeek === dow && e.status !== 'Cancelled').length
        : 0;
      cells.push({ dateStr, dayNum: d, classCount });
    }
    return cells;
  }, [calendarMonth, filteredEntries]);

  const selectedCalendarDayOfWeek = getDayOfWeekFromDate(selectedDateStr);
  const selectedDateClasses = useMemo(() => {
    if (!selectedCalendarDayOfWeek) return [];
    return filteredEntries.filter((e) => e.dayOfWeek === selectedCalendarDayOfWeek);
  }, [filteredEntries, selectedCalendarDayOfWeek]);

  const renderSessionRow = (entry: HydratedTimetableEntry) => {
    const isCancelled = entry.status === 'Cancelled';
    return (
      <button
        key={entry.id}
        type="button"
        onClick={() => setSelectedEntry(entry)}
        className={`w-full bg-white rounded-2xl border p-3 sm:p-3.5 flex items-center gap-3.5 text-left transition-all hover:border-[#0B4EA2]/50 shadow-xs ${
          isCancelled ? 'border-red-200/80 opacity-75' : 'border-slate-200/80'
        }`}
      >
        <div
          className={`w-[78px] shrink-0 rounded-xl py-2.5 px-2 text-center font-mono text-xs font-bold tabular-nums leading-tight ${
            isCancelled
              ? 'bg-red-50 text-red-700'
              : entry.status === 'Rescheduled'
              ? 'bg-amber-50 text-amber-800'
              : 'bg-[#E8F1FC] text-[#0B4EA2]'
          }`}
        >
          <div>{entry.startTime}</div>
          <div className="text-[11px] font-medium opacity-80">– {entry.endTime}</div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className={`font-display font-bold text-sm sm:text-base truncate ${isCancelled ? 'line-through text-slate-500' : 'text-slate-900'}`}>
              {entry.course?.name}
            </div>
            {entry.status !== 'Scheduled' && (
              <span
                className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded ${
                  isCancelled ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {entry.status}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 mt-0.5">
            <span className="inline-flex items-center gap-1 font-medium text-[#0B4EA2]">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {entry.classroom?.name}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-slate-500">{entry.course?.code}</span>
            {currentUser?.user.role === 'admin' && (
              <>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-500">{entry.programme?.code} Y{entry.academicYear}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5 truncate">
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{entry.lecturerUser?.fullName}</span>
          </div>
        </div>

        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {/* Segmented Control Tabs matching screenshot: Today / This Week / This Month */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-1.5 grid grid-cols-3 gap-1 shadow-xs">
        {(
          [
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
          ] as const
        ).map((tab) => {
          const active = viewTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewTab(tab.id)}
              className={`min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0B4EA2] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Programme Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course, code, lecturer, or room..."
            className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {currentUser?.user.role === 'admin' && (
          <select
            value={programmeFilter}
            onChange={(e) => setProgrammeFilter(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
          >
            <option value="all">All Programmes</option>
            {db.programmes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* View 1: Today / Day-filtered List */}
      {viewTab === 'today' && (
        <div className="space-y-3">
          {/* Date header row matching screenshot */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Calendar className="w-4 h-4 text-[#0B4EA2]" />
              <span>{formatFriendlyDate()}</span>
            </div>
            <span className="text-xs text-slate-500">
              {selectedDay === 'All' ? 'All days' : selectedDay} · {todayList.length} classes
            </span>
          </div>

          {/* Horizontal Day Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {DAYS_OF_WEEK.map((day) => {
              const active = selectedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold shrink-0 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#E8F1FC] text-[#0B4EA2] border border-[#0B4EA2]/30'
                      : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                  }`}
                >
                  {SHORT_DAY_LABEL[day]}
                  {day === todayDay ? ' (Today)' : ''}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedDay('All')}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold shrink-0 transition-colors whitespace-nowrap ${
                selectedDay === 'All'
                  ? 'bg-[#E8F1FC] text-[#0B4EA2] border border-[#0B4EA2]/30'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
              }`}
            >
              All Days
            </button>
          </div>

          {todayList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
              <Calendar className="w-9 h-9 text-slate-300 mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-700">No classes found</div>
              <p className="text-xs text-slate-500 mt-1">
                Try switching to another day or clearing your search filter.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">{todayList.map(renderSessionRow)}</div>
          )}
        </div>
      )}

      {/* View 2: This Week */}
      {viewTab === 'week' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3.5">
          {DAYS_OF_WEEK.map((day) => {
            const list = filteredEntries.filter((e) => e.dayOfWeek === day);
            const isToday = day === todayDay;
            return (
              <div
                key={day}
                className={`rounded-2xl border overflow-hidden ${
                  isToday ? 'border-[#0B4EA2]/40 bg-[#F8FBFF]' : 'border-slate-200/80 bg-white'
                }`}
              >
                <div
                  className={`px-3.5 py-2.5 flex items-center justify-between ${
                    isToday ? 'bg-[#0B4EA2] text-white' : 'bg-slate-50 text-slate-900 border-b border-slate-100'
                  }`}
                >
                  <span className="font-display font-bold text-xs sm:text-sm">{day}</span>
                  <span className={`text-[11px] font-semibold tabular-nums ${isToday ? 'text-blue-100' : 'text-slate-500'}`}>
                    {list.length}
                  </span>
                </div>
                <div className="p-2.5 space-y-2">
                  {list.length === 0 ? (
                    <div className="py-5 text-center text-xs text-slate-400">Free day</div>
                  ) : (
                    list.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setSelectedEntry(entry)}
                        className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#0B4EA2]/50 transition-colors"
                      >
                        <div className="font-mono text-[11px] font-bold text-[#0B4EA2] tabular-nums">
                          {entry.startTime} – {entry.endTime}
                        </div>
                        <div className="font-semibold text-xs text-slate-900 mt-0.5 leading-snug">
                          {entry.course?.name}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 truncate">
                          {entry.classroom?.name} · {entry.sessionType}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {entry.lecturerUser?.fullName}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View 3: Monthly Calendar */}
      {viewTab === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                  )
                }
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-700"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="font-display font-bold text-base text-slate-900">
                {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                  )
                }
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-700"
                aria-label="Next month"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
                <div key={w}>{w}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthDays.map((cell, idx) =>
                cell.dayNum === 0 ? (
                  <div key={`empty-${idx}`} className="h-11" />
                ) : (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDateStr(cell.dateStr)}
                    className={`h-11 rounded-xl flex flex-col items-center justify-center transition-colors text-xs font-semibold tabular-nums ${
                      selectedDateStr === cell.dateStr
                        ? 'bg-[#0B4EA2] text-white'
                        : 'hover:bg-[#E8F1FC] text-slate-800'
                    }`}
                  >
                    <span>{cell.dayNum}</span>
                    {cell.classCount > 0 && (
                      <span
                        className={`text-[9px] leading-none mt-0.5 font-medium ${
                          selectedDateStr === cell.dateStr ? 'text-blue-100' : 'text-[#0B4EA2]'
                        }`}
                      >
                        {cell.classCount} cls
                      </span>
                    )}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <div className="px-1 text-sm font-bold text-slate-900">
              {new Date(`${selectedDateStr}T00:00:00`).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
            {selectedDateClasses.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                {selectedCalendarDayOfWeek
                  ? 'No classes scheduled on this day.'
                  : 'Weekend — no regular lectures scheduled.'}
              </div>
            ) : (
              selectedDateClasses.map(renderSessionRow)
            )}
          </div>
        </div>
      )}

      <ClassDetailModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
        onSetReminder={onOpenReminderForCourse}
        canEdit={currentUser?.user.role === 'admin'}
        onEdit={(entry) => setEditingEntry(entry)}
      />

      <TimetableEntryModal
        open={Boolean(editingEntry)}
        onClose={() => setEditingEntry(null)}
        editingEntry={editingEntry}
      />
    </div>
  );
}
