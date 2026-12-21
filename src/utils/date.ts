const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const DAY_NAMES_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export const WEEKDAY_HEADERS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return null;
  }
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function getStartOfWeek(date: Date): Date {
  // Monday as first day of week
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(date, diff);
}

export function getMonthGridDates(year: number, month: number): Date[] {
  const firstOfMonth = new Date(year, month, 1);
  const start = getStartOfWeek(firstOfMonth);
  const dates: Date[] = [];
  // Always render 6 weeks (42 cells) or 5 weeks if it fits cleanly
  const lastOfMonth = new Date(year, month + 1, 0);
  const lastDay = lastOfMonth.getDay();
  const trailingDays = lastDay === 0 ? 0 : 7 - lastDay;
  const end = addDays(lastOfMonth, trailingDays);

  let cursor = start;
  while (cursor <= end) {
    dates.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return dates;
}

export function getWeekDates(anchorDate: Date): Date[] {
  const start = getStartOfWeek(anchorDate);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function formatMonthYear(date: Date): string {
  return `${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatWeekRange(anchorDate: Date): string {
  const days = getWeekDates(anchorDate);
  const first = days[0];
  const last = days[6];
  if (first.getMonth() === last.getMonth()) {
    return `${first.getDate()}–${last.getDate()} ${MONTH_NAMES_ID[last.getMonth()]} ${last.getFullYear()}`;
  }
  if (first.getFullYear() === last.getFullYear()) {
    return `${first.getDate()} ${MONTH_SHORT_ID[first.getMonth()]} – ${last.getDate()} ${MONTH_SHORT_ID[last.getMonth()]} ${last.getFullYear()}`;
  }
  return `${first.getDate()} ${MONTH_SHORT_ID[first.getMonth()]} ${first.getFullYear()} – ${last.getDate()} ${MONTH_SHORT_ID[last.getMonth()]} ${last.getFullYear()}`;
}

export function formatShortDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  if (!date) return 'Belum dijadwalkan';
  return `${date.getDate()} ${MONTH_SHORT_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatFullDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  if (!date) return 'Belum dijadwalkan';
  return `${DAY_NAMES_ID[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDayName(date: Date): string {
  return DAY_NAMES_ID[date.getDay()];
}

export function formatTime(timeStr: string): string {
  if (!timeStr || !/^\d{2}:\d{2}/.test(timeStr)) return '—';
  return timeStr.slice(0, 5);
}

export function formatRelativeTime(isoString: string): string {
  const timestamp = new Date(isoString).getTime();
  if (Number.isNaN(timestamp)) return '';
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'Kemarin';
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return formatShortDate(toDateKey(new Date(timestamp)));
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function getDateTimeSortValue(dateKey: string, timeStr: string): number {
  if (!dateKey) return Number.MAX_SAFE_INTEGER;
  const safeTime = timeStr && /^\d{2}:\d{2}/.test(timeStr) ? timeStr.slice(0, 5) : '23:59';
  const parsed = new Date(`${dateKey}T${safeTime}:00`).getTime();
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}
