import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  Lightbulb,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CONTENT_CATEGORIES,
  CONTENT_PLATFORMS,
  CONTENT_STATUSES,
  STATUS_STYLES,
  type ContentItem,
} from '../types/content';
import { formatShortDate, formatTime } from '../utils/date';

interface IdeaBankViewProps {
  items: ContentItem[];
  onAddIdea: () => void;
  onGoToAi: () => void;
  onSelectItem: (item: ContentItem) => void;
  onEditItem: (item: ContentItem) => void;
  onScheduleItem: (item: ContentItem) => void;
  onDeleteItem: (item: ContentItem) => void;
}

export default function IdeaBankView({
  items,
  onAddIdea,
  onGoToAi,
  onSelectItem,
  onEditItem,
  onScheduleItem,
  onDeleteItem,
}: IdeaBankViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const categoryOptions = useMemo(() => {
    const dynamic = new Set<string>(CONTENT_CATEGORIES);
    items.forEach((i) => {
      if (i.category) dynamic.add(i.category);
    });
    return Array.from(dynamic);
  }, [items]);

  const platformOptions = useMemo(() => {
    const dynamic = new Set<string>(CONTENT_PLATFORMS);
    items.forEach((i) => {
      if (i.platform) dynamic.add(i.platform);
    });
    return Array.from(dynamic);
  }, [items]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'all' ||
    platformFilter !== 'all' ||
    statusFilter !== 'all';

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items
      .filter((item) => {
        if (categoryFilter !== 'all' && item.category !== categoryFilter) {
          return false;
        }
        if (platformFilter !== 'all' && item.platform !== platformFilter) {
          return false;
        }
        if (statusFilter !== 'all' && item.status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.platform.toLowerCase().includes(q) ||
          item.format.toLowerCase().includes(q) ||
          (item.audience && item.audience.toLowerCase().includes(q)) ||
          (item.notes && item.notes.toLowerCase().includes(q))
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [items, searchQuery, categoryFilter, platformFilter, statusFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setPlatformFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar: Search + Filters + Add Button */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, deskripsi, audiens, atau catatan..."
              aria-label="Cari ide konten"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGoToAi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" />
              Ide dari AI
            </button>
            <button
              type="button"
              onClick={onAddIdea}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Tambah Ide
            </button>
          </div>
        </div>

        {/* Filter Row */}
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:flex-1 sm:max-w-2xl">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter kategori"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="all">Semua Kategori</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              aria-label="Filter platform"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="all">Semua Platform</option>
              {platformOptions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="all">Semua Status</option>
              {CONTENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 sm:ml-auto">
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              Menampilkan {filteredItems.length} dari {items.length} ide
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty States */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Lightbulb className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
            Bank Ide masih kosong
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Mulai kumpulkan gagasan konten secara manual atau gunakan AI Idea Generator untuk mendapatkan inspirasi segar.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onAddIdea}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Tambah Ide Pertama
            </button>
            <button
              type="button"
              onClick={onGoToAi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Sparkles className="h-4 w-4 text-blue-600" />
              Generate dengan AI
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <Search className="h-8 w-8 text-slate-300" />
          <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
            Tidak ada ide yang cocok
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Coba ubah kata kunci pencarian atau reset filter yang sedang aktif.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Semua Filter
          </button>
        </div>
      ) : (
        /* Card Grid */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const style = STATUS_STYLES[item.status];
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
              >
                <div className="flex flex-1 flex-col p-5">
                  {/* Quiet metadata + status label */}
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-slate-500 leading-relaxed min-w-0">
                      <span>{item.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.platform}</span>
                    </p>
                    <span
                      className={`shrink-0 rounded-md border ${style.borderClass} ${style.bgClass} ${style.textClass} px-2 py-0.5 text-[11px] font-medium whitespace-nowrap`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Title & description */}
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="mt-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    <h3 className="font-display text-[15px] font-semibold leading-snug text-slate-900 hover:text-blue-700 transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                  </button>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                    {item.description}
                  </p>

                  {/* Supporting unboxed metadata */}
                  <div className="mt-auto pt-4 space-y-1.5 text-xs text-slate-500">
                    <p className="truncate">
                      <span className="text-slate-400">Format:</span>{' '}
                      <span className="font-medium text-slate-700">{item.format}</span>
                      {item.source === 'ai' && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="font-medium text-blue-600">AI</span>
                        </>
                      )}
                    </p>
                    {item.audience && (
                      <p className="truncate">
                        <span className="text-slate-400">Audiens:</span>{' '}
                        <span className="text-slate-700">{item.audience}</span>
                      </p>
                    )}
                    <div className="flex items-center gap-1.5 pt-1">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {item.publicationDate ? (
                        <span className="font-mono text-[11px] tabular-nums text-slate-700">
                          {formatShortDate(item.publicationDate)} · {formatTime(item.publicationTime)}
                        </span>
                      ) : (
                        <span className="text-slate-400">Belum dijadwalkan</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-2.5 bg-slate-50/40 rounded-b-2xl">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onScheduleItem(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      {item.publicationDate ? 'Ubah Jadwal' : 'Jadwalkan'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item)}
                    aria-label={`Hapus ide ${item.title}`}
                    className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
