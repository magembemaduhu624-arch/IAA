import React, { useState } from 'react';
import { GraduationCap, LogOut, Mail, Phone, Save, Shield, User } from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { AvatarBadge } from '../assets/AvatarBadge';
import { ROLE_META } from '../styles/theme';

export function ProfilePage() {
  const { db, currentUser, updateProfile, logout } = useAuth();
  const [fullName, setFullName] = useState(currentUser?.user.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.user.phone ?? '');
  const [programmeId, setProgrammeId] = useState(currentUser?.student?.programmeId ?? '');
  const [academicYear, setAcademicYear] = useState(currentUser?.student?.academicYear ?? 1);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!currentUser) return null;
  const roleMeta = ROLE_META[currentUser.user.role];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const res = await updateProfile({
      fullName,
      phone,
      programmeId: currentUser.student ? programmeId : undefined,
      academicYear: currentUser.student ? academicYear : undefined,
      newPassword: newPassword.trim() || undefined,
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? 'Could not update profile.');
      return;
    }
    setNewPassword('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Identity Card */}
      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs h-fit">
        <div className="bg-[#0B4EA2] px-6 py-8 flex flex-col items-center text-center text-white">
          <AvatarBadge
            initials={currentUser.user.avatarInitials}
            role={currentUser.user.role}
            size="lg"
          />
          <h2 className="font-display font-bold text-xl mt-3">{currentUser.user.fullName}</h2>
          <p className="text-xs text-blue-100 mt-0.5">{currentUser.user.email}</p>
          <span className="mt-3 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold">
            {roleMeta.label}
          </span>
        </div>

        <div className="p-5 space-y-3.5 text-sm">
          {currentUser.student && (
            <>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-slate-500">Registration No.</span>
                <span className="font-mono font-semibold text-slate-900">
                  {currentUser.student.registrationNumber}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-slate-500">Programme</span>
                <span className="font-semibold text-slate-900 text-right">
                  {currentUser.programme?.name ?? '—'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-slate-500">Academic Year</span>
                <span className="font-semibold text-slate-900">
                  Year {currentUser.student.academicYear}
                </span>
              </div>
            </>
          )}

          {currentUser.lecturer && (
            <>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-slate-500">Staff Number</span>
                <span className="font-mono font-semibold text-slate-900">
                  {currentUser.lecturer.staffNumber}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-slate-500">Department</span>
                <span className="font-semibold text-slate-900 text-right">
                  {currentUser.lecturer.department}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-slate-500">Office</span>
                <span className="font-semibold text-slate-900">
                  {currentUser.lecturer.officeRoom}
                </span>
              </div>
            </>
          )}

          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Mail className="w-4 h-4" /> Email
            </span>
            <span className="font-medium text-slate-900 truncate max-w-[60%]">
              {currentUser.user.email}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> User Role
            </span>
            <span className={`font-semibold ${roleMeta.textClass}`}>{roleMeta.label}</span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full mt-4 min-h-[46px] rounded-xl border border-red-200 text-red-700 hover:bg-red-50 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </section>

      {/* Edit Profile Form */}
      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs h-fit">
        <h3 className="font-display font-bold text-lg text-slate-900 mb-1">Update Profile</h3>
        <p className="text-xs text-slate-500 mb-5">
          Keep your contact details and academic information up to date.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+255 7XX XXX XXX"
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
              />
            </div>
          </div>

          {currentUser.student && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Programme</label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={programmeId}
                    onChange={(e) => setProgrammeId(e.target.value)}
                    className="w-full min-h-[46px] pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                  >
                    {db.programmes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Academic Year
                </label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(Number(e.target.value))}
                  className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                >
                  <option value={1}>Year 1</option>
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              New Password (Optional)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep your current password"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[48px] px-6 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </section>
    </div>
  );
}
