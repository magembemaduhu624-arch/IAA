import type {
  ConflictError,
  DayOfWeek,
  IAADatabaseSchema,
  TimetableEntryRecord,
} from './types';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
];

export const SHORT_DAY_LABEL: Record<DayOfWeek, string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
};

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

export function timesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  const as = timeToMinutes(aStart);
  const ae = timeToMinutes(aEnd);
  const bs = timeToMinutes(bStart);
  const be = timeToMinutes(bEnd);
  if (as < 0 || ae < 0 || bs < 0 || be < 0) return false;
  return as < be && bs < ae;
}

export function formatTime12h(time24: string): string {
  const [hRaw, mRaw] = time24.split(':');
  const h = parseInt(hRaw, 10);
  const m = parseInt(mRaw, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatTimeRange(startTime: string, endTime: string): string {
  return `${startTime} – ${endTime}`;
}

export function formatTimeRange12h(startTime: string, endTime: string): string {
  return `${formatTime12h(startTime)} – ${formatTime12h(endTime)}`;
}

export function getDurationMinutes(startTime: string, endTime: string): number {
  return Math.max(0, timeToMinutes(endTime) - timeToMinutes(startTime));
}

export function getTodayDayOfWeek(referenceDate = new Date()): DayOfWeek {
  const jsDay = referenceDate.getDay(); // 0 Sun .. 6 Sat
  if (jsDay >= 1 && jsDay <= 5) return DAYS_OF_WEEK[jsDay - 1];
  return 'Monday';
}

export function getDayOfWeekFromDate(dateStr: string): DayOfWeek | null {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const jsDay = d.getDay();
  if (jsDay === 0 || jsDay === 6) return null;
  return DAYS_OF_WEEK[jsDay - 1];
}

export function formatFriendlyDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getISODateOffset(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentMinutesNow(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

/**
 * Validates a proposed timetable entry against business rules:
 * 1. Valid start & end time (end > start, within 07:00–21:00)
 * 2. No room conflict (same classroom, same day, overlapping time)
 * 3. No lecturer conflict (same lecturer, same day, overlapping time)
 * 4. No student group conflict (same programme + year, same day, overlapping time)
 */
export function validateTimetableEntry(
  candidate: Omit<TimetableEntryRecord, 'id' | 'updatedAt'>,
  db: IAADatabaseSchema,
  excludeEntryId?: string
): ConflictError[] {
  const errors: ConflictError[] = [];
  const start = timeToMinutes(candidate.startTime);
  const end = timeToMinutes(candidate.endTime);

  if (start < 0 || end < 0) {
    errors.push({
      type: 'time',
      message: 'Please provide valid start and end times.',
    });
    return errors;
  }

  if (end <= start) {
    errors.push({
      type: 'time',
      message: `End time (${candidate.endTime}) must be after start time (${candidate.startTime}).`,
    });
    return errors;
  }

  if (start < 7 * 60 || end > 21 * 60) {
    errors.push({
      type: 'time',
      message: 'Classes must be scheduled within academic hours (07:00 to 21:00).',
    });
  }

  if (candidate.status === 'Cancelled') {
    return errors;
  }

  const courseName = (courseId: string) =>
    db.courses.find((c) => c.id === courseId)?.name ?? 'another class';
  const roomName = (roomId: string) =>
    db.classrooms.find((r) => r.id === roomId)?.name ?? 'this room';
  const lecturerName = (lecId: string) => {
    const lec = db.lecturers.find((l) => l.id === lecId);
    const usr = lec ? db.users.find((u) => u.id === lec.userId) : undefined;
    return usr?.fullName ?? 'this lecturer';
  };
  const progCode = (progId: string) =>
    db.programmes.find((p) => p.id === progId)?.code ?? 'this programme';

  for (const existing of db.timetable) {
    if (excludeEntryId && existing.id === excludeEntryId) continue;
    if (existing.status === 'Cancelled') continue;
    if (existing.semesterId !== candidate.semesterId) continue;
    if (existing.dayOfWeek !== candidate.dayOfWeek) continue;
    if (!timesOverlap(candidate.startTime, candidate.endTime, existing.startTime, existing.endTime)) {
      continue;
    }

    if (existing.classroomId === candidate.classroomId) {
      errors.push({
        type: 'room',
        conflictingEntryId: existing.id,
        message: `Room conflict: ${roomName(candidate.classroomId)} is already booked for ${courseName(existing.courseId)} (${existing.startTime}–${existing.endTime}) on ${candidate.dayOfWeek}.`,
      });
    }

    if (existing.lecturerId === candidate.lecturerId) {
      errors.push({
        type: 'lecturer',
        conflictingEntryId: existing.id,
        message: `Lecturer conflict: ${lecturerName(candidate.lecturerId)} is already teaching ${courseName(existing.courseId)} (${existing.startTime}–${existing.endTime}) on ${candidate.dayOfWeek}.`,
      });
    }

    if (
      existing.programmeId === candidate.programmeId &&
      existing.academicYear === candidate.academicYear
    ) {
      errors.push({
        type: 'student_group',
        conflictingEntryId: existing.id,
        message: `Student group conflict: ${progCode(candidate.programmeId)} Year ${candidate.academicYear} already has ${courseName(existing.courseId)} (${existing.startTime}–${existing.endTime}) on ${candidate.dayOfWeek}.`,
      });
    }
  }

  return errors;
}

export function sortTimetableByTime<T extends { startTime: string; dayOfWeek: DayOfWeek }>(
  entries: T[]
): T[] {
  return [...entries].sort((a, b) => {
    const dayDiff = DAYS_OF_WEEK.indexOf(a.dayOfWeek) - DAYS_OF_WEEK.indexOf(b.dayOfWeek);
    if (dayDiff !== 0) return dayDiff;
    return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
  });
}
