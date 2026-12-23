import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildNotification,
  createUserRecord,
  DEMO_ACCOUNTS,
  getNotificationsForUser,
  hydrateUser,
  loadDatabase,
  resetDatabase,
  saveDatabase,
} from '../services/database';
import { createId, generateSalt, getInitials, hashPassword, verifyPassword } from '../services/crypto';
import { sendBrowserNotification } from '../services/notificationService';
import { validateTimetableEntry } from '../services/scheduler';
import type {
  AcademicSemesterRecord,
  AuthSession,
  ClassroomRecord,
  ConflictError,
  CourseRecord,
  HydratedUser,
  IAADatabaseSchema,
  NotificationCategory,
  ProgrammeRecord,
  ReminderRecord,
  TimetableEntryRecord,
  UserRole,
} from '../services/types';

const SESSION_KEY = 'IAA_TIMETABLE_SESSION';

interface RegisterStudentInput {
  fullName: string;
  email: string;
  password: string;
  registrationNumber: string;
  programmeId: string;
  academicYear: number;
  phone?: string;
}

interface ActionResult {
  ok: boolean;
  error?: string;
  conflicts?: ConflictError[];
}

interface AuthContextValue {
  db: IAADatabaseSchema;
  session: AuthSession | null;
  currentUser: HydratedUser | null;
  unreadCount: number;
  toast: { id: number; message: string; tone: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  dismissToast: () => void;

  // Auth actions
  login: (email: string, password: string) => Promise<ActionResult>;
  quickLoginRole: (role: UserRole) => Promise<ActionResult>;
  registerStudent: (input: RegisterStudentInput) => Promise<ActionResult>;
  resetPasswordRequest: (email: string, newPassword: string) => Promise<ActionResult>;
  logout: () => void;
  updateProfile: (updates: {
    fullName: string;
    phone?: string;
    programmeId?: string;
    academicYear?: number;
    newPassword?: string;
  }) => Promise<ActionResult>;

  // Reminders & Notifications
  addReminder: (input: {
    courseId: string;
    date: string;
    time: string;
    note: string;
  }) => ActionResult;
  toggleReminderCompleted: (reminderId: string) => void;
  deleteReminder: (reminderId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  publishAnnouncement: (input: {
    title: string;
    message: string;
    category: NotificationCategory;
    targetRoles: UserRole[];
  }) => ActionResult;

  // Admin: Timetable CRUD
  saveTimetableEntry: (
    payload: Omit<TimetableEntryRecord, 'id' | 'updatedAt'>,
    editingId?: string
  ) => ActionResult;
  deleteTimetableEntry: (entryId: string) => ActionResult;

  // Admin: Academic Entities CRUD
  saveCourse: (course: Omit<CourseRecord, 'id'>, editingId?: string) => ActionResult;
  deleteCourse: (courseId: string) => ActionResult;
  saveClassroom: (room: Omit<ClassroomRecord, 'id'>, editingId?: string) => ActionResult;
  deleteClassroom: (roomId: string) => ActionResult;
  saveProgramme: (prog: Omit<ProgrammeRecord, 'id'>, editingId?: string) => ActionResult;
  deleteProgramme: (progId: string) => ActionResult;
  saveSemester: (sem: Omit<AcademicSemesterRecord, 'id'>, editingId?: string) => ActionResult;
  setActiveSemester: (semId: string) => ActionResult;
  addLecturerAccount: (input: {
    fullName: string;
    email: string;
    password: string;
    staffNumber: string;
    department: string;
    title: string;
    officeRoom: string;
    phone?: string;
  }) => Promise<ActionResult>;
  removeLecturer: (lecturerId: string) => ActionResult;
  addStudentAccount: (input: RegisterStudentInput) => Promise<ActionResult>;
  removeStudent: (studentId: string) => ActionResult;
  resetAllData: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadStoredSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<IAADatabaseSchema>(() => loadDatabase());
  const [session, setSession] = useState<AuthSession | null>(() => {
    const s = loadStoredSession();
    if (!s) return null;
    const initialDb = loadDatabase();
    return initialDb.users.some((u) => u.id === s.userId) ? s : null;
  });
  const [toast, setToast] = useState<{ id: number; message: string; tone: 'success' | 'error' | 'info' } | null>(null);

  const commitDb = useCallback((updater: (prev: IAADatabaseSchema) => IAADatabaseSchema) => {
    setDb((prev) => {
      const next = updater(prev);
      saveDatabase(next);
      return next;
    });
  }, []);

  const showToast = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const persistSession = useCallback((next: AuthSession | null) => {
    setSession(next);
    try {
      if (next) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentUser = useMemo(
    () => (session ? hydrateUser(db, session.userId) : null),
    [db, session]
  );

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return getNotificationsForUser(db, currentUser.user).filter(
      (n) => !n.readBy.includes(currentUser.user.id)
    ).length;
  }, [db, currentUser]);

  const login = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: 'Please enter both your email address and password.' };
      }
      const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!user) {
        return { ok: false, error: 'No account found for that email address.' };
      }
      const valid = await verifyPassword(password, user.salt, user.passwordHash);
      if (!valid) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      persistSession({
        userId: user.id,
        email: user.email,
        role: user.role,
        signedInAt: new Date().toISOString(),
      });
      showToast(`Welcome back, ${user.fullName}`, 'success');
      return { ok: true };
    },
    [db.users, persistSession, showToast]
  );

  const quickLoginRole = useCallback(
    async (role: UserRole): Promise<ActionResult> => {
      const demo = DEMO_ACCOUNTS[role];
      return login(demo.email, demo.password);
    },
    [login]
  );

  const registerStudent = useCallback(
    async (input: RegisterStudentInput): Promise<ActionResult> => {
      const email = input.email.trim().toLowerCase();
      if (!input.fullName.trim() || !email || !input.registrationNumber.trim()) {
        return { ok: false, error: 'Full name, email, and registration number are required.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      if (
        db.students.some(
          (s) => s.registrationNumber.toLowerCase() === input.registrationNumber.trim().toLowerCase()
        )
      ) {
        return { ok: false, error: 'That registration number is already registered.' };
      }

      const salt = generateSalt('stu');
      const passwordHash = await hashPassword(input.password, salt);
      const newUser = createUserRecord({
        email,
        fullName: input.fullName,
        role: 'student',
        passwordHash,
        salt,
        phone: input.phone,
      });
      const newStudent = {
        id: createId('stu'),
        userId: newUser.id,
        registrationNumber: input.registrationNumber.trim().toUpperCase(),
        programmeId: input.programmeId || db.programmes[0]?.id || '',
        academicYear: Number(input.academicYear) || 1,
        cohort: 'Group A',
      };
      const welcomeNote = buildNotification({
        title: 'Welcome to IAA Time Table',
        message: `Hello ${newUser.fullName}, your student timetable account (${newStudent.registrationNumber}) is ready.`,
        category: 'announcement',
        targetRoles: ['student'],
        targetUserId: newUser.id,
      });

      commitDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        students: [...prev.students, newStudent],
        notifications: [welcomeNote, ...prev.notifications],
      }));

      persistSession({
        userId: newUser.id,
        email: newUser.email,
        role: 'student',
        signedInAt: new Date().toISOString(),
      });
      showToast('Account created successfully', 'success');
      return { ok: true };
    },
    [commitDb, db.programmes, db.students, db.users, persistSession, showToast]
  );

  const resetPasswordRequest = useCallback(
    async (email: string, newPassword: string): Promise<ActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!user) {
        return { ok: false, error: 'No account matches that email address.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters long.' };
      }
      const salt = generateSalt('rst');
      const passwordHash = await hashPassword(newPassword, salt);
      commitDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === user.id ? { ...u, salt, passwordHash, updatedAt: new Date().toISOString() } : u
        ),
      }));
      showToast('Password updated. You can now sign in.', 'success');
      return { ok: true };
    },
    [commitDb, db.users, showToast]
  );

  const logout = useCallback(() => {
    persistSession(null);
    showToast('Signed out successfully', 'info');
  }, [persistSession, showToast]);

  const updateProfile: AuthContextValue['updateProfile'] = useCallback(
    async (updates) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      if (!updates.fullName.trim()) {
        return { ok: false, error: 'Full name cannot be empty.' };
      }
      let nextSalt = currentUser.user.salt;
      let nextHash = currentUser.user.passwordHash;
      if (updates.newPassword && updates.newPassword.length > 0) {
        if (updates.newPassword.length < 6) {
          return { ok: false, error: 'New password must be at least 6 characters.' };
        }
        nextSalt = generateSalt('upd');
        nextHash = await hashPassword(updates.newPassword, nextSalt);
      }

      commitDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.user.id
            ? {
                ...u,
                fullName: updates.fullName.trim(),
                phone: updates.phone?.trim(),
                avatarInitials: getInitials(updates.fullName),
                salt: nextSalt,
                passwordHash: nextHash,
                updatedAt: new Date().toISOString(),
              }
            : u
        ),
        students: currentUser.student
          ? prev.students.map((s) =>
              s.id === currentUser.student!.id
                ? {
                    ...s,
                    programmeId: updates.programmeId ?? s.programmeId,
                    academicYear: updates.academicYear ?? s.academicYear,
                  }
                : s
            )
          : prev.students,
      }));
      showToast('Profile updated successfully', 'success');
      return { ok: true };
    },
    [commitDb, currentUser, showToast]
  );

  const addReminder: AuthContextValue['addReminder'] = useCallback(
    (input) => {
      if (!currentUser) return { ok: false, error: 'Please sign in first.' };
      const course = db.courses.find((c) => c.id === input.courseId);
      if (!course) return { ok: false, error: 'Please select a subject.' };
      if (!input.date || !input.time) {
        return { ok: false, error: 'Please choose both a date and time.' };
      }
      const reminder: ReminderRecord = {
        id: createId('rem'),
        userId: currentUser.user.id,
        courseId: course.id,
        courseName: course.name,
        date: input.date,
        time: input.time,
        note: input.note.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      const notif = buildNotification({
        title: 'Reminder Set',
        message: `Reminder set for ${course.name} on ${input.date} at ${input.time}.`,
        category: 'reminder',
        targetRoles: [currentUser.user.role],
        targetUserId: currentUser.user.id,
        relatedCourseId: course.id,
      });

      commitDb((prev) => ({
        ...prev,
        reminders: [reminder, ...prev.reminders],
        notifications: [notif, ...prev.notifications],
      }));

      sendBrowserNotification('IAA Time Table Reminder', `${course.name} — ${input.date} at ${input.time}`);
      showToast('Reminder saved', 'success');
      return { ok: true };
    },
    [commitDb, currentUser, db.courses, showToast]
  );

  const toggleReminderCompleted = useCallback(
    (reminderId: string) => {
      commitDb((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          r.id === reminderId ? { ...r, completed: !r.completed } : r
        ),
      }));
    },
    [commitDb]
  );

  const deleteReminder = useCallback(
    (reminderId: string) => {
      commitDb((prev) => ({
        ...prev,
        reminders: prev.reminders.filter((r) => r.id !== reminderId),
      }));
      showToast('Reminder removed', 'info');
    },
    [commitDb, showToast]
  );

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      if (!currentUser) return;
      commitDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId && !n.readBy.includes(currentUser.user.id)
            ? { ...n, readBy: [...n.readBy, currentUser.user.id] }
            : n
        ),
      }));
    },
    [commitDb, currentUser]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    commitDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        !n.readBy.includes(currentUser.user.id)
          ? { ...n, readBy: [...n.readBy, currentUser.user.id] }
          : n
      ),
    }));
    showToast('All notifications marked as read', 'info');
  }, [commitDb, currentUser, showToast]);

  const clearNotifications = useCallback(() => {
    if (!currentUser) return;
    commitDb((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => {
        if (n.targetUserId === currentUser.user.id) return false;
        if (!n.targetUserId && currentUser.user.role === 'admin') return false;
        return true;
      }),
    }));
    showToast('Notifications cleared', 'info');
  }, [commitDb, currentUser, showToast]);

  const publishAnnouncement: AuthContextValue['publishAnnouncement'] = useCallback(
    (input) => {
      if (!currentUser || (currentUser.user.role !== 'admin' && currentUser.user.role !== 'lecturer')) {
        return { ok: false, error: 'You do not have permission to publish announcements.' };
      }
      if (!input.title.trim() || !input.message.trim()) {
        return { ok: false, error: 'Title and message are required.' };
      }
      const notif = buildNotification({
        title: input.title,
        message: input.message,
        category: input.category,
        targetRoles: input.targetRoles.length > 0 ? input.targetRoles : ['student', 'lecturer', 'admin'],
      });
      commitDb((prev) => ({
        ...prev,
        notifications: [notif, ...prev.notifications],
      }));
      sendBrowserNotification(notif.title, notif.message);
      showToast('Update published to users', 'success');
      return { ok: true };
    },
    [commitDb, currentUser, showToast]
  );

  // RBAC helper
  const requireAdmin = useCallback((): ActionResult | null => {
    if (!currentUser || currentUser.user.role !== 'admin') {
      return { ok: false, error: 'Administrator access required.' };
    }
    return null;
  }, [currentUser]);

  const saveTimetableEntry: AuthContextValue['saveTimetableEntry'] = useCallback(
    (payload, editingId) => {
      const denied = requireAdmin();
      if (denied) return denied;

      const conflicts = validateTimetableEntry(payload, db, editingId);
      if (conflicts.length > 0) {
        return { ok: false, error: conflicts[0].message, conflicts };
      }

      const course = db.courses.find((c) => c.id === payload.courseId);
      const room = db.classrooms.find((r) => r.id === payload.classroomId);
      const now = new Date().toISOString();

      if (editingId) {
        const previous = db.timetable.find((t) => t.id === editingId);
        const roomChanged = previous && previous.classroomId !== payload.classroomId;
        const cancelled = payload.status === 'Cancelled';
        const notifCategory: NotificationCategory = cancelled
          ? 'cancellation'
          : roomChanged
          ? 'room_change'
          : 'update';
        const notif = buildNotification({
          title: cancelled
            ? 'Class Cancelled'
            : roomChanged
            ? 'Room Changed'
            : 'Timetable Updated',
          message: cancelled
            ? `${course?.name ?? 'Class'} on ${payload.dayOfWeek} (${payload.startTime}–${payload.endTime}) has been cancelled.`
            : `${course?.name ?? 'Class'} on ${payload.dayOfWeek} (${payload.startTime}–${payload.endTime}) is now in ${room?.name ?? 'assigned room'}.`,
          category: notifCategory,
          targetRoles: ['student', 'lecturer', 'admin'],
          relatedCourseId: payload.courseId,
        });

        commitDb((prev) => ({
          ...prev,
          timetable: prev.timetable.map((t) =>
            t.id === editingId ? { ...payload, id: editingId, updatedAt: now } : t
          ),
          notifications: [notif, ...prev.notifications],
        }));
        showToast('Timetable entry updated & users notified', 'success');
      } else {
        const entry: TimetableEntryRecord = {
          ...payload,
          id: createId('tt'),
          updatedAt: now,
        };
        const notif = buildNotification({
          title: 'New Class Scheduled',
          message: `${course?.name ?? 'New class'} added for ${payload.dayOfWeek}, ${payload.startTime}–${payload.endTime} in ${room?.name ?? 'assigned room'}.`,
          category: 'update',
          targetRoles: ['student', 'lecturer', 'admin'],
          relatedCourseId: payload.courseId,
        });
        commitDb((prev) => ({
          ...prev,
          timetable: [...prev.timetable, entry],
          notifications: [notif, ...prev.notifications],
        }));
        showToast('Timetable entry created', 'success');
      }
      return { ok: true };
    },
    [commitDb, db, requireAdmin, showToast]
  );

  const deleteTimetableEntry = useCallback(
    (entryId: string): ActionResult => {
      const denied = requireAdmin();
      if (denied) return denied;
      const entry = db.timetable.find((t) => t.id === entryId);
      const course = entry ? db.courses.find((c) => c.id === entry.courseId) : undefined;
      commitDb((prev) => ({
        ...prev,
        timetable: prev.timetable.filter((t) => t.id !== entryId),
        notifications: entry
          ? [
              buildNotification({
                title: 'Class Removed',
                message: `${course?.name ?? 'Class'} on ${entry.dayOfWeek} (${entry.startTime}–${entry.endTime}) was removed from the timetable.`,
                category: 'cancellation',
                targetRoles: ['student', 'lecturer'],
                relatedCourseId: entry.courseId,
              }),
              ...prev.notifications,
            ]
          : prev.notifications,
      }));
      showToast('Timetable entry deleted', 'info');
      return { ok: true };
    },
    [commitDb, db.courses, db.timetable, requireAdmin, showToast]
  );

  const saveCourse: AuthContextValue['saveCourse'] = useCallback(
    (course, editingId) => {
      const denied = requireAdmin();
      if (denied) return denied;
      if (!course.code.trim() || !course.name.trim()) {
        return { ok: false, error: 'Course code and name are required.' };
      }
      if (editingId) {
        commitDb((prev) => ({
          ...prev,
          courses: prev.courses.map((c) => (c.id === editingId ? { ...course, id: editingId } : c)),
        }));
        showToast('Course updated', 'success');
      } else {
        commitDb((prev) => ({
          ...prev,
          courses: [...prev.courses, { ...course, id: createId('crs') }],
        }));
        showToast('Course added', 'success');
      }
      return { ok: true };
    },
    [commitDb, requireAdmin, showToast]
  );

  const deleteCourse = useCallback(
    (courseId: string): ActionResult => {
      const denied = requireAdmin();
      if (denied) return denied;
      commitDb((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== courseId),
        timetable: prev.timetable.filter((t) => t.courseId !== courseId),
      }));
      showToast('Course deleted', 'info');
      return { ok: true };
    },
    [commitDb, requireAdmin, showToast]
  );

  const saveClassroom: AuthContextValue['saveClassroom'] = useCallback(
    (room, editingId) => {
      const denied = requireAdmin();
      if (denied) return denied;
      if (!room.name.trim() || !room.building.trim()) {
        return { ok: false, error: 'Room name and building are required.' };
      }
      if (editingId) {
        commitDb((prev) => ({
          ...prev,
          classrooms: prev.classrooms.map((r) => (r.id === editingId ? { ...room, id: editingId } : r)),
        }));
        showToast('Classroom updated', 'success');
      } else {
        commitDb((prev) => ({
          ...prev,
          classrooms: [...prev.classrooms, { ...room, id: createId('room') }],
        }));
        showToast('Classroom added', 'success');
      }
      return { ok: true };
    },
    [commitDb, requireAdmin, showToast]
  );

  const deleteClassroom = useCallback(
    (roomId: string): ActionResult => {
      const denied = requireAdmin();
      if (denied) return denied;
      if (db.timetable.some((t) => t.classroomId === roomId)) {
        return { ok: false, error: 'Reassign scheduled classes using this room before deleting.' };
      }
      commitDb((prev) => ({
        ...prev,
        classrooms: prev.classrooms.filter((r) => r.id !== roomId),
      }));
      showToast('Classroom removed', 'info');
      return { ok: true };
    },
    [commitDb, db.timetable, requireAdmin, showToast]
  );

  const saveProgramme: AuthContextValue['saveProgramme'] = useCallback(
    (prog, editingId) => {
      const denied = requireAdmin();
      if (denied) return denied;
      if (!prog.code.trim() || !prog.name.trim()) {
        return { ok: false, error: 'Programme code and name are required.' };
      }
      if (editingId) {
        commitDb((prev) => ({
          ...prev,
          programmes: prev.programmes.map((p) => (p.id === editingId ? { ...prog, id: editingId } : p)),
        }));
        showToast('Programme updated', 'success');
      } else {
        commitDb((prev) => ({
          ...prev,
          programmes: [...prev.programmes, { ...prog, id: createId('prog') }],
        }));
        showToast('Programme added', 'success');
      }
      return { ok: true };
    },
    [commitDb, requireAdmin, showToast]
  );

  const deleteProgramme = useCallback(
    (progId: string): ActionResult => {
      const denied = requireAdmin();
      if (denied) return denied;
      commitDb((prev) => ({
        ...prev,
        programmes: prev.programmes.filter((p) => p.id !== progId),
      }));
      showToast('Programme deleted', 'info');
      return { ok: true };
    },
    [commitDb, requireAdmin, showToast]
  );

  const saveSemester: AuthContextValue['saveSemester'] = useCallback(
    (sem, editingId) => {
      const denied = requireAdmin();
      if (denied) return denied;
      if (!sem.name.trim() || !sem.academicYear.trim()) {
        return { ok: false, error: 'Semester name and academic year are required.' };
      }
      if (editingId) {
        commitDb((prev) => ({
          ...prev,
          academic_semesters: prev.academic_semesters.map((s) =>
            s.id === editingId ? { ...sem, id: editingId } : sem.isActive ? { ...s, isActive: false } : s
          ),
        }));
        showToast('Semester updated', 'success');
      } else {
        commitDb((prev) => ({
          ...prev,
          academic_semesters: [
            ...prev.academic_semesters.map((s) => (sem.isActive ? { ...s, isActive: false } : s)),
            { ...sem, id: createId('sem') },
          ],
        }));
        showToast('Semester added', 'success');
      }
      return { ok: true };
    },
    [commitDb, requireAdmin, showToast]
  );

  const setActiveSemester = useCallback(
    (semId: string): ActionResult => {
      const denied = requireAdmin();
      if (denied) return denied;
      commitDb((prev) => ({
        ...prev,
        academic_semesters: prev.academic_semesters.map((s) => ({
          ...s,
          isActive: s.id === semId,
        })),
      }));
      showToast('Active semester updated', 'success');
      return { ok: true };
    },
    [commitDb, requireAdmin, showToast]
  );

  const addLecturerAccount: AuthContextValue['addLecturerAccount'] = useCallback(
    async (input) => {
      const denied = requireAdmin();
      if (denied) return denied;
      const email = input.email.trim().toLowerCase();
      if (!input.fullName.trim() || !email || !input.staffNumber.trim()) {
        return { ok: false, error: 'Name, email, and staff number are required.' };
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'Email is already registered.' };
      }
      const salt = generateSalt('lec');
      const passwordHash = await hashPassword(input.password || 'password123', salt);
      const user = createUserRecord({
        email,
        fullName: input.fullName,
        role: 'lecturer',
        passwordHash,
        salt,
        phone: input.phone,
      });
      const lecturer = {
        id: createId('lec'),
        userId: user.id,
        staffNumber: input.staffNumber.trim().toUpperCase(),
        department: input.department.trim() || 'General Studies',
        title: input.title.trim() || 'Lecturer',
        officeRoom: input.officeRoom.trim() || 'TBD',
      };
      commitDb((prev) => ({
        ...prev,
        users: [...prev.users, user],
        lecturers: [...prev.lecturers, lecturer],
      }));
      showToast('Lecturer registered', 'success');
      return { ok: true };
    },
    [commitDb, db.users, requireAdmin, showToast]
  );

  const removeLecturer = useCallback(
    (lecturerId: string): ActionResult => {
      const denied = requireAdmin();
      if (denied) return denied;
      const lec = db.lecturers.find((l) => l.id === lecturerId);
      if (!lec) return { ok: false, error: 'Lecturer not found.' };
      if (db.timetable.some((t) => t.lecturerId === lecturerId)) {
        return { ok: false, error: 'Reassign this lecturer’s timetable classes before removing.' };
      }
      commitDb((prev) => ({
        ...prev,
        lecturers: prev.lecturers.filter((l) => l.id !== lecturerId),
        users: prev.users.filter((u) => u.id !== lec.userId),
      }));
      showToast('Lecturer removed', 'info');
      return { ok: true };
    },
    [commitDb, db.lecturers, db.timetable, requireAdmin, showToast]
  );

  const addStudentAccount: AuthContextValue['addStudentAccount'] = useCallback(
    async (input) => {
      const denied = requireAdmin();
      if (denied) return denied;
      const email = input.email.trim().toLowerCase();
      if (!input.fullName.trim() || !email || !input.registrationNumber.trim()) {
        return { ok: false, error: 'Name, email, and registration number are required.' };
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'Email is already registered.' };
      }
      const salt = generateSalt('stu');
      const passwordHash = await hashPassword(input.password || 'password123', salt);
      const user = createUserRecord({
        email,
        fullName: input.fullName,
        role: 'student',
        passwordHash,
        salt,
        phone: input.phone,
      });
      const student = {
        id: createId('stu'),
        userId: user.id,
        registrationNumber: input.registrationNumber.trim().toUpperCase(),
        programmeId: input.programmeId || db.programmes[0]?.id || '',
        academicYear: Number(input.academicYear) || 1,
        cohort: 'Group A',
      };
      commitDb((prev) => ({
        ...prev,
        users: [...prev.users, user],
        students: [...prev.students, student],
      }));
      showToast('Student registered', 'success');
      return { ok: true };
    },
    [commitDb, db.programmes, db.users, requireAdmin, showToast]
  );

  const removeStudent = useCallback(
    (studentId: string): ActionResult => {
      const denied = requireAdmin();
      if (denied) return denied;
      const stu = db.students.find((s) => s.id === studentId);
      if (!stu) return { ok: false, error: 'Student not found.' };
      commitDb((prev) => ({
        ...prev,
        students: prev.students.filter((s) => s.id !== studentId),
        users: prev.users.filter((u) => u.id !== stu.userId),
      }));
      showToast('Student removed', 'info');
      return { ok: true };
    },
    [commitDb, db.students, requireAdmin, showToast]
  );

  const resetAllData = useCallback(() => {
    const fresh = resetDatabase();
    setDb(fresh);
    persistSession(null);
    showToast('Database reset to default IAA sample records', 'info');
  }, [persistSession, showToast]);

  const value: AuthContextValue = {
    db,
    session,
    currentUser,
    unreadCount,
    toast,
    showToast,
    dismissToast,
    login,
    quickLoginRole,
    registerStudent,
    resetPasswordRequest,
    logout,
    updateProfile,
    addReminder,
    toggleReminderCompleted,
    deleteReminder,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    publishAnnouncement,
    saveTimetableEntry,
    deleteTimetableEntry,
    saveCourse,
    deleteCourse,
    saveClassroom,
    deleteClassroom,
    saveProgramme,
    deleteProgramme,
    saveSemester,
    setActiveSemester,
    addLecturerAccount,
    removeLecturer,
    addStudentAccount,
    removeStudent,
    resetAllData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
