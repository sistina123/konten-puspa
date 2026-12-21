import { useMemo, useState } from 'react';
import type { DragEvent } from 'react';
import {
  CalendarDays,
  Columns3,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CONTENT_PLATFORMS,
  CONTENT_STATUSES,
  STATUS_STYLES,
  type ContentItem,
  type ContentStatus,
} from '../types/content';
import { formatShortDate, formatTime } from '../utils/date';

interface StatusTrackerViewProps {
  items: ContentItem[];
  onStatusChange: (id: string, nextStatus: ContentStatus) => void;
  onAddInStatus: (status: ContentStatus) => void;
  onSelectItem: (item: ContentItem) => void;
  onEditItem: (item: ContentItem) => void;
  onDeleteItem: (item: ContentItem) => void;
}

export default function StatusTrackerView({
  items,
  onStatusChange,
  onAddInStatus,
  onSelectItem,
  onEditItem,
  onDeleteItem,
}: StatusTrackerViewProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<ContentStatus | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (platformFilter !== 'all' && item.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, platformFilter]);

  const handleDragStart = (e: DragEvent<HTMLElement>, id: string) => {
    setDraggingId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: DragEvent<HTMLElement>, status: ContentStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStatus !== status) {
      setDragOverStatus(status);
    }
  };

  const handleDrop = (e: DragEvent<HTMLElement>, targetStatus: ContentStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggingId;
    setDragOverStatus(null);
    setDraggingId(null);
    if (!id) return;
    const item = items.find((i) => i.id === id);
    if (item && item.status !== targetStatus) {
      onStatusChange(id, targetStatus);
    }
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverStatus(null);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari konten..."
              aria-label="Cari konten di tracker"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter platform tracker"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          >
            <option value="all">Semua Platform</option>
            {CONTENT_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'kanban'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Tabel
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-3">
          <div className="grid min-w-[1220px] grid-cols-5 gap-4 items-start">
            {CONTENT_STATUSES.map((status) => {
              const style = STATUS_STYLES[status];
              const columnItems = filteredItems.filter((item) => item.status === status);
              const isDropTarget = dragOverStatus === status;

              return (
                <div
                  key={status}
                  onDragOver={(e) => handleDragOver(e, status)}
                  onDragLeave={() => setDragOverStatus((prev) => (prev === status ? null : prev))}
                  onDrop={(e) => handleDrop(e, status)}
                  className={`flex min-h-[420px] flex-col rounded-2xl border transition-colors ${
                    isDropTarget
                      ? 'border-blue-400 bg-blue-50/40'
                      : 'border-slate-200 bg-slate-100/70'
                  }`}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-slate-200/80">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`h-2.5 w-2.5 rounded-sm shrink-0 ${style.headerAccentClass}`}
                        aria-hidden="true"
                      />
                      <h3 className="truncate font-display text-xs font-semibold text-slate-800">
                        {status}
                      </h3>
                      <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                        {columnItems.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddInStatus(status)}
                      aria-label={`Tambah konten di status ${status}`}
                      className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white hover:text-blue-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Cards */}
                  <div className="flex flex-1 flex-col gap-2.5 p-2.5">
                    {columnItems.length === 0 ? (
                      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/70 p-4 text-center text-xs text-slate-400">
                        Seret kartu ke sini atau tekan +
                      </div>
                    ) : (
                      columnItems.map((item) => (
                        <article
                          key={item.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, item.id)}
                          onDragEnd={handleDragEnd}
                          className={`cursor-grab rounded-xl border border-slate-200 bg-white p-3.5 transition-all active:cursor-grabbing ${
                            draggingId === item.id ? 'opacity-50 scale-[0.98]' : 'hover:border-slate-300'
                          }`}
                        >
                          <p className="text-[11px] text-slate-500 truncate">
                            {item.platform} · {item.format}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectItem(item)}
                            className="mt-1.5 block w-full text-left font-display text-sm font-semibold leading-snug text-slate-900 hover:text-blue-700 line-clamp-2"
                          >
                            {item.title}
                          </button>

                          {item.publicationDate && (
                            <p className="mt-2 flex items-center gap-1 font-mono text-[11px] tabular-nums text-slate-500">
                              <CalendarDays className="h-3 w-3 shrink-0 text-slate-400" />
                              {formatShortDate(item.publicationDate)} ·{' '}
                              {formatTime(item.publicationTime)}
                            </p>
                          )}

                          <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2.5">
                            <select
                              value={item.status}
                              onChange={(e) =>
                                onStatusChange(item.id, e.target.value as ContentStatus)
                              }
                              aria-label={`Ubah status untuk ${item.title}`}
                              className="flex-1 min-w-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none"
                            >
                              {CONTENT_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => onEditItem(item)}
                              aria-label={`Edit ${item.title}`}
                              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3">Judul Konten</th>
                  <th className="px-4 py-3">Platform & Format</th>
                  <th className="px-4 py-3">Jadwal Publikasi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">
                      Tidak ada konten yang sesuai dengan pencarian atau filter saat ini.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const style = STATUS_STYLES[item.status];
                    return (
                      <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 max-w-xs">
                          <button
                            type="button"
                            onClick={() => onSelectItem(item)}
                            className="block w-full truncate text-left font-medium text-slate-900 hover:text-blue-700"
                          >
                            {item.title}
                          </button>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {item.category}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                          <p className="text-sm">{item.platform}</p>
                          <p className="text-xs text-slate-500">{item.format}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                          {item.publicationDate ? (
                            <>
                              <p>{formatShortDate(item.publicationDate)}</p>
                              <p className="text-slate-400">
                                {formatTime(item.publicationTime)}
                              </p>
                            </>
                          ) : (
                            <span className="font-sans text-slate-400">Belum dijadwalkan</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              onStatusChange(item.id, e.target.value as ContentStatus)
                            }
                            aria-label={`Ubah status ${item.title}`}
                            className={`rounded-lg border ${style.borderClass} ${style.bgClass} ${style.textClass} px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-600`}
                          >
                            {CONTENT_STATUSES.map((s) => (
                              <option key={s} value={s} className="bg-white text-slate-900">
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditItem(item)}
                              aria-label={`Edit ${item.title}`}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteItem(item)}
                              aria-label={`Hapus ${item.title}`}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
