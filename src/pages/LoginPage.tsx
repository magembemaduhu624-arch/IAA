import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { IaaLogo } from '../assets/IaaLogo';
import { CampusScene } from '../assets/CampusScene';
import { Modal } from '../components/Modal';
import { useAuth } from '../authentication/AuthContext';
import { DEMO_ACCOUNTS } from '../services/database';
import type { UserRole } from '../services/types';

interface LoginPageProps {
  onSuccess: (role: UserRole) => void;
}

export function LoginPage({ onSuccess }: LoginPageProps) {
  const { db, login, quickLoginRole, registerStudent, resetPasswordRequest } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [programmeId, setProgrammeId] = useState(db.programmes[0]?.id ?? '');
  const [academicYear, setAcademicYear] = useState(1);
  const [phone, setPhone] = useState('');

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Sign in failed.');
      return;
    }
    const matched = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    onSuccess(matched?.role ?? 'student');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await registerStudent({
      fullName,
      email,
      password,
      registrationNumber: regNumber,
      programmeId,
      academicYear,
      phone,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
      return;
    }
    onSuccess('student');
  };

  const handleQuickRole = async (role: UserRole) => {
    setError('');
    setLoading(true);
    setEmail(DEMO_ACCOUNTS[role].email);
    setPassword(DEMO_ACCOUNTS[role].password);
    const res = await quickLoginRole(role);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Demo login failed.');
      return;
    }
    onSuccess(role);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetBusy(true);
    const res = await resetPasswordRequest(resetEmail, resetNewPass);
    setResetBusy(false);
    if (!res.ok) {
      setResetError(res.error ?? 'Could not reset password.');
      return;
    }
    setForgotOpen(false);
    setEmail(resetEmail);
    setResetEmail('');
    setResetNewPass('');
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F7FB] lg:grid lg:grid-cols-12">
      {/* Desktop Left Brand Hero */}
      <div
        className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between relative overflow-hidden text-white"
        style={{
          background: 'linear-gradient(155deg, #07336E 0%, #0B4EA2 52%, #1565C0 100%)',
        }}
      >
        <div className="p-12 xl:p-16 z-10">
          <div className="inline-flex items-center gap-3">
            <IaaLogo variant="light" size="sm" showWordmark={false} />
            <div>
              <div className="font-display font-extrabold text-xl tracking-tight leading-none">
                IAA Time Table
              </div>
              <div className="text-xs text-blue-200 mt-1">
                Institute of Accountancy Arusha
              </div>
            </div>
          </div>

          <h1 className="font-display font-extrabold text-4xl xl:text-5xl tracking-tight leading-[1.1] mt-14 max-w-xl [text-wrap:balance]">
            Plan, organize, and stay ahead of every lecture.
          </h1>
          <p className="mt-5 text-base text-blue-100/90 max-w-lg leading-relaxed">
            Access daily and weekly timetables, locate lecture halls, track teaching schedules, and
            receive instant room-change notifications — built for IAA students, lecturers, and
            academic administrators.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6 max-w-lg border-t border-white/15 pt-7">
            <div>
              <div className="font-display font-bold text-2xl tabular-nums">
                {db.courses.length}
              </div>
              <div className="text-xs text-blue-200 mt-0.5">Active courses</div>
            </div>
            <div>
              <div className="font-display font-bold text-2xl tabular-nums">
                {db.classrooms.length}
              </div>
              <div className="text-xs text-blue-200 mt-0.5">Rooms &amp; labs</div>
            </div>
            <div>
              <div className="font-display font-bold text-2xl tabular-nums">
                {db.timetable.length}
              </div>
              <div className="text-xs text-blue-200 mt-0.5">Weekly sessions</div>
            </div>
          </div>
        </div>

        <CampusScene className="w-full h-72 xl:h-80" />
      </div>

      {/* Right / Mobile Login Form */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col min-h-screen bg-white lg:bg-[#F4F7FB]">
        {/* Mobile curved top arc matching screenshot */}
        <div className="lg:hidden relative bg-[#E8F1FC] pt-8 pb-6 px-6 rounded-b-[40px] flex flex-col items-center">
          <IaaLogo variant="blue" size="md" />
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 py-8 sm:px-10 lg:px-12 max-w-md w-full mx-auto">
          <div className="lg:bg-white lg:p-8 lg:rounded-2xl lg:border lg:border-slate-200/80 lg:shadow-sm">
            <div className="hidden lg:flex flex-col items-center mb-5">
              <IaaLogo variant="blue" size="sm" showWordmark={false} />
            </div>

            <h2 className="font-display font-bold text-xl text-center text-slate-900">
              {mode === 'login' ? 'Login to Your Account' : 'Create Student Account'}
            </h2>
            <p className="text-xs text-center text-slate-500 mt-1 mb-6">
              {mode === 'login'
                ? 'Sign in with your IAA email and password.'
                : 'Register with your student registration number.'}
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    autoComplete="email"
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete="current-password"
                    className="w-full min-h-[48px] pl-10 pr-11 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetError('');
                      setForgotOpen(true);
                    }}
                    className="text-xs font-medium text-[#0B4EA2] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] disabled:bg-slate-300 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  {loading ? 'Signing in...' : 'Login'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                />
                <input
                  type="text"
                  required
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  placeholder="Registration Number (e.g. BCS-01-0312-2025)"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={programmeId}
                    onChange={(e) => setProgrammeId(e.target.value)}
                    className="col-span-2 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                  >
                    {db.programmes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} — {p.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(Number(e.target.value))}
                    className="min-h-[44px] px-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                  >
                    <option value={1}>Year 1</option>
                    <option value={2}>Year 2</option>
                    <option value={3}>Year 3</option>
                  </select>
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Student Email Address"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number (Optional)"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create Password (min. 6 characters)"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] disabled:bg-slate-300 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  {loading ? 'Creating account...' : 'Register Student Account'}
                </button>
              </form>
            )}

            <div className="mt-4 text-center text-xs text-slate-600">
              {mode === 'login' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                    className="font-semibold text-[#0B4EA2] hover:underline"
                  >
                    Register here
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="font-semibold text-[#0B4EA2] hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold text-slate-400 tracking-wider">OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* 3 Role Quick-Access Buttons matching attached screenshot */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickRole('student')}
                className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                Student
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickRole('admin')}
                className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#15803D] hover:bg-[#116530] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                Admin
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickRole('lecturer')}
                className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                Lecturer
              </button>
            </div>
            <p className="mt-2.5 text-[11px] text-center text-slate-400">
              Tap a role above for instant demo access (password: <span className="font-mono">password123</span>)
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        subtitle="Update your password for any registered IAA email address."
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          {resetError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {resetError}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@student.iaa.ac.tz"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={resetNewPass}
              onChange={(e) => setResetNewPass(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resetBusy}
              className="min-h-[42px] px-5 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-sm font-semibold"
            >
              {resetBusy ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
