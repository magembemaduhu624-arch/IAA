import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Save } from 'lucide-react';
import { Modal } from './Modal';
import { useAuth } from '../authentication/AuthContext';
import { DAYS_OF_WEEK, validateTimetableEntry } from '../services/scheduler';
import type { DayOfWeek, TimetableEntryRecord, TimetableStatus } from '../services/types';

interface TimetableEntryModalProps {
  open: boolean;
  onClose: () => void;
  editingEntry: TimetableEntryRecord | null;
}

export function TimetableEntryModal({ open, onClose, editingEntry }: TimetableEntryModalProps) {
  const { db, saveTimetableEntry } = useAuth();
  const activeSemester =
    db.academic_semesters.find((s) => s.isActive) ?? db.academic_semesters[0];

  const [courseId, setCourseId] = useState('');
  const [lecturerId, setLecturerId] = useState('');
  const [classroomId, setClassroomId] = useState('');
  const [programmeId, setProgrammeId] = useState('');
  const [academicYear, setAcademicYear] = useState(2);
  const [semesterId, setSemesterId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('Monday');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:00');
  const [sessionType, setSessionType] = useState<'Lecture' | 'Lab' | 'Tutorial'>('Lecture');
  const [status, setStatus] = useState<TimetableStatus>('Scheduled');
  const [notes, setNotes] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return;
    setSubmitError('');
    if (editingEntry) {
      setCourseId(editingEntry.courseId);
      setLecturerId(editingEntry.lecturerId);
      setClassroomId(editingEntry.classroomId);
      setProgrammeId(editingEntry.programmeId);
      setAcademicYear(editingEntry.academicYear);
      setSemesterId(editingEntry.semesterId);
      setDayOfWeek(editingEntry.dayOfWeek);
      setStartTime(editingEntry.startTime);
      setEndTime(editingEntry.endTime);
      setSessionType(editingEntry.sessionType);
      setStatus(editingEntry.status);
      setNotes(editingEntry.notes ?? '');
    } else {
      const firstCourse = db.courses[0];
      setCourseId(firstCourse?.id ?? '');
      setLecturerId(firstCourse?.assignedLecturerId ?? db.lecturers[0]?.id ?? '');
      setClassroomId(db.classrooms[0]?.id ?? '');
      setProgrammeId(firstCourse?.programmeId ?? db.programmes[0]?.id ?? '');
      setAcademicYear(firstCourse?.academicYear ?? 2);
      setSemesterId(activeSemester?.id ?? '');
      setDayOfWeek('Monday');
      setStartTime('08:00');
      setEndTime('10:00');
      setSessionType('Lecture');
      setStatus('Scheduled');
      setNotes('');
    }
  }, [open, editingEntry, db.courses, db.lecturers, db.classrooms, db.programmes, activeSemester?.id]);

  const handleCourseChange = (nextCourseId: string) => {
    setCourseId(nextCourseId);
    const c = db.courses.find((item) => item.id === nextCourseId);
    if (c) {
      setLecturerId(c.assignedLecturerId);
      setProgrammeId(c.programmeId);
      setAcademicYear(c.academicYear);
    }
  };

  const liveConflicts = useMemo(() => {
    if (!courseId || !lecturerId || !classroomId || !programmeId || !semesterId) return [];
    return validateTimetableEntry(
      {
        courseId,
        lecturerId,
        classroomId,
        programmeId,
        academicYear,
        semesterId,
        dayOfWeek,
        startTime,
        endTime,
        sessionType,
        status,
        notes,
      },
      db,
      editingEntry?.id
    );
  }, [
    academicYear,
    classroomId,
    courseId,
    dayOfWeek,
    db,
    editingEntry?.id,
    endTime,
    lecturerId,
    notes,
    programmeId,
    semesterId,
    sessionType,
    startTime,
    status,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = saveTimetableEntry(
      {
        courseId,
        lecturerId,
        classroomId,
        programmeId,
        academicYear: Number(academicYear),
        semesterId,
        dayOfWeek,
        startTime,
        endTime,
        sessionType,
        status,
        notes: notes.trim() || undefined,
      },
      editingEntry?.id
    );
    if (!result.ok) {
      setSubmitError(result.error ?? 'Could not save timetable entry.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingEntry ? 'Edit Timetable Entry' : 'Add Timetable Entry'}
      subtitle="Automatic checks prevent room, lecturer, and student group overlaps."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Live Conflict Feedback */}
        {liveConflicts.length > 0 ? (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-red-800">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Scheduling Conflict Detected ({liveConflicts.length})
            </div>
            {liveConflicts.map((c, idx) => (
              <p key={idx} className="text-xs text-red-700 leading-relaxed pl-6">
                {c.message}
              </p>
            ))}
          </div>
        ) : (
          courseId &&
          startTime &&
          endTime && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center gap-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              No room, lecturer, or student group conflicts detected for this slot.
            </div>
          )
        )}

        {submitError && liveConflicts.length === 0 && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800">
            {submitError}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Course</label>
          <select
            value={courseId}
            onChange={(e) => handleCourseChange(e.target.value)}
            required
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
          >
            {db.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Programme</label>
            <select
              value={programmeId}
              onChange={(e) => setProgrammeId(e.target.value)}
              required
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              {db.programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Academic Year</label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              <option value={1}>Year 1</option>
              <option value={2}>Year 2</option>
              <option value={3}>Year 3</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Lecturer</label>
            <select
              value={lecturerId}
              onChange={(e) => setLecturerId(e.target.value)}
              required
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              {db.lecturers.map((l) => {
                const usr = db.users.find((u) => u.id === l.userId);
                return (
                  <option key={l.id} value={l.id}>
                    {usr?.fullName ?? l.staffNumber}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Classroom</label>
            <select
              value={classroomId}
              onChange={(e) => setClassroomId(e.target.value)}
              required
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              {db.classrooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.building} · {r.capacity} seats)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Day</label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Session Type</label>
            <select
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value as 'Lecture' | 'Lab' | 'Tutorial')}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              <option value="Lecture">Lecture</option>
              <option value="Lab">Lab</option>
              <option value="Tutorial">Tutorial</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TimetableStatus)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Rescheduled">Rescheduled</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Semester</label>
            <select
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
            >
              {db.academic_semesters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.academicYear})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Notes (Optional)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Bring laptop or lab manual"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={liveConflicts.length > 0}
            className="min-h-[44px] px-5 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            {editingEntry ? 'Save Changes' : 'Create Entry'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
