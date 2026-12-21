import type { ContentItem, ContentStatus, ScheduleRecommendation } from '../types/content';
import { addDays, formatDayName, parseDateKey, toDateKey } from './date';
import { generateId } from './storage';

const STATUS_PRIORITY: Record<ContentStatus, number> = {
  'Siap Publikasi': 0,
  'Dalam Produksi': 1,
  Draft: 2,
  Ide: 3,
  'Sudah Dipublikasikan': 4,
};

const PLATFORM_DEFAULT_TIMES: Record<string, string[]> = {
  Instagram: ['10:00', '19:00', '12:30'],
  TikTok: ['17:30', '19:30', '12:00'],
  LinkedIn: ['08:30', '09:00', '12:00'],
  'YouTube Shorts': ['18:00', '19:00', '16:00'],
  'X (Twitter)': ['12:00', '17:00', '09:00'],
  'Blog / Website': ['10:00', '11:00', '09:30'],
};

const WEEKDAY_PREFERRED_PLATFORMS = new Set(['LinkedIn', 'Blog / Website']);

export interface EmptyDateSummary {
  totalEmptyDates: number;
  nextEmptyDates: string[]; // YYYY-MM-DD
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function getEmptyDates(
  items: ContentItem[],
  horizonDays = 14,
  weekdaysOnly = false,
): string[] {
  const occupied = new Set<string>();
  items.forEach((item) => {
    if (item.publicationDate) {
      occupied.add(item.publicationDate);
    }
  });

  const today = new Date();
  const emptyDates: string[] = [];

  for (let offset = 0; offset < horizonDays; offset += 1) {
    const candidate = addDays(today, offset);
    if (weekdaysOnly && isWeekend(candidate)) {
      continue;
    }
    const key = toDateKey(candidate);
    if (!occupied.has(key)) {
      emptyDates.push(key);
    }
  }

  return emptyDates;
}

export function summarizeEmptyDates(
  items: ContentItem[],
  horizonDays = 14,
): EmptyDateSummary {
  const nextEmptyDates = getEmptyDates(items, horizonDays, false);
  return {
    totalEmptyDates: nextEmptyDates.length,
    nextEmptyDates,
  };
}

export function getOptimalTimeForPlatform(platform: string, slotIndex = 0): string {
  const times = PLATFORM_DEFAULT_TIMES[platform] ?? ['10:00', '14:00', '19:00'];
  return times[slotIndex % times.length];
}

export function findBestEmptyDateForPlatform(
  items: ContentItem[],
  platform: string,
  horizonDays = 21,
): { dateKey: string; time: string } {
  const preferWeekdays = WEEKDAY_PREFERRED_PLATFORMS.has(platform);
  const emptyDates = getEmptyDates(items, horizonDays, preferWeekdays);
  const fallbackDates =
    emptyDates.length > 0 ? emptyDates : getEmptyDates(items, horizonDays, false);

  // Choose first empty date (preferring tomorrow if available and current time is already past 18:00)
  const nowHour = new Date().getHours();
  const todayKey = toDateKey(new Date());
  const picked =
    nowHour >= 18 && fallbackDates.length > 1 && fallbackDates[0] === todayKey
      ? fallbackDates[1]
      : fallbackDates[0] ?? toDateKey(addDays(new Date(), 1));

  return {
    dateKey: picked,
    time: getOptimalTimeForPlatform(platform, 0),
  };
}

export function buildScheduleRecommendations(
  items: ContentItem[],
  options: { horizonDays?: number; weekdaysOnly?: boolean } = {},
): ScheduleRecommendation[] {
  const horizonDays = options.horizonDays ?? 14;
  const weekdaysOnly = options.weekdaysOnly ?? false;

  const emptyDates = getEmptyDates(items, horizonDays, weekdaysOnly);
  if (emptyDates.length === 0) return [];

  // Map existing scheduled platforms by date so we can avoid repeating the exact same platform on adjacent days
  const platformByDate = new Map<string, string>();
  items.forEach((item) => {
    if (item.publicationDate && !platformByDate.has(item.publicationDate)) {
      platformByDate.set(item.publicationDate, item.platform);
    }
  });

  // Unscheduled items eligible for scheduling, prioritized by readiness
  const remaining = items
    .filter(
      (item) => !item.publicationDate && item.status !== 'Sudah Dipublikasikan',
    )
    .sort((a, b) => {
      const pDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      if (pDiff !== 0) return pDiff;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  if (remaining.length === 0) return [];

  const recommendations: ScheduleRecommendation[] = [];
  const usedDates = new Set<string>();
  const platformCount = new Map<string, number>();

  for (const dateKey of emptyDates) {
    if (remaining.length === 0) break;
    const dateObj = parseDateKey(dateKey);
    if (!dateObj) continue;

    const prevKey = toDateKey(addDays(dateObj, -1));
    const nextKey = toDateKey(addDays(dateObj, 1));
    const prevPlatform = platformByDate.get(prevKey);
    const nextPlatform = platformByDate.get(nextKey);
    const weekend = isWeekend(dateObj);

    // Pick best fitting item for this empty slot
    let bestIdx = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i += 1) {
      const candidate = remaining[i];
      let score = 0;

      // Stronger weight for higher readiness status
      score += (4 - STATUS_PRIORITY[candidate.status]) * 20;

      // Prefer weekdays for LinkedIn & Blog / Website
      if (WEEKDAY_PREFERRED_PLATFORMS.has(candidate.platform)) {
        score += weekend ? -18 : 12;
      } else if (weekend) {
        score += 6;
      }

      // Avoid repeating same platform on adjacent day
      if (prevPlatform && candidate.platform === prevPlatform) score -= 12;
      if (nextPlatform && candidate.platform === nextPlatform) score -= 8;

      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    const [chosen] = remaining.splice(bestIdx, 1);
    const timesUsed = platformCount.get(chosen.platform) ?? 0;
    platformCount.set(chosen.platform, timesUsed + 1);

    const recommendedTime = getOptimalTimeForPlatform(chosen.platform, timesUsed);
    platformByDate.set(dateKey, chosen.platform);
    usedDates.add(dateKey);

    const reasons: string[] = [`Slot kosong hari ${formatDayName(dateObj)}`];
    if (chosen.status === 'Siap Publikasi') {
      reasons.push('prioritas siap tayang');
    } else if (chosen.status === 'Dalam Produksi') {
      reasons.push('sedang diproduksi');
    }
    if (WEEKDAY_PREFERRED_PLATFORMS.has(chosen.platform) && !weekend) {
      reasons.push('hari kerja ideal');
    } else {
      reasons.push(`jam efektif ${chosen.platform}`);
    }

    recommendations.push({
      id: generateId('srec'),
      itemId: chosen.id,
      itemTitle: chosen.title,
      platform: chosen.platform,
      format: chosen.format,
      status: chosen.status,
      recommendedDate: dateKey,
      recommendedTime,
      reason: reasons.join(' · '),
      selected: true,
    });
  }

  return recommendations;
}
