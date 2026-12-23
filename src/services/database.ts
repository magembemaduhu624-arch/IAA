import { createId, getInitials, makeSeedHash } from './crypto';
import type {
  AcademicSemesterRecord,
  ClassroomRecord,
  CourseRecord,
  DayOfWeek,
  HydratedTimetableEntry,
  HydratedUser,
  IAADatabaseSchema,
  LecturerRecord,
  NotificationCategory,
  NotificationRecord,
  ProgrammeRecord,
  ReminderRecord,
  StudentRecord,
  TimetableEntryRecord,
  UserRecord,
  UserRole,
} from './types';
import { getISODateOffset, getTodayDayOfWeek, sortTimetableByTime } from './scheduler';

const STORAGE_KEY = 'IAA_TIMETABLE_DB';
const DB_VERSION = 1;

export const DEMO_ACCOUNTS: Record<UserRole, { email: string; password: string; label: string }> = {
  student: {
    email: 'magembe.maduhu@student.iaa.ac.tz',
    password: 'password123',
    label: 'Magembe Maduhu',
  },
  admin: {
    email: 'admin@iaa.ac.tz',
    password: 'password123',
    label: 'Dr. Grace Mollel',
  },
  lecturer: {
    email: 'j.mwamba@iaa.ac.tz',
    password: 'password123',
    label: 'Dr. Joseph Mwamba',
  },
};

function isoMinutesAgo(mins: number): string {
  return new Date(Date.now() - mins * 60000).toISOString();
}

