import { useCallback, useState } from 'react';
import { AuthProvider, useAuth } from './authentication/AuthContext';
import { AppShell } from './navigation/AppShell';
import { Toast } from './components/Toast';
import { SplashPage } from './pages/SplashPage';
import { LoginPage } from './pages/LoginPage';
import { TimetablePage } from './pages/TimetablePage';
import { AddReminderPage } from './pages/AddReminderPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { StudentDashboard } from './dashboards/StudentDashboard';
import { LecturerDashboard } from './dashboards/LecturerDashboard';
import { AdminDashboard } from './dashboards/AdminDashboard';
import type { AdminSection, AppScreen } from './services/types';

function AppRouter() {
  const { currentUser } = useAuth();
  const [splashDone, setSplashDone] = useState(false);
  const [screen, setScreen] = useState<AppScreen>('home');
  const [adminSection, setAdminSection] = useState<AdminSection>('overview');
  const [reminderCourseId, setReminderCourseId] = useState<string | undefined>(undefined);

  const handleNavigate = useCallback((next: AppScreen, nextAdminSection?: AdminSection) => {
    if (next === 'reminders') {
      setReminderCourseId(undefined);
    }
    if (nextAdminSection) {
      setAdminSection(nextAdminSection);
    }
    setScreen(next);
  }, []);

  const handleOpenReminderForCourse = useCallback((courseId: string) => {
    setReminderCourseId(courseId);
    setScreen('reminders');
  }, []);

  if (!splashDone) {
    return <SplashPage onFinish={() => setSplashDone(true)} />;
  }

  if (!currentUser) {
    return (
      <LoginPage
        onSuccess={(role) => {
          if (role === 'admin') {
            setScreen('admin');
            setAdminSection('overview');
          } else {
            setScreen('home');
          }
        }}
      />
    );
  }

  const role = currentUser.user.role;
  const activeScreen: AppScreen =
    screen === 'home' && role === 'admin' ? 'admin' : screen;

  const getTitle = (): string => {
    switch (activeScreen) {
      case 'timetable':
        return 'IAA Time Table';
      case 'reminders':
        return 'Add Reminder';
      case 'notifications':
        return 'Notifications';
      case 'profile':
        return 'Profile';
      case 'admin':
        return 'Admin Dashboard';
      case 'home':
      default:
        return role === 'lecturer' ? 'Lecturer Portal' : 'IAA Time Table';
    }
  };

  return (
    <AppShell
      screen={activeScreen}
      adminSection={adminSection}
      onNavigate={handleNavigate}
      title={getTitle()}
      showBack={activeScreen === 'reminders'}
      onBack={() => setScreen(role === 'admin' ? 'admin' : 'home')}
    >
      {activeScreen === 'home' && role === 'student' && (
        <StudentDashboard
          onNavigate={handleNavigate}
          onOpenReminderForCourse={handleOpenReminderForCourse}
        />
      )}
      {activeScreen === 'home' && role === 'lecturer' && (
        <LecturerDashboard onNavigate={handleNavigate} />
      )}
      {activeScreen === 'admin' && (
        <AdminDashboard section={adminSection} onSectionChange={setAdminSection} />
      )}
      {activeScreen === 'timetable' && (
        <TimetablePage onOpenReminderForCourse={handleOpenReminderForCourse} />
      )}
      {activeScreen === 'reminders' && (
        <AddReminderPage preselectedCourseId={reminderCourseId} />
      )}
      {activeScreen === 'notifications' && <NotificationsPage />}
      {activeScreen === 'profile' && <ProfilePage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toast />
      <AppRouter />
    </AuthProvider>
  );
}
