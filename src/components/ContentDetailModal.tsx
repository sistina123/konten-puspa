import { CalendarDays, Clock, Pencil, Trash2, Users, X } from 'lucide-react';
import {
  CONTENT_STATUSES,
  STATUS_STYLES,
  type ContentItem,
  type ContentStatus,
} from '../types/content';
import { formatFullDate, formatShortDate, formatTime } from '../utils/date';

interface ContentDetailModalProps {
  item: ContentItem | null;
  onClose: () => void;
  onEdit: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
  onStatusChange: (id: string, nextStatus: ContentStatus) => void;
}

export default function ContentDetailModal({
  item,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}: ContentDetailModalProps) {
  if (!item) return null;

  const statusStyle = STATUS_STYLES[item.status];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="content-detail-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] animate-fade-in"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl animate-fade-slide-up">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span>{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>{item.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{item.format}</span>
              {item.source === 'ai' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-600 font-medium">Dari AI Generator</span>
                </>
              )}
            </div>
            <h2
              id="content-detail-title"
              className="mt-1 font-display text-lg font-semibold leading-snug text-slate-900"
            >
              {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
            aria-label="Tutup detail"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Status & Schedule Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl bg-slate-50 p-4">
            <div>
              <label
                htmlFor="detail-status-select"
                className="mb-1.5 block text-xs font-medium text-slate-500"
              >
                Status Pengerjaan
              </label>
              <select
                id="detail-status-select"
                value={item.status}
                onChange={(e) => onStatusChange(item.id, e.target.value as ContentStatus)}
                className={`w-full rounded-lg border ${statusStyle.borderClass} ${statusStyle.bgClass} ${statusStyle.textClass} px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600`}
              >
                {CONTENT_STATUSES.map((s) => (
                  <option key={s} value={s} className="bg-white text-slate-900">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-center">
              <p className="text-xs font-medium text-slate-500">Jadwal Publikasi</p>
              <div className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900">
                <CalendarDays className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{formatFullDate(item.publicationDate)}</span>
              </div>
              {item.publicationDate && (
                <div className="mt-1 flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600">
                  <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>Pukul {formatTime(item.publicationTime)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">Deskripsi Konten</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
              {item.description}
            </p>
          </div>

          {/* Hook */}
          {item.hook && (
            <div className="rounded-xl bg-blue-50/70 p-4">
              <h3 className="text-xs font-semibold text-blue-700">Contoh Hook / Pembuka</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-800">
                &ldquo;{item.hook}&rdquo;
              </p>
            </div>
          )}

          {/* Audience */}
          {item.audience && (
            <div className="flex items-start gap-2.5 text-sm text-slate-700">
              <Users className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
              <div>
                <span className="font-medium text-slate-900">Target Audiens: </span>
                {item.audience}
              </div>
            </div>
          )}

          {/* Caption */}
          {item.caption && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Caption Konten</h3>
              <p className="mt-1.5 rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {item.caption}
              </p>
            </div>
          )}

          {/* Notes */}
          {item.notes && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Catatan Tambahan</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                {item.notes}
              </p>
            </div>
          )}

          <p className="border-t border-slate-100 pt-3 text-xs text-slate-400 font-mono tabular-nums">
            Dibuat pada {formatShortDate(item.createdAt.slice(0, 10))}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-6 py-3.5">
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 className="h-4 w-4" />
            Hapus
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Pencil className="h-4 w-4" />
              Edit Konten
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