export function createSeedDatabase(): IAADatabaseSchema {
  const todayDay: DayOfWeek = getTodayDayOfWeek();
  const otherDays = (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as DayOfWeek[]).filter(
    (d) => d !== todayDay
  );
  const d1 = otherDays[0];
  const d2 = otherDays[1];
  const d3 = otherDays[2];
  const d4 = otherDays[3];

  const academic_semesters: AcademicSemesterRecord[] = [
    {
      id: 'sem_2025_2026_1',
      name: 'Semester I',
      academicYear: '2025/2026',
      startDate: '2025-10-13',
      endDate: '2026-02-20',
      isActive: true,
    },
    {
      id: 'sem_2025_2026_2',
      name: 'Semester II',
      academicYear: '2025/2026',
      startDate: '2026-03-09',
      endDate: '2026-07-17',
      isActive: false,
    },
  ];

  const programmes: ProgrammeRecord[] = [
    {
      id: 'prog_bcs',
      code: 'BCS',
      name: 'Bachelor of Computer Science',
      department: 'Department of Computing & IT',
      durationYears: 3,
    },
    {
      id: 'prog_bit',
      code: 'BIT',
      name: 'Bachelor of Information Technology',
      department: 'Department of Computing & IT',
      durationYears: 3,
    },
    {
      id: 'prog_baf',
      code: 'BAF',
      name: 'Bachelor of Accountancy & Finance',
      department: 'Department of Accounting & Finance',
      durationYears: 3,
    },
    {
      id: 'prog_bbm',
      code: 'BBM',
      name: 'Bachelor of Business Management',
      department: 'Department of Business Studies',
      durationYears: 3,
    },
  ];

  const classrooms: ClassroomRecord[] = [
    {
      id: 'room_a101',
      name: 'Room A101',
      building: 'Academic Block A',
      capacity: 120,
      roomType: 'Lecture Hall',
      facilities: ['Projector', 'PA System', 'Air Conditioning', 'Smart Board'],
    },
    {
      id: 'room_b203',
      name: 'Room B203',
      building: 'ICT Complex B',
      capacity: 60,
      roomType: 'Computer Lab',
      facilities: ['60 Workstations', 'Projector', 'Fiber LAN', 'UPS Backup'],
    },
    {
      id: 'room_c301',
      name: 'Room C301',
      building: 'Engineering & Tech Wing C',
      capacity: 80,
      roomType: 'Computer Lab',
      facilities: ['Networking Racks', 'Projector', 'Whiteboard'],
    },
    {
      id: 'room_a204',
      name: 'Room A204',
      building: 'Academic Block A',
      capacity: 90,
      roomType: 'Lecture Hall',
      facilities: ['Projector', 'Whiteboard', 'Audio'],
    },
    {
      id: 'room_d102',
      name: 'Room D102',
      building: 'Njiro Main Hall D',
      capacity: 180,
      roomType: 'Lecture Hall',
      facilities: ['Stage', 'Dual Projectors', 'PA System'],
    },
    {
      id: 'room_s105',
      name: 'Room S105',
      building: 'Seminar Block S',
      capacity: 40,
      roomType: 'Seminar Room',
      facilities: ['TV Display', 'Round Tables', 'Whiteboard'],
    },
  ];

  const users: UserRecord[] = [
    {
      id: 'usr_student_1',
      email: DEMO_ACCOUNTS.student.email,
      fullName: 'Magembe Maduhu',
      role: 'student',
      passwordHash: makeSeedHash(DEMO_ACCOUNTS.student.password),
      salt: 'seed_stu1',
      phone: '+255 754 318 902',
      avatarInitials: 'MM',
      createdAt: isoMinutesAgo(60 * 24 * 60),
      updatedAt: isoMinutesAgo(60 * 24 * 2),
    },
    {
      id: 'usr_student_2',
      email: 'amina.hassan@student.iaa.ac.tz',
      fullName: 'Amina Hassan',
      role: 'student',
      passwordHash: makeSeedHash('password123'),
      salt: 'seed_stu2',
      phone: '+255 762 405 119',
      avatarInitials: 'AH',
      createdAt: isoMinutesAgo(60 * 24 * 55),
      updatedAt: isoMinutesAgo(60 * 24 * 5),
    },
    {
      id: 'usr_student_3',
      email: 'kelvin.mushi@student.iaa.ac.tz',
      fullName: 'Kelvin Mushi',
      role: 'student',
      passwordHash: makeSeedHash('password123'),
      salt: 'seed_stu3',
      phone: '+255 713 992 480',
      avatarInitials: 'KM',
      createdAt: isoMinutesAgo(60 * 24 * 45),
      updatedAt: isoMinutesAgo(60 * 24 * 4),
    },
    {
      id: 'usr_lecturer_1',
      email: DEMO_ACCOUNTS.lecturer.email,
      fullName: 'Dr. Joseph Mwamba',
      role: 'lecturer',
      passwordHash: makeSeedHash(DEMO_ACCOUNTS.lecturer.password),
      salt: 'seed_lec1',
      phone: '+255 755 800 124',
      avatarInitials: 'JM',
      createdAt: isoMinutesAgo(60 * 24 * 120),
      updatedAt: isoMinutesAgo(60 * 24 * 3),
    },
    {
      id: 'usr_lecturer_2',
      email: 'e.massawe@iaa.ac.tz',
      fullName: 'Eng. Esther Massawe',
      role: 'lecturer',
      passwordHash: makeSeedHash('password123'),
      salt: 'seed_lec2',
      phone: '+255 784 210 655',
      avatarInitials: 'EM',
      createdAt: isoMinutesAgo(60 * 24 * 115),
      updatedAt: isoMinutesAgo(60 * 24 * 4),
    },
    {
      id: 'usr_lecturer_3',
      email: 'p.kimaro@iaa.ac.tz',
      fullName: 'Prof. Peter Kimaro',
      role: 'lecturer',
      passwordHash: makeSeedHash('password123'),
      salt: 'seed_lec3',
      phone: '+255 754 622 390',
      avatarInitials: 'PK',
      createdAt: isoMinutesAgo(60 * 24 * 200),
      updatedAt: isoMinutesAgo(60 * 24 * 6),
    },
    {
      id: 'usr_lecturer_4',
      email: 's.mbise@iaa.ac.tz',
      fullName: 'Dr. Sarah Mbise',
      role: 'lecturer',
      passwordHash: makeSeedHash('password123'),
      salt: 'seed_lec4',
      phone: '+255 768 331 947',
      avatarInitials: 'SM',
      createdAt: isoMinutesAgo(60 * 24 * 140),
      updatedAt: isoMinutesAgo(60 * 24 * 7),
    },
    {
      id: 'usr_admin_1',
      email: DEMO_ACCOUNTS.admin.email,
      fullName: 'Dr. Grace Mollel',
      role: 'admin',
      passwordHash: makeSeedHash(DEMO_ACCOUNTS.admin.password),
      salt: 'seed_adm1',
      phone: '+255 754 111 001',
      avatarInitials: 'GM',
      createdAt: isoMinutesAgo(60 * 24 * 365),
      updatedAt: isoMinutesAgo(60 * 24 * 1),
    },
  ];

  const students: StudentRecord[] = [
    {
      id: 'stu_1',
      userId: 'usr_student_1',
      registrationNumber: 'BCS-01-0142-2024',
      programmeId: 'prog_bcs',
      academicYear: 2,
      cohort: 'Group A',
    },
    {
      id: 'stu_2',
      userId: 'usr_student_2',
      registrationNumber: 'BIT-01-0087-2024',
      programmeId: 'prog_bit',
      academicYear: 2,
      cohort: 'Group A',
    },
    {
      id: 'stu_3',
      userId: 'usr_student_3',
      registrationNumber: 'BAF-01-0211-2025',
      programmeId: 'prog_baf',
      academicYear: 1,
      cohort: 'Group B',
    },
  ];

  const lecturers: LecturerRecord[] = [
    {
      id: 'lec_1',
      userId: 'usr_lecturer_1',
      staffNumber: 'IAA-STF-041',
      department: 'Department of Computing & IT',
      title: 'Senior Lecturer',
      officeRoom: 'Block B, Office 210',
    },
    {
      id: 'lec_2',
      userId: 'usr_lecturer_2',
      staffNumber: 'IAA-STF-058',
      department: 'Department of Computing & IT',
      title: 'Lecturer',
      officeRoom: 'Block C, Office 104',
    },
    {
      id: 'lec_3',
      userId: 'usr_lecturer_3',
      staffNumber: 'IAA-STF-019',
      department: 'Department of Accounting & Finance',
      title: 'Associate Professor',
      officeRoom: 'Block A, Office 302',
    },
    {
      id: 'lec_4',
      userId: 'usr_lecturer_4',
      staffNumber: 'IAA-STF-074',
      department: 'Department of Business Studies',
      title: 'Lecturer',
      officeRoom: 'Block D, Office 118',
    },
  ];

  const courses: CourseRecord[] = [
    {
      id: 'crs_web',
      code: 'CSU 07312',
      name: 'Web Development',
      programmeId: 'prog_bcs',
      academicYear: 2,
      credits: 12,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_1',
      description: 'Modern full-stack web engineering using HTML5, CSS3, React, and RESTful APIs.',
    },
    {
      id: 'crs_db',
      code: 'CSU 07314',
      name: 'Database Systems',
      programmeId: 'prog_bcs',
      academicYear: 2,
      credits: 12,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_1',
      description: 'Relational modeling, normalization, SQL querying, indexing, and transactions.',
    },
    {
      id: 'crs_net',
      code: 'CSU 07318',
      name: 'Computer Networks',
      programmeId: 'prog_bcs',
      academicYear: 2,
      credits: 10,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_2',
      description: 'OSI & TCP/IP architectures, routing, switching, subnetting, and network security.',
    },
    {
      id: 'crs_se',
      code: 'CSU 07321',
      name: 'Software Engineering',
      programmeId: 'prog_bcs',
      academicYear: 2,
      credits: 12,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_2',
      description: 'SDLC, agile methodologies, requirements analysis, testing, and system design.',
    },
    {
      id: 'crs_dsa',
      code: 'CSU 07309',
      name: 'Data Structures & Algorithms',
      programmeId: 'prog_bcs',
      academicYear: 2,
      credits: 12,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_1',
      description: 'Trees, graphs, hash maps, sorting, dynamic programming, and complexity analysis.',
    },
    {
      id: 'crs_itpm',
      code: 'ITU 07305',
      name: 'IT Project Management',
      programmeId: 'prog_bit',
      academicYear: 2,
      credits: 10,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_4',
      description: 'Scope, schedule, cost, risk, and stakeholder management for IT initiatives.',
    },
    {
      id: 'crs_acc',
      code: 'AFU 07102',
      name: 'Financial Accounting I',
      programmeId: 'prog_baf',
      academicYear: 1,
      credits: 12,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_3',
      description: 'Double-entry bookkeeping, trial balance, and preparation of financial statements.',
    },
    {
      id: 'crs_mis',
      code: 'BMU 07304',
      name: 'Management Information Systems',
      programmeId: 'prog_bbm',
      academicYear: 2,
      credits: 10,
      semesterId: 'sem_2025_2026_1',
      assignedLecturerId: 'lec_4',
      description: 'Enterprise information systems, decision support, and digital transformation.',
    },
  ];

  // 8 BCS Year 2 sessions matching the attached Student Dashboard screenshot (8 classes total, 3 today)
  const timetable: TimetableEntryRecord[] = [
    {
      id: 'tt_1',
      courseId: 'crs_web',
      lecturerId: 'lec_1',
      classroomId: 'room_a101',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: todayDay,
      startTime: '08:00',
      endTime: '10:00',
      sessionType: 'Lecture',
      status: 'Scheduled',
      notes: 'Bring laptop with Node.js and VS Code installed.',
      updatedAt: isoMinutesAgo(60 * 3),
    },
    {
      id: 'tt_2',
      courseId: 'crs_db',
      lecturerId: 'lec_1',
      classroomId: 'room_b203',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: todayDay,
      startTime: '10:30',
      endTime: '12:30',
      sessionType: 'Lab',
      status: 'Scheduled',
      notes: 'Practical SQL normalization and joins exercise.',
      updatedAt: isoMinutesAgo(60 * 4),
    },
    {
      id: 'tt_3',
      courseId: 'crs_net',
      lecturerId: 'lec_2',
      classroomId: 'room_c301',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: todayDay,
      startTime: '14:00',
      endTime: '16:00',
      sessionType: 'Lab',
      status: 'Scheduled',
      notes: 'Subnetting and VLAN configuration lab.',
      updatedAt: isoMinutesAgo(60 * 5),
    },
    {
      id: 'tt_4',
      courseId: 'crs_se',
      lecturerId: 'lec_2',
      classroomId: 'room_a204',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: d1,
      startTime: '09:00',
      endTime: '11:00',
      sessionType: 'Lecture',
      status: 'Scheduled',
      updatedAt: isoMinutesAgo(60 * 12),
    },
    {
      id: 'tt_5',
      courseId: 'crs_dsa',
      lecturerId: 'lec_1',
      classroomId: 'room_a101',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: d1,
      startTime: '13:00',
      endTime: '15:00',
      sessionType: 'Lecture',
      status: 'Scheduled',
      updatedAt: isoMinutesAgo(60 * 14),
    },
    {
      id: 'tt_6',
      courseId: 'crs_web',
      lecturerId: 'lec_1',
      classroomId: 'room_b203',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: d2,
      startTime: '08:00',
      endTime: '10:00',
      sessionType: 'Lab',
      status: 'Rescheduled',
      notes: 'Moved from Room A101 to Computer Lab B203.',
      updatedAt: isoMinutesAgo(60 * 2),
    },
    {
      id: 'tt_7',
      courseId: 'crs_db',
      lecturerId: 'lec_1',
      classroomId: 'room_s105',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: d3,
      startTime: '11:00',
      endTime: '13:00',
      sessionType: 'Tutorial',
      status: 'Scheduled',
      updatedAt: isoMinutesAgo(60 * 16),
    },
    {
      id: 'tt_8',
      courseId: 'crs_se',
      lecturerId: 'lec_2',
      classroomId: 'room_c301',
      programmeId: 'prog_bcs',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: d4,
      startTime: '10:00',
      endTime: '12:00',
      sessionType: 'Tutorial',
      status: 'Scheduled',
      updatedAt: isoMinutesAgo(60 * 18),
    },
    // Other programmes
    {
      id: 'tt_9',
      courseId: 'crs_itpm',
      lecturerId: 'lec_4',
      classroomId: 'room_d102',
      programmeId: 'prog_bit',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: todayDay,
      startTime: '08:30',
      endTime: '10:30',
      sessionType: 'Lecture',
      status: 'Scheduled',
      updatedAt: isoMinutesAgo(60 * 20),
    },
    {
      id: 'tt_10',
      courseId: 'crs_acc',
      lecturerId: 'lec_3',
      classroomId: 'room_d102',
      programmeId: 'prog_baf',
      academicYear: 1,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: todayDay,
      startTime: '11:00',
      endTime: '13:00',
      sessionType: 'Lecture',
      status: 'Scheduled',
      updatedAt: isoMinutesAgo(60 * 22),
    },
    {
      id: 'tt_11',
      courseId: 'crs_mis',
      lecturerId: 'lec_4',
      classroomId: 'room_a204',
      programmeId: 'prog_bbm',
      academicYear: 2,
      semesterId: 'sem_2025_2026_1',
      dayOfWeek: d2,
      startTime: '14:00',
      endTime: '16:00',
      sessionType: 'Lecture',
      status: 'Scheduled',
      updatedAt: isoMinutesAgo(60 * 24),
    },
  ];

  const reminders: ReminderRecord[] = [
    {
      id: 'rem_1',
      userId: 'usr_student_1',
      courseId: 'crs_web',
      courseName: 'Web Development',
      date: getISODateOffset(0),
      time: '07:30',
      note: 'Bring laptop and notes.',
      completed: false,
      createdAt: isoMinutesAgo(30),
    },
    {
      id: 'rem_2',
      userId: 'usr_student_1',
      courseId: 'crs_db',
      courseName: 'Database Systems',
      date: getISODateOffset(1),
      time: '08:00',
      note: 'Submit ERD normalization worksheet before lab.',
      completed: false,
      createdAt: isoMinutesAgo(10),
    },
  ];

  const notifications: NotificationRecord[] = [
    {
      id: 'not_1',
      title: 'Upcoming Class',
      message: `Your class Web Development is scheduled on ${todayDay} at 08:00 AM in Room A101.`,
      category: 'upcoming',
      targetRoles: ['student', 'lecturer'],
      relatedCourseId: 'crs_web',
      readBy: [],
      createdAt: isoMinutesAgo(2),
    },
    {
      id: 'not_2',
      title: 'Reminder Confirmed',
      message: `Reminder set for Database Systems on ${getISODateOffset(1)} at 08:00 AM.`,
      category: 'reminder',
      targetRoles: ['student'],
      targetUserId: 'usr_student_1',
      relatedCourseId: 'crs_db',
      readBy: [],
      createdAt: isoMinutesAgo(10),
    },
    {
      id: 'not_3',
      title: 'Room Change Notice',
      message: `Web Development lab on ${d2} has been moved from Room A101 to Computer Lab B203.`,
      category: 'room_change',
      targetRoles: ['student', 'lecturer', 'admin'],
      relatedCourseId: 'crs_web',
      readBy: [],
      createdAt: isoMinutesAgo(60),
    },
    {
      id: 'not_4',
      title: 'Academic Announcement',
      message: 'New announcement from IAA: Semester I examination draft timetable released on notice boards.',
      category: 'announcement',
      targetRoles: ['student', 'lecturer', 'admin'],
      readBy: [],
      createdAt: isoMinutesAgo(120),
    },
  ];

  return {
    dbName: 'IAA_TIMETABLE_DB',
    version: DB_VERSION,
    users,
    students,
    lecturers,
    courses,
    classrooms,
    programmes,
    timetable,
    reminders,
    notifications,
    academic_semesters,
  };
}

