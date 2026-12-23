import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellPlus,
  BookOpen,
  Building2,
  Calendar,
  CalendarCog,
  FileSpreadsheet,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { IaaLogo } from '../assets/IaaLogo';
import { AvatarBadge } from '../assets/AvatarBadge';
import { ROLE_META } from '../styles/theme';
import type { AdminSection, AppScreen } from '../services/types';

interface AppShellProps {
  screen: AppScreen;
  adminSection: AdminSection;
  onNavigate: (screen: AppScreen, adminSection?: AdminSection) => void;
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({
  screen,
  adminSection,
  onNavigate,
  title,
  showBack,
  onBack,
  rightAction,
  children,
}: AppShellProps) {
  const { currentUser, unreadCount, logout, clearNotifications } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!currentUser) return null;
  const role = currentUser.user.role;
  const roleMeta = ROLE_META[role];

  const primaryTabs: { id: AppScreen; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'timetable', label: 'Schedule', icon: <Calendar className="w-5 h-5" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  const adminNavItems: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Admin Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'timetable', label: 'Manage Timetable', icon: <CalendarCog className="w-4 h-4" /> },
    { id: 'courses', label: 'Courses', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'lecturers', label: 'Lecturers', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'students', label: 'Students', icon: <Users className="w-4 h-4" /> },
    { id: 'classrooms', label: 'Classrooms', icon: <Building2 className="w-4 h-4" /> },
    { id: 'programmes', label: 'Programmes & Terms', icon: <Calendar className="w-4 h-4" /> },
    { id: 'publish', label: 'Publish Updates', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports & Export', icon: <FileSpreadsheet className="w-4 h-4" /> },
  ];

  const handleNavClick = (nextScreen: AppScreen, nextAdminSection?: AdminSection) => {
    setDrawerOpen(false);
    onNavigate(nextScreen, nextAdminSection);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-slate-200/80 z-30 no-print">
        <div className="bg-[#0B4EA2] px-5 py-5 flex items-center gap-3">
          <IaaLogo variant="light" size="sm" showWordmark={false} />
          <div className="min-w-0">
            <div className="font-display font-bold text-base text-white leading-tight truncate">
              IAA Time Table
            </div>
            <div className="text-[11px] text-blue-200 truncate">Arusha Campus Portal</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">Main</div>
          {primaryTabs.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full min-h-[42px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#E8F1FC] text-[#0B4EA2] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span className="flex-1 text-left truncate">
                  {item.id === 'timetable' ? 'Timetable' : item.label}
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#0B4EA2] text-white text-[11px] font-bold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handleNavClick('reminders')}
            className={`w-full min-h-[42px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
              screen === 'reminders'
                ? 'bg-[#E8F1FC] text-[#0B4EA2] font-semibold'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BellPlus className="w-5 h-5" />
            <span className="flex-1 text-left truncate">Reminders</span>
          </button>

          {role === 'admin' && (
            <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
              <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">
                Administration
              </div>
              {adminNavItems.map((item) => {
                const active = screen === 'admin' && adminSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick('admin', item.id)}
                    className={`w-full min-h-[40px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 mb-2">
            <AvatarBadge initials={currentUser.user.avatarInitials} role={role} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {currentUser.user.fullName}
              </div>
              <div className={`text-[11px] font-medium ${roleMeta.textClass}`}>
                {roleMeta.label}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full min-h-[40px] px-3 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Top App Bar (compact 56px, IAA Blue on mobile matching screenshot) */}
        <header className="sticky top-0 z-20 h-14 bg-[#0B4EA2] lg:bg-white lg:border-b lg:border-slate-200/80 text-white lg:text-slate-900 px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-3 pt-safe no-print">
          <div className="flex items-center gap-1 min-w-0">
            {showBack ? (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl hover:bg-white/10 lg:hover:bg-slate-100 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl hover:bg-white/10 transition-colors"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <h1 className="font-display font-bold text-base sm:text-lg truncate lg:text-slate-900">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {rightAction ? (
              rightAction
            ) : screen === 'notifications' ? (
              <button
                type="button"
                onClick={clearNotifications}
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl hover:bg-white/10 lg:hover:bg-slate-100 transition-colors"
                aria-label="Clear notifications"
                title="Clear notifications"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="relative min-h-[44px] min-w-[44px] -mr-1 flex items-center justify-center rounded-xl hover:bg-white/10 lg:hover:bg-slate-100 transition-colors"
                aria-label="Open notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Screen Body */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 sm:px-6 sm:py-6 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Fixed Bottom Navigation Bar (Mobile only, matching attached screenshot) */}
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe no-print"
          aria-label="Primary navigation"
        >
          <div className="grid grid-cols-4 h-16">
            {primaryTabs.map((item) => {
              const active = screen === item.id || (item.id === 'home' && screen === 'admin');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors ${
                    active ? 'text-[#0B4EA2]' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <div className="relative">
                    {item.icon}
                    {item.id === 'notifications' && unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </div>
                  <span className={`text-[11px] leading-none mt-0.5 ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Mobile Slide-Out Drawer (includes Admin Management menu) */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-slate-950/50 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl">
            <div className="bg-[#0B4EA2] px-5 py-5 text-white flex items-start justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarBadge initials={currentUser.user.avatarInitials} role={role} size="sm" />
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm truncate">
                    {currentUser.user.fullName}
                  </div>
                  <div className="text-xs text-blue-200">{roleMeta.label}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 -mr-1.5 rounded-lg hover:bg-white/15"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {primaryTabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium ${
                    screen === item.id ? 'bg-[#E8F1FC] text-[#0B4EA2] font-semibold' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.id === 'timetable' ? 'Timetable' : item.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('reminders')}
                className={`w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium ${
                  screen === 'reminders' ? 'bg-[#E8F1FC] text-[#0B4EA2] font-semibold' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <BellPlus className="w-5 h-5" />
                <span>Add Reminder</span>
              </button>

              {role === 'admin' && (
                <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
                  <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">
                    Admin Management
                  </div>
                  {adminNavItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick('admin', item.id)}
                      className={`w-full min-h-[42px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium ${
                        screen === 'admin' && adminSection === item.id
                          ? 'bg-emerald-50 text-emerald-800 font-semibold'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  logout();
                }}
                className="w-full min-h-[44px] px-3 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 flex items-center gap-2.5"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
