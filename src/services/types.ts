export type UserRole = 'student' | 'lecturer' | 'admin';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export type TimetableStatus = 'Scheduled' | 'Rescheduled' | 'Cancelled';

export type NotificationCategory =
  | 'upcoming'
  | 'reminder'
  | 'update'
  | 'room_change'
  | 'cancellation'
  | 'announcement';

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  passwordHash: string;
  salt: string;
  phone?: string;
  avatarInitials: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProgrammeRecord {
  id: string;
  code: string;
  name: string;
  department: string;
  durationYears: number;
}

export interface AcademicSemesterRecord {
  id: string;
  name: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface StudentRecord {
  id: string;
  userId: string;
  registrationNumber: string;
  programmeId: string;
  academicYear: number;
  cohort: string;
}

export interface LecturerRecord {
  id: string;
  userId: string;
  staffNumber: string;
  department: string;
  title: string;
  officeRoom: string;
}

export interface ClassroomRecord {
  id: string;
  name: string;
  building: string;
  capacity: number;
  roomType: 'Lecture Hall' | 'Computer Lab' | 'Seminar Room';
  facilities: string[];
}

export interface CourseRecord {
  id: string;
  code: string;
  name: string;
  programmeId: string;
  academicYear: number;
  credits: number;
  semesterId: string;
  assignedLecturerId: string;
  description: string;
}

export interface TimetableEntryRecord {
  id: string;
  courseId: string;
  lecturerId: string;
  classroomId: string;
  programmeId: string;
  academicYear: number;
  semesterId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // "HH:MM" 24h
  endTime: string;   // "HH:MM" 24h
  sessionType: 'Lecture' | 'Lab' | 'Tutorial';
  status: TimetableStatus;
  notes?: string;
  updatedAt: string;
}

export interface ReminderRecord {
  id: string;
  userId: string;
  courseId: string;
  courseName: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  note: string;
  completed: boolean;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  targetRoles: UserRole[];
  targetUserId?: string;
  relatedCourseId?: string;
  readBy: string[];
  createdAt: string;
}

export interface IAADatabaseSchema {
  dbName: 'IAA_TIMETABLE_DB';
  version: number;
  users: UserRecord[];
  students: StudentRecord[];
  lecturers: LecturerRecord[];
  courses: CourseRecord[];
  classrooms: ClassroomRecord[];
  programmes: ProgrammeRecord[];
  timetable: TimetableEntryRecord[];
  reminders: ReminderRecord[];
  notifications: NotificationRecord[];
  academic_semesters: AcademicSemesterRecord[];
}

export interface AuthSession {
  userId: string;
  email: string;
  role: UserRole;
  signedInAt: string;
}

export interface HydratedUser {
  user: UserRecord;
  student?: StudentRecord;
  lecturer?: LecturerRecord;
  programme?: ProgrammeRecord;
}

export interface HydratedTimetableEntry extends TimetableEntryRecord {
  course?: CourseRecord;
  lecturer?: LecturerRecord;
  lecturerUser?: UserRecord;
  classroom?: ClassroomRecord;
  programme?: ProgrammeRecord;
  semester?: AcademicSemesterRecord;
}

export interface ConflictError {
  type: 'time' | 'room' | 'lecturer' | 'student_group';
  message: string;
  conflictingEntryId?: string;
}

export type AppScreen =
  | 'splash'
  | 'login'
  | 'home'
  | 'timetable'
  | 'reminders'
  | 'notifications'
  | 'profile'
  | 'admin';

export type AdminSection =
  | 'overview'
  | 'timetable'
  | 'courses'
  | 'lecturers'
  | 'students'
  | 'classrooms'
  | 'programmes'
  | 'reports'
  | 'publish';