export function loadDatabase(): IAADatabaseSchema {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as IAADatabaseSchema;
    if (!parsed || parsed.dbName !== 'IAA_TIMETABLE_DB' || !Array.isArray(parsed.users)) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    return parsed;
  } catch {
    return createSeedDatabase();
  }
}

export function saveDatabase(db: IAADatabaseSchema): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist IAA_TIMETABLE_DB:', err);
  }
}

export function resetDatabase(): IAADatabaseSchema {
  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

export function hydrateUser(db: IAADatabaseSchema, userId: string): HydratedUser | null {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;
  const student = db.students.find((s) => s.userId === user.id);
  const lecturer = db.lecturers.find((l) => l.userId === user.id);
  const programme = student ? db.programmes.find((p) => p.id === student.programmeId) : undefined;
  return { user, student, lecturer, programme };
}

export function hydrateTimetable(db: IAADatabaseSchema, entries?: TimetableEntryRecord[]): HydratedTimetableEntry[] {
  const list = entries ?? db.timetable;
  return sortTimetableByTime(
    list.map((entry) => {
      const course = db.courses.find((c) => c.id === entry.courseId);
      const lecturer = db.lecturers.find((l) => l.id === entry.lecturerId);
      const lecturerUser = lecturer ? db.users.find((u) => u.id === lecturer.userId) : undefined;
      const classroom = db.classrooms.find((r) => r.id === entry.classroomId);
      const programme = db.programmes.find((p) => p.id === entry.programmeId);
      const semester = db.academic_semesters.find((s) => s.id === entry.semesterId);
      return { ...entry, course, lecturer, lecturerUser, classroom, programme, semester };
    })
  );
}

export function getNotificationsForUser(db: IAADatabaseSchema, user: UserRecord): NotificationRecord[] {
  return [...db.notifications]
    .filter((n) => {
      if (n.targetUserId && n.targetUserId !== user.id) return false;
      return n.targetRoles.includes(user.role);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function buildNotification(params: {
  title: string;
  message: string;
  category: NotificationCategory;
  targetRoles: UserRole[];
  targetUserId?: string;
  relatedCourseId?: string;
}): NotificationRecord {
  return {
    id: createId('not'),
    title: params.title.trim(),
    message: params.message.trim(),
    category: params.category,
    targetRoles: params.targetRoles,
    targetUserId: params.targetUserId,
    relatedCourseId: params.relatedCourseId,
    readBy: [],
    createdAt: new Date().toISOString(),
  };
}

export function createUserRecord(params: {
  email: string;
  fullName: string;
  role: UserRole;
  passwordHash: string;
  salt: string;
  phone?: string;
}): UserRecord {
  const now = new Date().toISOString();
  return {
    id: createId('usr'),
    email: params.email.trim().toLowerCase(),
    fullName: params.fullName.trim(),
    role: params.role,
    passwordHash: params.passwordHash,
    salt: params.salt,
    phone: params.phone?.trim(),
    avatarInitials: getInitials(params.fullName),
    createdAt: now,
    updatedAt: now,
  };
}

export function exportTimetableCSV(db: IAADatabaseSchema): string {
  const rows = hydrateTimetable(db);
  const header = [
    'Day',
    'Start Time',
    'End Time',
    'Course Code',
    'Course Name',
    'Programme',
    'Year',
    'Session Type',
    'Lecturer',
    'Classroom',
    'Building',
    'Status',
  ];
  const escape = (v: string | number | undefined) =>
    `"${String(v ?? '').replace(/"/g, '""')}"`;

  const lines = rows.map((r) =>
    [
      r.dayOfWeek,
      r.startTime,
      r.endTime,
      r.course?.code,
      r.course?.name,
      r.programme?.code,
      `Year ${r.academicYear}`,
      r.sessionType,
      r.lecturerUser?.fullName,
      r.classroom?.name,
      r.classroom?.building,
      r.status,
    ]
      .map(escape)
      .join(',')
  );

  return [header.map(escape).join(','), ...lines].join('\n');
}
