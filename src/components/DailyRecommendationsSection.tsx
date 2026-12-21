import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  CalendarPlus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { DailyRecommendation, DailyRecommendationBundle } from '../types/content';
import { formatFullDate, formatRelativeTime, toDateKey } from '../utils/date';

interface DailyRecommendationsSectionProps {
  bundle: DailyRecommendationBundle | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSaveRecommendation: (rec: DailyRecommendation) => void;
  onScheduleRecommendation: (rec: DailyRecommendation) => void;
  compact?: boolean;
}

export default function DailyRecommendationsSection({
  bundle,
  isLoading,
  error,
  onRefresh,
  onSaveRecommendation,
  onScheduleRecommendation,
  compact = false,
}: DailyRecommendationsSectionProps) {
  const todayKey = toDateKey(new Date());
  const displayDate = formatFullDate(bundle?.dateKey || todayKey);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Rekomendasi Ide Harian
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {displayDate}
              {bundle?.theme ? (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">{bundle.theme}</span>
                </>
              ) : null}
              {bundle?.generatedAt ? (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>Diperbarui {formatRelativeTime(bundle.generatedAt)}</span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={onRefresh}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap self-start"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Menyiapkan...' : 'Perbarui Ide'}
        </button>
      </div>

      {/* Error State */}
      {error && !isLoading && (
        <div
          role="alert"
          className="mt-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-600" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 self-start sm:self-auto whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className={`mt-5 grid grid-cols-1 gap-4 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-3'}`}>
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
            >
              <div className="h-3 w-1/2 rounded bg-slate-200" />
              <div className="h-4 w-5/6 rounded bg-slate-200" />
              <div className="space-y-1.5">
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-4/5 rounded bg-slate-100" />
              </div>
              <div className="h-8 w-full rounded-lg bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {/* Recommendations Grid */}
      {!isLoading && bundle && bundle.items.length > 0 && (
        <div className={`mt-5 grid grid-cols-1 gap-4 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-3'}`}>
          {bundle.items.map((rec) => {
            const isSaved = Boolean(rec.savedItemId);
            return (
              <article
                key={rec.tempId}
                className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/40 p-4 transition-colors hover:border-slate-300 hover:bg-white"
              >
                <p className="text-[11px] text-slate-500 truncate">
                  {rec.recommendedPlatform} · {rec.recommendedFormat} · {rec.category}
                </p>

                <h4 className="mt-1.5 font-display text-sm font-semibold leading-snug text-slate-900">
                  {rec.title}
                </h4>

                <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-3">
                  {rec.description}
                </p>

                {rec.hook && (
                  <p className="mt-2.5 text-xs italic leading-relaxed text-slate-700 line-clamp-2">
                    &ldquo;{rec.hook}&rdquo;
                  </p>
                )}

                {rec.reason && (
                  <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
                    <span className="font-medium text-slate-600">Alasan hari ini:</span>{' '}
                    {rec.reason}
                  </p>
                )}

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={isSaved}
                    onClick={() => onSaveRecommendation(rec)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSaved
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
                        Tersimpan
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5 shrink-0" />
                        Simpan Ide
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onScheduleRecommendation(rec)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 shrink-0" />
                    Jadwalkan
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Empty idle state before first generation */}
      {!isLoading && !error && (!bundle || bundle.items.length === 0) && (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            Rekomendasi harian belum tersedia
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tekan tombol Perbarui Ide untuk menghasilkan 3 ide konten untuk hari ini.
          </p>
        </div>
      )}
    </section>
  );
}
