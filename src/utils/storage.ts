import type {
  ActivityItem,
  ContentItem,
  DailyRecommendationBundle,
  GeneratedIdea,
} from '../types/content';
import { createSeedActivities, createSeedContentItems } from '../data/seedData';

const STORAGE_KEYS = {
  items: 'content_planner_items_v1',
  activities: 'content_planner_activities_v1',
  aiResults: 'content_planner_ai_results_v1',
  dailyRecommendations: 'content_planner_daily_recs_v1',
} as const;

export function loadContentItems(): ContentItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.items);
    if (!raw) {
      const seed = createSeedContentItems();
      saveContentItems(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as ContentItem[];
    }
  } catch {
    // Fall back to seed data if storage is unavailable or corrupted
  }
  return createSeedContentItems();
}

export function saveContentItems(items: ContentItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActivities(): ActivityItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.activities);
    if (!raw) {
      const seed = createSeedActivities();
      saveActivities(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as ActivityItem[];
    }
  } catch {
    // Ignore parse error
  }
  return createSeedActivities();
}

export function saveActivities(activities: ActivityItem[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.activities,
      JSON.stringify(activities.slice(0, 40)),
    );
  } catch {
    // Ignore quota errors
  }
}

export function loadSavedAiResults(): GeneratedIdea[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.aiResults);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as GeneratedIdea[]) : [];
  } catch {
    return [];
  }
}

export function saveAiResults(results: GeneratedIdea[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.aiResults, JSON.stringify(results));
  } catch {
    // Ignore quota errors
  }
}

export function loadDailyRecommendations(): DailyRecommendationBundle | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.dailyRecommendations);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'dateKey' in parsed &&
      'items' in parsed &&
      Array.isArray((parsed as DailyRecommendationBundle).items)
    ) {
      return parsed as DailyRecommendationBundle;
    }
  } catch {
    // Ignore parse error
  }
  return null;
}

export function saveDailyRecommendations(bundle: DailyRecommendationBundle | null): void {
  try {
    if (!bundle) {
      window.localStorage.removeItem(STORAGE_KEYS.dailyRecommendations);
      return;
    }
    window.localStorage.setItem(STORAGE_KEYS.dailyRecommendations, JSON.stringify(bundle));
  } catch {
    // Ignore quota errors
  }
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}
