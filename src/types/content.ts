export type ContentStatus =
  | 'Ide'
  | 'Draft'
  | 'Dalam Produksi'
  | 'Siap Publikasi'
  | 'Sudah Dipublikasikan';

export type NavSection =
  | 'dashboard'
  | 'ideas'
  | 'ai-generator'
  | 'calendar'
  | 'tracker';

export type ContentGoal =
  | 'Edukasi'
  | 'Promosi'
  | 'Informasi'
  | 'Engagement'
  | 'Branding';

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  category: string;
  platform: string;
  format: string;
  audience: string;
  caption: string;
  notes?: string;
  hook?: string;
  publicationDate: string; // YYYY-MM-DD or ''
  publicationTime: string; // HH:mm or ''
  status: ContentStatus;
  createdAt: string; // ISO string
  updatedAt?: string; // ISO string
  source?: 'manual' | 'ai';
}

export interface GeneratedIdea {
  tempId: string;
  title: string;
  concept: string;
  description: string;
  recommendedFormat: string;
  recommendedPlatform: string;
  hook: string;
  topic: string;
  audience: string;
  goal: ContentGoal;
  savedItemId?: string;
}

export interface DailyRecommendation {
  tempId: string;
  title: string;
  concept: string;
  description: string;
  category: string;
  recommendedFormat: string;
  recommendedPlatform: string;
  hook: string;
  reason: string;
  savedItemId?: string;
}

export interface DailyRecommendationBundle {
  dateKey: string; // YYYY-MM-DD
  generatedAt: string; // ISO string
  theme: string;
  items: DailyRecommendation[];
}

export interface ScheduleRecommendation {
  id: string;
  itemId: string;
  itemTitle: string;
  platform: string;
  format: string;
  status: ContentStatus;
  recommendedDate: string; // YYYY-MM-DD
  recommendedTime: string; // HH:mm
  reason: string;
  selected: boolean;
}

export type ActivityType =
  | 'created'
  | 'updated'
  | 'status_changed'
  | 'scheduled'
  | 'deleted'
  | 'ai_saved';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestamp: string; // ISO string
  contentId?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export const CONTENT_STATUSES: ContentStatus[] = [
  'Ide',
  'Draft',
  'Dalam Produksi',
  'Siap Publikasi',
  'Sudah Dipublikasikan',
];

export const CONTENT_CATEGORIES: string[] = [
  'Edukasi',
  'Produk & Layanan',
  'Studi Kasus',
  'Behind the Scenes',
  'Pengumuman',
  'Tips & Tutorial',
  'Opini & Insight',
  'Testimoni',
];

export const CONTENT_PLATFORMS: string[] = [
  'Instagram',
  'TikTok',
  'LinkedIn',
  'YouTube Shorts',
  'X (Twitter)',
  'Blog / Website',
];

export const CONTENT_FORMATS: string[] = [
  'Carousel',
  'Reels / Video Pendek',
  'Single Post / Infografis',
  'Story Interaktif',
  'Artikel Panjang',
  'Utas (Thread)',
  'Podcast / Audio Clip',
  'Video Edukasi',
];

export const CONTENT_GOALS: ContentGoal[] = [
  'Edukasi',
  'Promosi',
  'Informasi',
  'Engagement',
  'Branding',
];

export interface StatusStyle {
  label: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  calendarClass: string;
  headerAccentClass: string;
  barColor: string;
}

export const STATUS_STYLES: Record<ContentStatus, StatusStyle> = {
  Ide: {
    label: 'Ide',
    textClass: 'text-slate-700',
    bgClass: 'bg-slate-100',
    borderClass: 'border-slate-200',
    calendarClass: 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200/80',
    headerAccentClass: 'bg-slate-400',
    barColor: '#64748b',
  },
  Draft: {
    label: 'Draft',
    textClass: 'text-sky-800',
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    calendarClass: 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100',
    headerAccentClass: 'bg-sky-500',
    barColor: '#0ea5e9',
  },
  'Dalam Produksi': {
    label: 'Dalam Produksi',
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    calendarClass: 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100',
    headerAccentClass: 'bg-amber-500',
    barColor: '#f59e0b',
  },
  'Siap Publikasi': {
    label: 'Siap Publikasi',
    textClass: 'text-blue-800',
    bgClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
    calendarClass: 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100',
    headerAccentClass: 'bg-blue-600',
    barColor: '#2563eb',
  },
  'Sudah Dipublikasikan': {
    label: 'Sudah Dipublikasikan',
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    calendarClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100',
    headerAccentClass: 'bg-emerald-600',
    barColor: '#10b981',
  },
};
