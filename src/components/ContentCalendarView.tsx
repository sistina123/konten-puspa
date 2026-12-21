import { useMemo, useState } from 'react';
import {
  CalendarClock,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
} from 'lucide-react';
import {
  CONTENT_STATUSES,
  STATUS_STYLES,
  type ContentItem,
} from '../types/content';
import {
  WEEKDAY_HEADERS_ID,
  addDays,
  formatDayName,
  formatMonthYear,
  formatTime,
  formatWeekRange,
  getMonthGridDates,
  getWeekDates,
  isToday,
  toDateKey,
} from '../utils/date';

interface ContentCalendarViewProps {
  items: ContentItem[];
  onAddScheduleForDate: (dateKey: string) => void;
  onSelectItem: (item: ContentItem) => void;
  onScheduleExisting: (item: ContentItem) => void;
  onOpenAutoSchedule: () => void;
}

export default function ContentCalendarView({
  items,
  onAddScheduleForDate,
  onSelectItem,
  onScheduleExisting,
  onOpenAutoSchedule,
}: ContentCalendarViewProps) {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date());

  const scheduledByDate = useMemo(() => {
    const map = new Map<string, ContentItem[]>();
    items.forEach((item) => {
      if (!item.publicationDate) return;
      const list = map.get(item.publicationDate) ?? [];
      list.push(item);
      map.set(item.publicationDate, list);
    });
    map.forEach((list, key) => {
      list.sort((a, b) => (a.publicationTime || '23:59').localeCompare(b.publicationTime || '23:59'));
      map.set(key, list);
    });
    return map;
  }, [items]);

  const unscheduledItems = useMemo(
    () => items.filter((item) => !item.publicationDate),
    [items],
  );

  const monthDates = useMemo(
    () => getMonthGridDates(cursorDate.getFullYear(), cursorDate.getMonth()),
    [cursorDate],
  );

  const weekDates = useMemo(() => getWeekDates(cursorDate), [cursorDate]);

  const handlePrev = () => {
    if (viewMode === 'month') {
      setCursorDate(new Date(cursorDate.getFullYear(), cursorDate.getMonth() - 1, 1));
    } else {
      setCursorDate(addDays(cursorDate, -7));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCursorDate(new Date(cursorDate.getFullYear(), cursorDate.getMonth() + 1, 1));
    } else {
      setCursorDate(addDays(cursorDate, 7));
    }
  };

  const handleToday = () => {
    setCursorDate(new Date());
  };

  const periodLabel =
    viewMode === 'month' ? formatMonthYear(cursorDate) : formatWeekRange(cursorDate);

  return (
    <div className="space-y-5">
      {/* Calendar Header Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Period navigation */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={viewMode === 'month' ? 'Bulan sebelumnya' : 'Minggu sebelumnya'}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="rounded-md px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={viewMode === 'month' ? 'Bulan berikutnya' : 'Minggu berikutnya'}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {periodLabel}
            </h2>
          </div>

          {/* View Mode + Add Schedule */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setViewMode('month')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'month'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bulanan
              </button>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'week'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mingguan
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenAutoSchedule}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 whitespace-nowrap"
            >
              <CalendarClock className="h-4 w-4" />
              Jadwal Otomatis
            </button>

            <button
              type="button"
              onClick={() => onAddScheduleForDate(toDateKey(new Date()))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Tambah Jadwal
            </button>
          </div>
        </div>

        {/* Status Color Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
          {CONTENT_STATUSES.map((status) => {
            const style = STATUS_STYLES[status];
            return (
              <div key={status} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: style.barColor }}
                  aria-hidden="true"
                />
                <span>{status}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Calendar Body */}
      {viewMode === 'month' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <div className="min-w-[780px]">
              {/* Weekday Headers */}
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70">
                {WEEKDAY_HEADERS_ID.map((day) => (
                  <div
                    key={day}
                    className="px-3 py-2.5 text-center text-xs font-semibold text-slate-600"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Date Cells */}
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {monthDates.map((date) => {
                  const dateKey = toDateKey(date);
                  const inCurrentMonth = date.getMonth() === cursorDate.getMonth();
                  const todayHighlight = isToday(date);
                  const dayEvents = scheduledByDate.get(dateKey) ?? [];

                  return (
                    <div
                      key={dateKey}
                      onClick={() => onAddScheduleForDate(dateKey)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onAddScheduleForDate(dateKey);
                        }
                      }}
                      aria-label={`Tambah jadwal pada ${date.getDate()} ${formatMonthYear(date)}`}
                      className={`group flex min-h-[126px] cursor-pointer flex-col p-2 transition-colors hover:bg-blue-50/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                        inCurrentMonth ? 'bg-white' : 'bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 font-mono text-xs tabular-nums ${
                            todayHighlight
                              ? 'bg-blue-600 font-semibold text-white'
                              : inCurrentMonth
                                ? 'font-medium text-slate-700'
                                : 'text-slate-400'
                          }`}
                        >
                          {date.getDate()}
                        </span>
                        <span className="opacity-0 transition-opacity group-hover:opacity-100 text-blue-600">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <div className="mt-1.5 space-y-1.5">
                        {dayEvents.map((event) => {
                          const style = STATUS_STYLES[event.status];
                          return (
                            <button
                              key={event.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectItem(event);
                              }}
                              className={`block w-full rounded-lg border px-2 py-1.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${style.calendarClass}`}
                            >
                              <div className="flex items-center justify-between gap-1 font-mono text-[10px] tabular-nums opacity-80">
                                <span>{formatTime(event.publicationTime)}</span>
                                <span className="truncate font-sans">{event.platform}</span>
                              </div>
                              <p className="mt-0.5 truncate text-xs font-semibold leading-tight">
                                {event.title}
                              </p>
                              <p className="mt-0.5 truncate text-[10px] opacity-80">
                                {event.status}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Weekly View */
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[920px] grid-cols-7 gap-3">
            {weekDates.map((date) => {
              const dateKey = toDateKey(date);
              const todayHighlight = isToday(date);
              const dayEvents = scheduledByDate.get(dateKey) ?? [];

              return (
                <div
                  key={dateKey}
                  className={`flex min-h-[420px] flex-col rounded-2xl border bg-white ${
                    todayHighlight ? 'border-blue-300' : 'border-slate-200'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between border-b px-3.5 py-3 rounded-t-2xl ${
                      todayHighlight
                        ? 'border-blue-200 bg-blue-50/70'
                        : 'border-slate-100 bg-slate-50/60'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {formatDayName(date)}
                      </p>
                      <p
                        className={`font-display text-lg font-bold tabular-nums leading-tight ${
                          todayHighlight ? 'text-blue-700' : 'text-slate-900'
                        }`}
                      >
                        {date.getDate()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddScheduleForDate(dateKey)}
                      aria-label={`Tambah jadwal pada ${formatDayName(date)} ${date.getDate()}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-600"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5 p-2.5">
                    {dayEvents.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddScheduleForDate(dateKey)}
                        className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-3 text-center text-xs text-slate-400 transition-colors hover:border-blue-300 hover:bg-blue-50/30 hover:text-blue-600"
                      >
                        <Plus className="h-4 w-4 mb-1" />
                        Tambah
                      </button>
                    ) : (
                      dayEvents.map((event) => {
                        const style = STATUS_STYLES[event.status];
                        return (
                          <button
                            key={event.id}
                            type="button"
                            onClick={() => onSelectItem(event)}
                            className={`flex flex-col rounded-xl border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${style.calendarClass}`}
                          >
                            <div className="flex items-center gap-1 font-mono text-[11px] tabular-nums opacity-80">
                              <Clock className="h-3 w-3 shrink-0" />
                              {formatTime(event.publicationTime)}
                            </div>
                            <p className="mt-1 font-display text-xs font-semibold leading-snug line-clamp-3">
                              {event.title}
                            </p>
                            <p className="mt-1.5 text-[11px] opacity-80">
                              {event.platform}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold">
                              {event.status}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Unscheduled Ideas Ready to Schedule */}
      {unscheduledItems.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Ide Belum Dijadwalkan ({unscheduledItems.length})
              </h3>
              <p className="text-xs text-slate-500">
                Hubungkan ide dari Bank Ide langsung ke tanggal publikasi kosong di kalender.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAutoSchedule}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100 self-start sm:self-auto whitespace-nowrap"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              Isi Tanggal Kosong Otomatis
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {unscheduledItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="block w-full truncate text-left text-sm font-medium text-slate-900 hover:text-blue-700"
                  >
                    {item.title}
                  </button>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {item.platform} · {item.format} · {item.status}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onScheduleExisting(item)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 whitespace-nowrap"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Jadwalkan
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
