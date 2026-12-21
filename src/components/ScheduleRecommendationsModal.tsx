import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CalendarClock,
  Check,
  Clock,
  Sparkles,
  X,
} from 'lucide-react';
import {
  STATUS_STYLES,
  type ContentItem,
  type ScheduleRecommendation,
} from '../types/content';
import { formatFullDate } from '../utils/date';
import {
  buildScheduleRecommendations,
  getEmptyDates,
} from '../utils/scheduler';

interface ScheduleRecommendationsModalProps {
  open: boolean;
  items: ContentItem[];
  onClose: () => void;
  onApplySchedules: (
    assignments: Array<{ itemId: string; date: string; time: string }>,
  ) => void;
  onGoToAi: () => void;
}

const HORIZON_OPTIONS = [7, 14, 30];

export default function ScheduleRecommendationsModal({
  open,
  items,
  onClose,
  onApplySchedules,
  onGoToAi,
}: ScheduleRecommendationsModalProps) {
  const [horizonDays, setHorizonDays] = useState(14);
  const [weekdaysOnly, setWeekdaysOnly] = useState(false);
  const [recommendations, setRecommendations] = useState<ScheduleRecommendation[]>([]);

  const unscheduledCount = useMemo(
    () =>
      items.filter(
        (item) => !item.publicationDate && item.status !== 'Sudah Dipublikasikan',
      ).length,
    [items],
  );

  const emptyDatesCount = useMemo(
    () => getEmptyDates(items, horizonDays, weekdaysOnly).length,
    [items, horizonDays, weekdaysOnly],
  );

  useEffect(() => {
    if (!open) return;
    setRecommendations(
      buildScheduleRecommendations(items, { horizonDays, weekdaysOnly }),
    );
  }, [open, items, horizonDays, weekdaysOnly]);

  if (!open) return null;

  const selectedRecs = recommendations.filter(
    (rec) => rec.selected && rec.recommendedDate && rec.recommendedTime,
  );

  const toggleSelect = (id: string) => {
    setRecommendations((prev) =>
      prev.map((rec) => (rec.id === id ? { ...rec, selected: !rec.selected } : rec)),
    );
  };

  const updateRecField = (
    id: string,
    field: 'recommendedDate' | 'recommendedTime',
    value: string,
  ) => {
    setRecommendations((prev) =>
      prev.map((rec) => (rec.id === id ? { ...rec, [field]: value } : rec)),
    );
  };

  const handleApplyOne = (rec: ScheduleRecommendation) => {
    if (!rec.recommendedDate || !rec.recommendedTime) return;
    onApplySchedules([
      {
        itemId: rec.itemId,
        date: rec.recommendedDate,
        time: rec.recommendedTime,
      },
    ]);
  };

  const handleApplyAll = () => {
    if (selectedRecs.length === 0) return;
    onApplySchedules(
      selectedRecs.map((rec) => ({
        itemId: rec.itemId,
        date: rec.recommendedDate,
        time: rec.recommendedTime,
      })),
    );
    onClose();
  };

  const allSelected =
    recommendations.length > 0 && recommendations.every((r) => r.selected);

  const toggleSelectAll = () => {
    const nextState = !allSelected;
    setRecommendations((prev) => prev.map((rec) => ({ ...rec, selected: nextState })));
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-rec-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] animate-fade-in"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl animate-fade-slide-up">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarClock className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="schedule-rec-title"
                className="font-display text-lg font-semibold text-slate-900"
              >
                Rekomendasi Jadwal Otomatis
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Mengisi tanggal kalender yang masih kosong berdasarkan prioritas status dan jam efektif platform.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
            aria-label="Tutup modal rekomendasi jadwal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="schedule-horizon"
                className="text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                Rentang:
              </label>
              <select
                id="schedule-horizon"
                value={horizonDays}
                onChange={(e) => setHorizonDays(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {HORIZON_OPTIONS.map((days) => (
                  <option key={days} value={days}>
                    {days} hari ke depan
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none">
              <input
                type="checkbox"
                checked={weekdaysOnly}
                onChange={(e) => setWeekdaysOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              Hanya hari kerja (Sen–Jum)
            </label>
          </div>

          <p className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
            <span className="font-semibold text-slate-800">{emptyDatesCount}</span> tanggal kosong ·{' '}
            <span className="font-semibold text-slate-800">{unscheduledCount}</span> ide belum terjadwal
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {unscheduledCount === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-14 text-center">
              <CalendarCheck2 className="h-8 w-8 text-emerald-500" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                Seluruh ide aktif sudah memiliki jadwal
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Tambahkan ide konten baru atau ambil inspirasi dari Rekomendasi Ide Harian / AI Generator untuk mengisi tanggal kosong lainnya.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToAi();
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Sparkles className="h-4 w-4" />
                Buat Ide dengan AI
              </button>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-14 text-center">
              <Clock className="h-8 w-8 text-slate-300" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                Tidak ada tanggal kosong dalam rentang ini
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Perluas rentang hari menjadi 30 hari ke depan atau nonaktifkan filter hari kerja untuk melihat slot tersedia.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="font-medium text-blue-600 hover:text-blue-700"
                >
                  {allSelected ? 'Batalkan pilihan semua' : 'Pilih semua rekomendasi'}
                </button>
                <span className="tabular-nums">
                  {selectedRecs.length} dari {recommendations.length} dipilih
                </span>
              </div>

              {recommendations.map((rec) => {
                const statusStyle = STATUS_STYLES[rec.status];
                return (
                  <div
                    key={rec.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      rec.selected
                        ? 'border-blue-200 bg-blue-50/20'
                        : 'border-slate-200 bg-white opacity-80'
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={rec.selected}
                          onChange={() => toggleSelect(rec.id)}
                          aria-label={`Pilih jadwal untuk ${rec.itemTitle}`}
                          className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span>{rec.platform}</span>
                            <span aria-hidden="true">·</span>
                            <span>{rec.format}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-medium ${statusStyle.textClass}`}>
                              {rec.status}
                            </span>
                          </div>
                          <p className="mt-1 font-display text-sm font-semibold text-slate-900">
                            {rec.itemTitle}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {formatFullDate(rec.recommendedDate)} — {rec.reason}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyOne(rec)}
                        className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 self-start whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Terapkan
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 pl-7">
                      <div>
                        <label
                          htmlFor={`rec-date-${rec.id}`}
                          className="sr-only"
                        >
                          Tanggal rekomendasi
                        </label>
                        <input
                          id={`rec-date-${rec.id}`}
                          type="date"
                          value={rec.recommendedDate}
                          onChange={(e) =>
                            updateRecField(rec.id, 'recommendedDate', e.target.value)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`rec-time-${rec.id}`}
                          className="sr-only"
                        >
                          Jam rekomendasi
                        </label>
                        <input
                          id={`rec-time-${rec.id}`}
                          type="time"
                          value={rec.recommendedTime}
                          onChange={(e) =>
                            updateRecField(rec.id, 'recommendedTime', e.target.value)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Tutup
          </button>
          {recommendations.length > 0 && (
            <button
              type="button"
              disabled={selectedRecs.length === 0}
              onClick={handleApplyAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CalendarCheck2 className="h-4 w-4" />
              Terapkan Terpilih ({selectedRecs.length})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
