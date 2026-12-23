import { useMemo, useState } from 'react';
import { Calendar, Edit3, MapPin, Plus, Search, Trash2, User } from 'lucide-react';
import { useAuth } from '../authentication/AuthContext';
import { TimetableEntryModal } from '../components/TimetableEntryModal';
import { hydrateTimetable } from '../services/database';
import { DAYS_OF_WEEK } from '../services/scheduler';
import type { DayOfWeek, TimetableEntryRecord } from '../services/types';

export function ManageTimetablePage() {
  const { db, deleteTimetableEntry } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntryRecord | null>(null);
  const [dayFilter, setDayFilter] = useState<DayOfWeek | 'All'>('All');
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const hydrated = useMemo(() => hydrateTimetable(db), [db]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hydrated.filter((entry) => {
      if (dayFilter !== 'All' && entry.dayOfWeek !== dayFilter) return false;
      if (!q) return true;
      return (
        entry.course?.name.toLowerCase().includes(q) ||
        entry.course?.code.toLowerCase().includes(q) ||
        entry.classroom?.name.toLowerCase().includes(q) ||
        entry.lecturerUser?.fullName.toLowerCase().includes(q) ||
        entry.programme?.code.toLowerCase().includes(q)
      );
    });
  }, [hydrated, dayFilter, query]);

  const openCreate = () => {
    setEditingEntry(null);
    setModalOpen(true);
  };

  const openEdit = (entry: TimetableEntryRecord) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-900">Manage Timetable</h3>
          <p className="text-xs text-slate-500">
            Create, edit, or remove sessions with automatic room, lecturer, and cohort conflict checks.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] px-4 rounded-xl bg-[#0B4EA2] hover:bg-[#083D82] text-white text-sm font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Timetable Entry
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by course, programme, lecturer, or room..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
          />
        </div>
        <select
          value={dayFilter}
          onChange={(e) => setDayFilter(e.target.value as DayOfWeek | 'All')}
          className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/25 focus:border-[#0B4EA2]"
        >
          <option value="All">All Days</option>
          {DAYS_OF_WEEK.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Table on Desktop / Cards on Mobile */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Calendar className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <div className="text-sm font-semibold text-slate-700">No timetable entries match</div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="py-3 px-4">Day &amp; Time</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Group</th>
                    <th className="py-3 px-4">Lecturer</th>
                    <th className="py-3 px-4">Room</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{entry.dayOfWeek}</div>
                        <div className="font-mono text-xs text-[#0B4EA2] tabular-nums">
                          {entry.startTime} – {entry.endTime}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{entry.course?.name}</div>
                        <div className="text-xs text-slate-500 font-mono">
                          {entry.course?.code} · {entry.sessionType}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs font-medium text-slate-700">
                        {entry.programme?.code} Year {entry.academicYear}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">
                        {entry.lecturerUser?.fullName}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold text-slate-800">
                        {entry.classroom?.name}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                            entry.status === 'Cancelled'
                              ? 'bg-red-50 text-red-700'
                              : entry.status === 'Rescheduled'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {entry.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === entry.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                deleteTimetableEntry(entry.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(entry)}
                              className="p-2 rounded-lg text-[#0B4EA2] hover:bg-[#E8F1FC]"
                              aria-label="Edit entry"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(entry.id)}
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                              aria-label="Delete entry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((entry) => (
                <div key={entry.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-bold text-[#0B4EA2] tabular-nums">
                        {entry.dayOfWeek} · {entry.startTime} – {entry.endTime}
                      </div>
                      <div className="font-display font-bold text-sm text-slate-900 mt-0.5">
                        {entry.course?.name}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                        entry.status === 'Cancelled'
                          ? 'bg-red-50 text-red-700'
                          : entry.status === 'Rescheduled'
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      {entry.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0B4EA2]" />
                      {entry.classroom?.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {entry.programme?.code} Y{entry.academicYear}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      {entry.lecturerUser?.fullName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      className="min-h-[38px] px-3 rounded-lg bg-[#E8F1FC] text-[#0B4EA2] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    {confirmDeleteId === entry.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            deleteTimetableEntry(entry.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[38px] px-3 rounded-lg bg-red-600 text-white text-xs font-semibold"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-600"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        className="min-h-[38px] px-3 rounded-lg bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <TimetableEntryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingEntry={editingEntry}
      />
    </div>
  );
}
