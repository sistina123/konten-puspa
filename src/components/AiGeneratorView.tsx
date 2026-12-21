import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  Loader2,
  Quote,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import DailyRecommendationsSection from './DailyRecommendationsSection';
import {
  CONTENT_GOALS,
  CONTENT_PLATFORMS,
  type ContentGoal,
  type DailyRecommendation,
  type DailyRecommendationBundle,
  type GeneratedIdea,
} from '../types/content';
import { generateId } from '../utils/storage';

interface AiGeneratorViewProps {
  results: GeneratedIdea[];
  onUpdateResults: (next: GeneratedIdea[]) => void;
  onSaveIdea: (idea: GeneratedIdea) => string; // returns created ContentItem id
  onSaveAllIdeas: (ideas: GeneratedIdea[]) => void;
  dailyBundle: DailyRecommendationBundle | null;
  dailyLoading: boolean;
  dailyError: string | null;
  onRefreshDaily: () => void;
  onSaveDailyRec: (rec: DailyRecommendation) => void;
  onScheduleDailyRec: (rec: DailyRecommendation) => void;
}

const IDEA_COUNT_OPTIONS = [3, 5, 6, 8, 10];

export default function AiGeneratorView({
  results,
  onUpdateResults,
  onSaveIdea,
  onSaveAllIdeas,
  dailyBundle,
  dailyLoading,
  dailyError,
  onRefreshDaily,
  onSaveDailyRec,
  onScheduleDailyRec,
}: AiGeneratorViewProps) {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [platform, setPlatform] = useState(CONTENT_PLATFORMS[0]);
  const [goal, setGoal] = useState<ContentGoal>('Edukasi');
  const [count, setCount] = useState(5);

  const [formErrors, setFormErrors] = useState<{ topic?: string; audience?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const unsavedResults = results.filter((r) => !r.savedItemId);

  const runGeneration = async () => {
    setApiError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          audience: audience.trim(),
          platform,
          goal,
          count,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ideas?: Array<{
          title: string;
          concept: string;
          description: string;
          recommendedFormat: string;
          recommendedPlatform: string;
          hook: string;
        }>;
        error?: string;
      };

      if (!response.ok) {
        setApiError(
          payload.error ||
            'Tidak dapat menghasilkan ide konten saat ini. Silakan periksa konfigurasi API dan coba lagi.',
        );
        return;
      }

      if (!Array.isArray(payload.ideas) || payload.ideas.length === 0) {
        setApiError(
          'Layanan AI tidak mengembalikan daftar ide. Silakan coba dengan topik yang lebih spesifik.',
        );
        return;
      }

      const mapped: GeneratedIdea[] = payload.ideas.map((item) => ({
        tempId: generateId('ai'),
        title: item.title,
        concept: item.concept,
        description: item.description,
        recommendedFormat: item.recommendedFormat,
        recommendedPlatform: item.recommendedPlatform || platform,
        hook: item.hook,
        topic: topic.trim(),
        audience: audience.trim(),
        goal,
      }));

      onUpdateResults(mapped);
    } catch {
      setApiError(
        'Gagal terhubung ke server untuk memanggil Gemini API. Pastikan koneksi jaringan stabil dan server aktif.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: { topic?: string; audience?: string } = {};

    if (topic.trim().length < 3) {
      errors.topic = 'Masukkan topik utama minimal 3 karakter.';
    }
    if (audience.trim().length < 2) {
      errors.audience = 'Masukkan target audiens agar hasil lebih relevan.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    void runGeneration();
  };

  const handleSaveOne = (idea: GeneratedIdea) => {
    if (idea.savedItemId) return;
    const savedId = onSaveIdea(idea);
    onUpdateResults(
      results.map((item) =>
        item.tempId === idea.tempId ? { ...item, savedItemId: savedId } : item,
      ),
    );
  };

  const handleSaveAll = () => {
    if (unsavedResults.length === 0) return;
    onSaveAllIdeas(unsavedResults);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
      {/* Left Input Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-4 xl:sticky xl:top-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shrink-0">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Pengaturan Ide AI
            </h2>
            <p className="text-xs text-slate-500">
              Ditenagai Gemini API untuk variasi sudut pandang segar
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="ai-topic"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Topik Utama <span className="text-red-500">*</span>
            </label>
            <textarea
              id="ai-topic"
              rows={3}
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                if (formErrors.topic) setFormErrors((p) => ({ ...p, topic: undefined }));
              }}
              placeholder="Contoh: Tips produktivitas kerja jarak jauh untuk tim kecil"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {formErrors.topic && (
              <p className="mt-1 text-xs font-medium text-red-600">{formErrors.topic}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="ai-audience"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Target Audiens <span className="text-red-500">*</span>
            </label>
            <input
              id="ai-audience"
              type="text"
              value={audience}
              onChange={(e) => {
                setAudience(e.target.value);
                if (formErrors.audience) {
                  setFormErrors((p) => ({ ...p, audience: undefined }));
                }
              }}
              placeholder="Contoh: Pemilik UMKM & profesional muda usia 25–35"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {formErrors.audience && (
              <p className="mt-1 text-xs font-medium text-red-600">{formErrors.audience}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="ai-platform"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Platform Publikasi
            </label>
            <select
              id="ai-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              {CONTENT_PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value="Lintas Platform">Lintas Platform (Beragam)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ai-goal"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Tujuan Konten
              </label>
              <select
                id="ai-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value as ContentGoal)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {CONTENT_GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ai-count"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Jumlah Ide
              </label>
              <select
                id="ai-count"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {IDEA_COUNT_OPTIONS.map((num) => (
                  <option key={num} value={num}>
                    {num} ide
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menghasilkan Ide...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Ideas
              </>
            )}
          </button>
        </form>
      </section>

      {/* Right Results Area */}
      <section className="xl:col-span-8 space-y-4">
        {/* Informative API Error Banner (never fakes results) */}
        {apiError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50/80 p-5"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 text-red-600 shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-red-900">
                  Gagal Menghasilkan Ide dari Gemini API
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-red-800">
                  {apiError}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isLoading || topic.trim().length < 3 || audience.trim().length < 2}
                    onClick={() => void runGeneration()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Coba Lagi
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Header */}
        {results.length > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Hasil Ide Konten ({results.length})
              </h3>
              <p className="text-xs text-slate-500">
                {results[0].topic} · {results[0].goal} · {results[0].audience}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {unsavedResults.length > 0 && (
                <button
                  type="button"
                  onClick={handleSaveAll}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Simpan Semua ({unsavedResults.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => onUpdateResults([])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Bersihkan
              </button>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: Math.min(count, 4) }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="h-3 w-1/3 rounded bg-slate-200" />
                <div className="h-5 w-4/5 rounded bg-slate-200" />
                <div className="space-y-1.5 pt-1">
                  <div className="h-3 w-full rounded bg-slate-100" />
                  <div className="h-3 w-5/6 rounded bg-slate-100" />
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
                <div className="h-14 rounded-xl bg-slate-50" />
                <div className="h-9 w-full rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && results.length === 0 && !apiError && (
          <div className="space-y-4">
            <DailyRecommendationsSection
              bundle={dailyBundle}
              isLoading={dailyLoading}
              error={dailyError}
              onRefresh={onRefreshDaily}
              onSaveRecommendation={onSaveDailyRec}
              onScheduleRecommendation={onScheduleDailyRec}
              compact
            />

            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-800">
                Ingin ide dengan topik khusus?
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                Isi topik utama, target audiens, platform, dan tujuan konten di panel kiri, lalu tekan{' '}
                <span className="font-medium text-slate-700">Generate Ideas</span>.
              </p>
            </div>
          </div>
        )}

        {/* Generated Cards */}
        {!isLoading && results.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {results.map((idea, index) => {
              const isSaved = Boolean(idea.savedItemId);
              return (
                <article
                  key={idea.tempId}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {String(index + 1).padStart(2, '0')} · {idea.recommendedPlatform} ·{' '}
                      {idea.recommendedFormat}
                    </span>
                    <span className="font-medium text-blue-700 shrink-0">{idea.goal}</span>
                  </div>

                  <h4 className="mt-2 font-display text-[15px] font-semibold leading-snug text-slate-900">
                    {idea.title}
                  </h4>

                  <div className="mt-3 space-y-2.5 text-sm">
                    <div>
                      <p className="text-xs font-medium text-slate-400">Konsep Konten</p>
                      <p className="mt-0.5 leading-relaxed text-slate-700">{idea.concept}</p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">Deskripsi</p>
                      <p className="mt-0.5 leading-relaxed text-slate-600">
                        {idea.description}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Quote className="h-3.5 w-3.5 text-blue-600" />
                        Contoh Hook / Pembuka
                      </p>
                      <p className="mt-1 text-sm italic leading-relaxed text-slate-800">
                        &ldquo;{idea.hook}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      disabled={isSaved}
                      onClick={() => handleSaveOne(idea)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isSaved
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default'
                          : 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-4 w-4" />
                          Tersimpan di Bank Ide
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-4 w-4" />
                          Simpan ke Bank Ide
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
