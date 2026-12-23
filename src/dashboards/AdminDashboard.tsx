import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  CalendarCog,
  CheckCircle2,
  Download,
  GraduationCap,
  Lock,
  Megaphone,
  Plus,
  Printer,
  RotateCcw,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { StatCard } from '../components/StatCard';
import { Modal } from '../components/Modal';
import { ManageTimetablePage } from '../pages/ManageTimetablePage';
import { exportTimetableCSV, hydrateTimetable } from '../services/database';
import { getDurationMinutes } from '../services/scheduler';
import type { AdminSection, NotificationCategory, UserRole } from '../services/types';

interface AdminDashboardProps {
  section: AdminSection;
  onSectionChange: (section: AdminSection) => void;
}

export function AdminDashboard({ section, onSectionChange }: AdminDashboardProps) {
  const {
    db,
    currentUser,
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
    publishAnnouncement,
    resetAllData,
    showToast,
  } = useAuth();

  // Course modal state
  const [courseModal, setCourseModal] = useState(false);
  const [cCode, setCCode] = useState('');
  const [cName, setCName] = useState('');
  const [cProg, setCProg] = useState(db.programmes[0]?.id ?? '');
  const [cYear, setCYear] = useState(1);
  const [cCredits, setCCredits] = useState(12);
  const [cLecturer, setCLecturer] = useState(db.lecturers[0]?.id ?? '');
  const [cDesc, setCDesc] = useState('');

  // Room modal state
  const [roomModal, setRoomModal] = useState(false);
  const [rName, setRName] = useState('');
  const [rBuilding, setRBuilding] = useState('');
  const [rCap, setRCap] = useState(60);
  const [rType, setRType] = useState<'Lecture Hall' | 'Computer Lab' | 'Seminar Room'>('Lecture Hall');
  const [rFacilities, setRFacilities] = useState('Projector, Whiteboard');

  // Lecturer modal state
  const [lecModal, setLecModal] = useState(false);
  const [lName, setLName] = useState('');
  const [lEmail, setLEmail] = useState('');
  const [lStaffNo, setLStaffNo] = useState('');
  const [lDept, setLDept] = useState('Department of Computing & IT');
  const [lTitle, setLTitle] = useState('Lecturer');
  const [lOffice, setLOffice] = useState('');
  const [lErr, setLErr] = useState('');

  // Student modal state
  const [stuModal, setStuModal] = useState(false);
  const [sName, setSName] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sRegNo, setSRegNo] = useState('');
  const [sProg, setSProg] = useState(db.programmes[0]?.id ?? '');
  const [sYear, setSYear] = useState(1);
  const [sErr, setSErr] = useState('');

  // Programme modal
  const [progModal, setProgModal] = useState(false);
  const [pCode, setPCode] = useState('');
  const [pName, setPName] = useState('');
  const [pDept, setPDept] = useState('');
  const [pDur, setPDur] = useState(3);

  // Semester modal
  const [semModal, setSemModal] = useState(false);
  const [semName, setSemName] = useState('Semester II');
  const [semYear, setSemYear] = useState('2025/2026');
  const [semStart, setSemStart] = useState('2026-03-09');
  const [semEnd, setSemEnd] = useState('2026-07-17');
  const [semActive, setSemActive] = useState(false);

  // Publish update form
  const [pubTitle, setPubTitle] = useState('');
  const [pubMessage, setPubMessage] = useState('');
  const [pubCategory, setPubCategory] = useState<NotificationCategory>('announcement');
  const [pubRoles, setPubRoles] = useState<UserRole[]>(['student', 'lecturer']);

  const [resetConfirm, setResetConfirm] = useState(false);

  const hydratedTimetable = useMemo(() => hydrateTimetable(db), [db]);

  // Strict RBAC guard
  if (!currentUser || currentUser.user.role !== 'admin') {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center max-w-md mx-auto mt-10">
        <Lock className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-600 mt-1">
          Only authorized IAA administrators can view or modify academic scheduling settings.
        </p>
      </div>
    );
  }

  const sections: { id: AdminSection; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'timetable', label: 'Timetable' },
    { id: 'courses', label: 'Courses' },
    { id: 'lecturers', label: 'Lecturers' },
    { id: 'students', label: 'Students' },
    { id: 'classrooms', label: 'Rooms' },
    { id: 'programmes', label: 'Terms' },
    { id: 'publish', label: 'Publish' },
    { id: 'reports', label: 'Reports' },
  ];

  const activeSemester = db.academic_semesters.find((s) => s.isActive);

  const handleDownloadCSV = () => {
    const csv = exportTimetableCSV(db);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IAA_Timetable_${(activeSemester?.academicYear ?? '2025_2026').replace('/', '_')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Timetable CSV downloaded', 'success');
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveCourse({
      code: cCode.trim().toUpperCase(),
      name: cName.trim(),
      programmeId: cProg || db.programmes[0]?.id || '',
      academicYear: Number(cYear),
      credits: Number(cCredits),
      semesterId: activeSemester?.id ?? db.academic_semesters[0]?.id ?? '',
      assignedLecturerId: cLecturer || db.lecturers[0]?.id || '',
      description: cDesc.trim(),
    });
    if (res.ok) {
      setCourseModal(false);
      setCCode('');
      setCName('');
      setCDesc('');
    }
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveClassroom({
      name: rName.trim(),
      building: rBuilding.trim(),
      capacity: Number(rCap),
      roomType: rType,
      facilities: rFacilities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    if (res.ok) {
      setRoomModal(false);
      setRName('');
      setRBuilding('');
    }
  };

  const handleAddLecturer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLErr('');
    const res = await addLecturerAccount({
      fullName: lName,
      email: lEmail,
      password: 'password123',
      staffNumber: lStaffNo,
      department: lDept,
      title: lTitle,
      officeRoom: lOffice,
    });
    if (!res.ok) {
      setLErr(res.error ?? 'Could not register lecturer.');
      return;
    }
    setLecModal(false);
    setLName('');
    setLEmail('');
    setLStaffNo('');
    setLOffice('');
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSErr('');
    const res = await addStudentAccount({
      fullName: sName,
      email: sEmail,
      password: 'password123',
      registrationNumber: sRegNo,
      programmeId: sProg || db.programmes[0]?.id || '',
      academicYear: Number(sYear),
    });
    if (!res.ok) {
      setSErr(res.error ?? 'Could not register student.');
      return;
    }
    setStuModal(false);
    setSName('');
    setSEmail('');
    setSRegNo('');
  };

  const handleAddProgramme = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveProgramme({
      code: pCode.trim().toUpperCase(),
      name: pName.trim(),
      department: pDept.trim(),
      durationYears: Number(pDur),
    });
    if (res.ok) {
      setProgModal(false);
      setPCode('');
      setPName('');
      setPDept('');
    }
  };

  const handleAddSemester = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveSemester({
      name: semName.trim(),
      academicYear: semYear.trim(),
      startDate: semStart,
      endDate: semEnd,
      isActive: semActive,
    });
    if (res.ok) {
      setSemModal(false);
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const res = publishAnnouncement({
      title: pubTitle,
      message: pubMessage,
      category: pubCategory,
      targetRoles: pubRoles,
    });
    if (res.ok) {
      setPubTitle('');
      setPubMessage('');
    }
  };

  const togglePubRole = (role: UserRole) => {
    setPubRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar for quick mobile & desktop switching */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-print">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSectionChange(s.id)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold shrink-0 transition-colors whitespace-nowrap ${
              section === s.id
                ? 'bg-emerald-700 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-5">
          {/* 5 KPI Cards requested */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <StatCard
              label="Total Students"
              value={db.students.length}
              icon={<Users className="w-5 h-5" />}
              iconBgClass="bg-[#E8F1FC] text-[#0B4EA2]"
              onClick={() => onSectionChange('students')}
            />
            <StatCard
              label="Total Lecturers"
              value={db.lecturers.length}
              icon={<GraduationCap className="w-5 h-5" />}
              iconBgClass="bg-violet-50 text-violet-700"
              onClick={() => onSectionChange('lecturers')}
            />
            <StatCard
              label="Total Courses"
              value={db.courses.length}
              icon={<BookOpen className="w-5 h-5" />}
              iconBgClass="bg-sky-50 text-sky-700"
              onClick={() => onSectionChange('courses')}
            />
            <StatCard
              label="Classrooms"
              value={db.classrooms.length}
              icon={<Building2 className="w-5 h-5" />}
              iconBgClass="bg-amber-50 text-amber-700"
              onClick={() => onSectionChange('classrooms')}
            />
            <StatCard
              label="Timetable Entries"
              value={db.timetable.length}
              icon={<CalendarCog className="w-5 h-5" />}
              iconBgClass="bg-emerald-50 text-emerald-700"
              onClick={() => onSectionChange('timetable')}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Management Actions */}
            <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="bg-[#0B4EA2] text-white px-4 py-2.5">
                <h3 className="font-display font-semibold text-sm sm:text-base">
                  Academic Scheduling Controls
                </h3>
              </div>
              <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { id: 'timetable' as AdminSection, label: 'Manage Timetable', icon: CalendarCog },
                  { id: 'courses' as AdminSection, label: 'Add Courses', icon: BookOpen },
                  { id: 'lecturers' as AdminSection, label: 'Lecturers', icon: GraduationCap },
                  { id: 'students' as AdminSection, label: 'Students', icon: Users },
                  { id: 'classrooms' as AdminSection, label: 'Classrooms', icon: Building2 },
                  { id: 'publish' as AdminSection, label: 'Publish Update', icon: Megaphone },
                ].map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => onSectionChange(tile.id)}
                      className="min-h-[76px] p-3 rounded-xl bg-[#F4F7FB] hover:bg-[#E8F1FC] border border-slate-200/80 flex flex-col items-center justify-center gap-1.5 text-[#0B4EA2] font-semibold text-xs transition-colors"
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-center">{tile.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Active Semester Snapshot */}
            <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                    Active Term
                  </span>
                  <button
                    type="button"
                    onClick={() => onSectionChange('programmes')}
                    className="text-xs font-semibold text-[#0B4EA2] hover:underline"
                  >
                    Manage
                  </button>
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900 mt-3">
                  {activeSemester?.name ?? 'No active semester'}
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Academic Year {activeSemester?.academicYear ?? '—'}
                </p>
                {activeSemester && (
                  <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
                    {activeSemester.startDate} to {activeSemester.endDate}
                  </p>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Programmes configured</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {db.programmes.length}
                </span>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TIMETABLE MANAGEMENT (Screen 9) */}
      {section === 'timetable' && <ManageTimetablePage />}

      {/* COURSES */}
      {section === 'courses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Courses</h3>
            <button
              type="button"
              onClick={() => setCourseModal(true)}
              className="min-h-[42px] px-4 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Course
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
            {db.courses.map((c) => {
              const prog = db.programmes.find((p) => p.id === c.programmeId);
              const lec = db.lecturers.find((l) => l.id === c.assignedLecturerId);
              const lecUser = lec ? db.users.find((u) => u.id === lec.userId) : undefined;
              return (
                <div key={c.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 truncate">
                      {c.name}{' '}
                      <span className="font-mono text-xs text-[#0B4EA2] ml-1">{c.code}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {prog?.code} Year {c.academicYear} · {c.credits} credits ·{' '}
                      {lecUser?.fullName ?? 'Unassigned'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCourse(c.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                    aria-label="Delete course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LECTURERS */}
      {section === 'lecturers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Lecturers</h3>
            <button
              type="button"
              onClick={() => {
                setLErr('');
                setLecModal(true);
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Register Lecturer
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
            {db.lecturers.map((l) => {
              const usr = db.users.find((u) => u.id === l.userId);
              return (
                <div key={l.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 truncate">
                      {usr?.fullName}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {l.staffNumber} · {l.title} · {l.department}
                    </div>
                    <div className="text-xs text-[#0B4EA2] mt-0.5 truncate">
                      {usr?.email} · {l.officeRoom}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLecturer(l.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                    aria-label="Remove lecturer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STUDENTS */}
      {section === 'students' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Students</h3>
            <button
              type="button"
              onClick={() => {
                setSErr('');
                setStuModal(true);
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Register Student
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
            {db.students.map((s) => {
              const usr = db.users.find((u) => u.id === s.userId);
              const prog = db.programmes.find((p) => p.id === s.programmeId);
              return (
                <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 truncate">
                      {usr?.fullName}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono">
                      {s.registrationNumber}
                    </div>
                    <div className="text-xs text-[#0B4EA2] mt-0.5 truncate">
                      {prog?.code} Year {s.academicYear} · {usr?.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeStudent(s.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                    aria-label="Remove student"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CLASSROOMS */}
      {section === 'classrooms' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Classrooms &amp; Labs</h3>
            <button
              type="button"
              onClick={() => setRoomModal(true)}
              className="min-h-[42px] px-4 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Room
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {db.classrooms.map((r) => {
              const bookedCount = db.timetable.filter((t) => t.classroomId === r.id).length;
              return (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between gap-3 shadow-xs"
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-base text-slate-900">{r.name}</div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {r.building} · {r.roomType} · {r.capacity} seats
                    </div>
                    <div className="text-xs text-slate-500 mt-1.5">
                      {r.facilities.join(' · ')}
                    </div>
                    <div className="text-xs font-semibold text-[#0B4EA2] mt-2 tabular-nums">
                      {bookedCount} scheduled slots
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteClassroom(r.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                    aria-label="Delete room"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PROGRAMMES & SEMESTERS */}
      {section === 'programmes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900">Academic Semesters</h3>
              <button
                type="button"
                onClick={() => setSemModal(true)}
                className="min-h-[38px] px-3 rounded-xl bg-[#0B4EA2] text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Term
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
              {db.academic_semesters.map((s) => (
                <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-slate-900">
                      {s.name} ({s.academicYear})
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">
                      {s.startDate} – {s.endDate}
                    </div>
                  </div>
                  {s.isActive ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveSemester(s.id)}
                      className="min-h-[34px] px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Set Active
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900">Programmes</h3>
              <button
                type="button"
                onClick={() => setProgModal(true)}
                className="min-h-[38px] px-3 rounded-xl bg-[#0B4EA2] text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Programme
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
              {db.programmes.map((p) => (
                <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 truncate">
                      {p.code} — {p.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {p.department} · {p.durationYears} years
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteProgramme(p.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                    aria-label="Delete programme"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* PUBLISH UPDATES */}
      {section === 'publish' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs max-w-2xl">
          <h3 className="font-display font-bold text-lg text-slate-900 mb-1">
            Publish Timetable Update or Announcement
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Messages are delivered directly to selected users&apos; in-app notification centers.
          </p>
          <form onSubmit={handlePublish} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
              <select
                value={pubCategory}
                onChange={(e) => setPubCategory(e.target.value as NotificationCategory)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
              >
                <option value="announcement">Academic Announcement</option>
                <option value="update">Timetable Update</option>
                <option value="room_change">Room Change</option>
                <option value="cancellation">Class Cancellation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Title</label>
              <input
                type="text"
                required
                value={pubTitle}
                onChange={(e) => setPubTitle(e.target.value)}
                placeholder="e.g., Mid-Semester Timetable Published"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
              <textarea
                required
                rows={4}
                value={pubMessage}
                onChange={(e) => setPubMessage(e.target.value)}
                placeholder="Write clear details including course name, date, and classroom..."
                className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">Target Audience</div>
              <div className="flex flex-wrap gap-2">
                {(['student', 'lecturer', 'admin'] as UserRole[]).map((r) => {
                  const checked = pubRoles.includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => togglePubRole(r)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold capitalize border transition-colors ${
                        checked
                          ? 'bg-[#0B4EA2] text-white border-[#0B4EA2]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {r}s
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              className="min-h-[48px] px-6 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white font-semibold text-sm flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Publish Notification
            </button>
          </form>
        </section>
      )}

      {/* REPORTS */}
      {section === 'reports' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                Timetable Reports &amp; Utilization
              </h3>
              <p className="text-xs text-slate-500">
                Download CSV schedules or inspect lecturer workload and classroom usage.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={handleDownloadCSV}
                className="min-h-[42px] px-4 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-xs sm:text-sm font-semibold flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[42px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-slate-100 font-display font-bold text-sm text-slate-900">
                Lecturer Weekly Workload
              </div>
              <div className="divide-y divide-slate-100">
                {db.lecturers.map((l) => {
                  const usr = db.users.find((u) => u.id === l.userId);
                  const sessions = hydratedTimetable.filter(
                    (t) => t.lecturerId === l.id && t.status !== 'Cancelled'
                  );
                  const hours =
                    sessions.reduce(
                      (sum, s) => sum + getDurationMinutes(s.startTime, s.endTime),
                      0
                    ) / 60;
                  return (
                    <div key={l.id} className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {usr?.fullName}
                        </div>
                        <div className="text-xs text-slate-500">{l.department}</div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-sm font-bold text-[#0B4EA2]">{hours.toFixed(1)}h</div>
                        <div className="text-[11px] text-slate-500">{sessions.length} classes</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-slate-100 font-display font-bold text-sm text-slate-900">
                Classroom Utilization
              </div>
              <div className="divide-y divide-slate-100">
                {db.classrooms.map((r) => {
                  const sessions = hydratedTimetable.filter(
                    (t) => t.classroomId === r.id && t.status !== 'Cancelled'
                  );
                  const hours =
                    sessions.reduce(
                      (sum, s) => sum + getDurationMinutes(s.startTime, s.endTime),
                      0
                    ) / 60;
                  return (
                    <div key={r.id} className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900">{r.name}</div>
                        <div className="text-xs text-slate-500">
                          {r.building} · {r.capacity} seats
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-sm font-bold text-emerald-700">{hours.toFixed(1)}h</div>
                        <div className="text-[11px] text-slate-500">{sessions.length} bookings</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div>
              <div className="text-sm font-bold text-slate-900">Reset Sample Database</div>
              <p className="text-xs text-slate-500">
                Restore default IAA sample courses, timetables, students, and lecturers in{' '}
                <span className="font-mono">IAA_TIMETABLE_DB</span>.
              </p>
            </div>
            {resetConfirm ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAllData();
                    setResetConfirm(false);
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-red-600 text-white text-xs font-semibold"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setResetConfirm(false)}
                  className="min-h-[40px] px-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setResetConfirm(true)}
                className="min-h-[40px] px-4 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Data
              </button>
            )}
          </section>
        </div>
      )}

      {/* MODALS */}
      <Modal open={courseModal} onClose={() => setCourseModal(false)} title="Add New Course">
        <form onSubmit={handleAddCourse} className="space-y-3.5">
          <div className="grid grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={cCode}
              onChange={(e) => setCCode(e.target.value)}
              placeholder="Code (e.g. CSU 07325)"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="text"
              required
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              placeholder="Course Name"
              className="col-span-2 min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <select
              value={cProg}
              onChange={(e) => setCProg(e.target.value)}
              className="col-span-2 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {db.programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
            <select
              value={cYear}
              onChange={(e) => setCYear(Number(e.target.value))}
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value={1}>Year 1</option>
              <option value={2}>Year 2</option>
              <option value={3}>Year 3</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <select
              value={cLecturer}
              onChange={(e) => setCLecturer(e.target.value)}
              className="col-span-2 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {db.lecturers.map((l) => (
                <option key={l.id} value={l.id}>
                  {db.users.find((u) => u.id === l.userId)?.fullName ?? l.staffNumber}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={30}
              value={cCredits}
              onChange={(e) => setCCredits(Number(e.target.value))}
              placeholder="Credits"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={cDesc}
            onChange={(e) => setCDesc(e.target.value)}
            placeholder="Course description (optional)"
            className="w-full p-3 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0B4EA2] text-white font-semibold text-sm"
          >
            Save Course
          </button>
        </form>
      </Modal>

      <Modal open={roomModal} onClose={() => setRoomModal(false)} title="Add Classroom / Lab">
        <form onSubmit={handleAddRoom} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={rName}
              onChange={(e) => setRName(e.target.value)}
              placeholder="Room Name (e.g. Room B302)"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="number"
              min={5}
              max={1000}
              value={rCap}
              onChange={(e) => setRCap(Number(e.target.value))}
              placeholder="Capacity"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <input
            type="text"
            required
            value={rBuilding}
            onChange={(e) => setRBuilding(e.target.value)}
            placeholder="Building (e.g. Academic Block B)"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={rType}
            onChange={(e) => setRType(e.target.value as 'Lecture Hall' | 'Computer Lab' | 'Seminar Room')}
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="Lecture Hall">Lecture Hall</option>
            <option value="Computer Lab">Computer Lab</option>
            <option value="Seminar Room">Seminar Room</option>
          </select>
          <input
            type="text"
            value={rFacilities}
            onChange={(e) => setRFacilities(e.target.value)}
            placeholder="Facilities (comma separated)"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0B4EA2] text-white font-semibold text-sm"
          >
            Save Room
          </button>
        </form>
      </Modal>

      <Modal open={lecModal} onClose={() => setLecModal(false)} title="Register Lecturer">
        <form onSubmit={handleAddLecturer} className="space-y-3.5">
          {lErr && <div className="p-2.5 rounded-lg bg-red-50 text-xs text-red-700">{lErr}</div>}
          <input
            type="text"
            required
            value={lName}
            onChange={(e) => setLName(e.target.value)}
            placeholder="Full Name"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="email"
            required
            value={lEmail}
            onChange={(e) => setLEmail(e.target.value)}
            placeholder="Email (e.g. name@iaa.ac.tz)"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={lStaffNo}
              onChange={(e) => setLStaffNo(e.target.value)}
              placeholder="Staff Number"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="text"
              value={lTitle}
              onChange={(e) => setLTitle(e.target.value)}
              placeholder="Title (e.g. Lecturer)"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <input
            type="text"
            value={lDept}
            onChange={(e) => setLDept(e.target.value)}
            placeholder="Department"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            value={lOffice}
            onChange={(e) => setLOffice(e.target.value)}
            placeholder="Office Room"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0B4EA2] text-white font-semibold text-sm"
          >
            Register Lecturer
          </button>
        </form>
      </Modal>

      <Modal open={stuModal} onClose={() => setStuModal(false)} title="Register Student">
        <form onSubmit={handleAddStudent} className="space-y-3.5">
          {sErr && <div className="p-2.5 rounded-lg bg-red-50 text-xs text-red-700">{sErr}</div>}
          <input
            type="text"
            required
            value={sName}
            onChange={(e) => setSName(e.target.value)}
            placeholder="Full Name"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="email"
            required
            value={sEmail}
            onChange={(e) => setSEmail(e.target.value)}
            placeholder="Student Email"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            value={sRegNo}
            onChange={(e) => setSRegNo(e.target.value)}
            placeholder="Registration Number (e.g. BCS-01-0400-2025)"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <div className="grid grid-cols-3 gap-3">
            <select
              value={sProg}
              onChange={(e) => setSProg(e.target.value)}
              className="col-span-2 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {db.programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
            <select
              value={sYear}
              onChange={(e) => setSYear(Number(e.target.value))}
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value={1}>Year 1</option>
              <option value={2}>Year 2</option>
              <option value={3}>Year 3</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0B4EA2] text-white font-semibold text-sm"
          >
            Register Student
          </button>
        </form>
      </Modal>

      <Modal open={progModal} onClose={() => setProgModal(false)} title="Add Programme">
        <form onSubmit={handleAddProgramme} className="space-y-3.5">
          <input
            type="text"
            required
            value={pCode}
            onChange={(e) => setPCode(e.target.value)}
            placeholder="Code (e.g. BPLM)"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            value={pName}
            onChange={(e) => setPName(e.target.value)}
            placeholder="Programme Name"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            value={pDept}
            onChange={(e) => setPDept(e.target.value)}
            placeholder="Department"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="number"
            min={1}
            max={5}
            value={pDur}
            onChange={(e) => setPDur(Number(e.target.value))}
            placeholder="Duration (Years)"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0B4EA2] text-white font-semibold text-sm"
          >
            Save Programme
          </button>
        </form>
      </Modal>

      <Modal open={semModal} onClose={() => setSemModal(false)} title="Add Academic Semester">
        <form onSubmit={handleAddSemester} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={semName}
              onChange={(e) => setSemName(e.target.value)}
              placeholder="Semester Name"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="text"
              required
              value={semYear}
              onChange={(e) => setSemYear(e.target.value)}
              placeholder="Academic Year"
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              required
              value={semStart}
              onChange={(e) => setSemStart(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="date"
              required
              value={semEnd}
              onChange={(e) => setSemEnd(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={semActive}
              onChange={(e) => setSemActive(e.target.checked)}
              className="rounded border-slate-300 text-[#0B4EA2]"
            />
            Set as active semester
          </label>
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0B4EA2] text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Save Semester
          </button>
        </form>
      </Modal>
    </div>
  );
}
