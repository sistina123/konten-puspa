import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileEdit,
  Lightbulb,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import DailyRecommendationsSection from './DailyRecommendationsSection';
import {
  CONTENT_STATUSES,
  STATUS_STYLES,
  type ActivityItem,
  type ContentItem,
  type DailyRecommendation,
  type DailyRecommendationBundle,
  type NavSection,
} from '../types/content';
import {
  formatRelativeTime,
  formatShortDate,
  formatTime,
  getDateTimeSortValue,
  toDateKey,
} from '../utils/date';
import { summarizeEmptyDates } from '../utils/scheduler';

interface DashboardViewProps {
  items: ContentItem[];
  activities: ActivityItem[];
  dailyBundle: DailyRecommendationBundle | null;
  dailyLoading: boolean;
  dailyError: string | null;
  onRefreshDaily: () => void;
  onSaveDailyRec: (rec: DailyRecommendation) => void;
  onScheduleDailyRec: (rec: DailyRecommendation) => void;
  onOpenAutoSchedule: () => void;
  onNavigate: (section: NavSection) => void;
  onOpenNewIdea: () => void;
  onSelectItem: (item: ContentItem) => void;
  onOpenSchedule: () => void;
}

export default function DashboardView({
  items,
  activities,
  dailyBundle,
  dailyLoading,
  dailyError,
  onRefreshDaily,
  onSaveDailyRec,
  onScheduleDailyRec,
  onOpenAutoSchedule,
  onNavigate,
  onOpenNewIdea,
  onSelectItem,
  onOpenSchedule,
}: DashboardViewProps) {
  const totalCount = items.length;
  const inProgressCount = items.filter(
    (item) => item.status === 'Draft' || item.status === 'Dalam Produksi',
  ).length;
  const readyCount = items.filter((item) => item.status === 'Siap Publikasi').length;
  const publishedCount = items.filter(
    (item) => item.status === 'Sudah Dipublikasikan',
  ).length;

  const todayKey = toDateKey(new Date());
  const upcomingItems = items
    .filter(
      (item) =>
        item.publicationDate &&
        item.publicationDate >= todayKey &&
        item.status !== 'Sudah Dipublikasikan',
    )
    .sort(
      (a, b) =>
        getDateTimeSortValue(a.publicationDate, a.publicationTime) -
        getDateTimeSortValue(b.publicationDate, b.publicationTime),
    )
    .slice(0, 6);

  const statusBreakdown = CONTENT_STATUSES.map((status) => ({
    status,
    count: items.filter((item) => item.status === status).length,
    style: STATUS_STYLES[status],
  }));

  const unscheduledCount = items.filter(
    (item) => !item.publicationDate && item.status !== 'Sudah Dipublikasikan',
  ).length;
  const emptyDateSummary = summarizeEmptyDates(items, 14);

  const stats = [
    {
      label: 'Total Ide Konten',
      value: totalCount,
      sublabel: `${items.filter((i) => i.status === 'Ide').length} masih tahap ide`,
      icon: Lightbulb,
      target: 'ideas' as NavSection,
    },
    {
      label: 'Dalam Proses',
      value: inProgressCount,
      sublabel: 'Draft & dalam produksi',
      icon: FileEdit,
      target: 'tracker' as NavSection,
    },
    {
      label: 'Siap Publikasi',
      value: readyCount,
      sublabel: 'Menunggu waktu tayang',
      icon: Send,
      target: 'calendar' as NavSection,
    },
    {
      label: 'Sudah Dipublikasikan',
      value: publishedCount,
      sublabel: 'Selesai dipublikasikan',
      icon: CheckCircle2,
      target: 'tracker' as NavSection,
    },
  ];

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'ai_saved':
        return <Sparkles className="h-4 w-4 text-blue-600" />;
      case 'scheduled':
        return <CalendarDays className="h-4 w-4 text-sky-600" />;
      case 'deleted':
        return <Trash2 className="h-4 w-4 text-red-500" />;
      case 'status_changed':
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      default:
        return <FileEdit className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome / Quick Action Strip */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
            Ringkasan Editorial
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Pantau seluruh ide konten, progres pengerjaan, dan jadwal publikasi tim dalam satu tempat.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ai-generator')}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            Generate dengan AI
          </button>
          <button
            type="button"
            onClick={onOpenNewIdea}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Tambah Ide
          </button>
        </div>
      </div>

      {/* 4 Dynamic KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigate(stat.target)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-600">{stat.label}</span>
                <Icon className="h-4.5 w-4.5 text-slate-400 transition-colors group-hover:text-blue-600" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {stat.value}
                </span>
                <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </div>
              <p className="mt-1.5 text-xs text-slate-500">{stat.sublabel}</p>
            </button>
          );
        })}
      </div>

      {/* Daily Auto-Generated Content Recommendations */}
      <DailyRecommendationsSection
        bundle={dailyBundle}
        isLoading={dailyLoading}
        error={dailyError}
        onRefresh={onRefreshDaily}
        onSaveRecommendation={onSaveDailyRec}
        onScheduleRecommendation={onScheduleDailyRec}
      />

      {/* Smart Empty-Date Scheduling Suggestion Strip */}
      <section className="flex flex-col gap-4 rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 border border-blue-100">
            <CalendarClock className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Optimalkan Tanggal Kalender yang Masih Kosong
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Tersedia{' '}
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {emptyDateSummary.totalEmptyDates}
              </span>{' '}
              tanggal kosong dalam 14 hari ke depan dan{' '}
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {unscheduledCount}
              </span>{' '}
              ide siap dijadwalkan otomatis.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAutoSchedule}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap self-start sm:self-auto"
        >
          <CalendarClock className="h-3.5 w-3.5" />
          Rekomendasi Jadwal
        </button>
      </section>

      {/* Status Distribution Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Distribusi Status Konten
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Proporsi {totalCount} rencana konten berdasarkan tahapan pengerjaan
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            Buka Status Tracker →
          </button>
        </div>

        {/* Stacked progress bar */}
        <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          {totalCount > 0 &&
            statusBreakdown.map(({ status, count, style }) => {
              if (count === 0) return null;
              const widthPct = (count / totalCount) * 100;
              return (
                <div
                  key={status}
                  style={{ width: `${widthPct}%`, backgroundColor: style.barColor }}
                  title={`${status}: ${count}`}
                  className="h-full transition-all duration-300"
                />
              );
            })}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statusBreakdown.map(({ status, count, style }) => (
            <div key={status} className="flex items-center justify-between gap-2 py-1">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: style.barColor }}
                  aria-hidden="true"
                />
                <span className="truncate text-xs font-medium text-slate-600">
                  {status}
                </span>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                {count}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Main 2-column content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upcoming Scheduled Publications */}
        <section className="rounded-2xl border border-slate-200 bg-white lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Segera Dipublikasikan
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Konten terjadwal yang akan tayang dalam waktu dekat
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              Lihat Kalender
            </button>
          </div>

          {upcomingItems.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <CalendarDays className="h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-900">
                Belum ada jadwal tayang mendatang
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Jadwalkan ide dari Bank Ide agar tim tahu prioritas publikasi berikutnya.
              </p>
              <button
                type="button"
                onClick={onOpenSchedule}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Tambah Jadwal
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingItems.map((item) => {
                const style = STATUS_STYLES[item.status];
                const isDueToday = item.publicationDate === todayKey;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="flex w-full items-start justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50 focus:outline-none focus-visible:bg-blue-50/50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span>{item.platform}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.format}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-medium ${
                              isDueToday ? 'text-blue-700' : style.textClass
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p
                          className={`text-xs font-medium ${
                            isDueToday ? 'text-blue-700' : 'text-slate-700'
                          }`}
                        >
                          {isDueToday ? 'Hari Ini' : formatShortDate(item.publicationDate)}
                        </p>
                        <p className="mt-0.5 flex items-center justify-end gap-1 font-mono text-xs tabular-nums text-slate-500">
                          <Clock className="h-3 w-3" />
                          {formatTime(item.publicationTime)}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recent Content Activity */}
        <section className="rounded-2xl border border-slate-200 bg-white lg:col-span-5 flex flex-col">
          <div className="border-b border-slate-100 px-6 py-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Aktivitas Terbaru
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Riwayat perubahan dan penambahan konten
            </p>
          </div>

          {activities.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-700">Belum ada aktivitas</p>
              <p className="mt-1 text-xs text-slate-500">
                Setiap perubahan ide dan jadwal akan tercatat di sini.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activities.slice(0, 7).map((activity) => {
                const relatedItem = activity.contentId
                  ? items.find((i) => i.id === activity.contentId)
                  : undefined;

                return (
                  <li key={activity.id} className="px-6 py-3.5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50">
                        {getActivityIcon(activity.type)}
                      </span>
                      <div className="min-w-0 flex-1">
                        {relatedItem ? (
                          <button
                            type="button"
                            onClick={() => onSelectItem(relatedItem)}
                            className="block w-full truncate text-left text-sm font-medium text-slate-900 hover:text-blue-600"
                          >
                            {activity.title}
                          </button>
                        ) : (
                          <p className="truncate text-sm font-medium text-slate-900">
                            {activity.title}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs text-slate-500">{activity.detail}</p>
                        <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                          {formatRelativeTime(activity.timestamp)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
