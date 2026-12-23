import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  Megaphone,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { getNotificationsForUser } from '../services/database';
import { formatRelativeTime } from '../services/scheduler';
import type { NotificationCategory } from '../services/types';

type FilterTab = 'all' | 'unread' | 'updates' | 'announcements';

export function NotificationsPage() {
  const { db, currentUser, markNotificationRead, markAllNotificationsRead, clearNotifications } =
    useAuth();
  const [tab, setTab] = useState<FilterTab>('all');

  const allItems = useMemo(() => {
    if (!currentUser) return [];
    return getNotificationsForUser(db, currentUser.user);
  }, [db, currentUser]);

  const filtered = useMemo(() => {
    if (!currentUser) return [];
    return allItems.filter((item) => {
      if (tab === 'unread') return !item.readBy.includes(currentUser.user.id);
      if (tab === 'updates')
        return (
          item.category === 'update' ||
          item.category === 'room_change' ||
          item.category === 'cancellation' ||
          item.category === 'upcoming'
        );
      if (tab === 'announcements') return item.category === 'announcement';
      return true;
    });
  }, [allItems, tab, currentUser]);

  const getCategoryVisual = (category: NotificationCategory) => {
    switch (category) {
      case 'upcoming':
        return { bg: 'bg-[#0B4EA2] text-white', icon: <Info className="w-4 h-4" /> };
      case 'reminder':
        return { bg: 'bg-emerald-600 text-white', icon: <CheckCircle2 className="w-4 h-4" /> };
      case 'room_change':
      case 'update':
        return { bg: 'bg-amber-500 text-white', icon: <Bell className="w-4 h-4" /> };
      case 'cancellation':
        return { bg: 'bg-red-600 text-white', icon: <AlertTriangle className="w-4 h-4" /> };
      case 'announcement':
      default:
        return { bg: 'bg-violet-700 text-white', icon: <Megaphone className="w-4 h-4" /> };
    }
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'updates', label: 'Updates' },
              { id: 'announcements', label: 'Announcements' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTab(f.id)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                tab === f.id
                  ? 'bg-[#0B4EA2] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="min-h-[38px] px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4 text-[#0B4EA2]" />
            Mark all read
          </button>
          <button
            type="button"
            onClick={clearNotifications}
            className="hidden sm:flex min-h-[38px] px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-red-700 hover:bg-red-50 items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {/* Notification list matching attached screenshot */}
      <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <div className="text-sm font-semibold text-slate-700">No notifications here</div>
            <p className="text-xs text-slate-500 mt-1">
              Timetable updates, room changes, and IAA announcements will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const unread = !item.readBy.includes(currentUser.user.id);
              const visual = getCategoryVisual(item.category);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markNotificationRead(item.id)}
                  className={`w-full px-4 py-4 flex items-start gap-3.5 text-left transition-colors hover:bg-slate-50 ${
                    unread ? 'bg-[#F4F8FF]' : 'bg-white'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${visual.bg}`}
                  >
                    {visual.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-sm leading-snug ${
                          unread ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 shrink-0 tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
