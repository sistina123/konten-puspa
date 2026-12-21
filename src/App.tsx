/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, Menu, Plus } from 'lucide-react';
import AiGeneratorView from './components/AiGeneratorView';
import ConfirmDialog from './components/ConfirmDialog';
import ContentCalendarView from './components/ContentCalendarView';
import ContentDetailModal from './components/ContentDetailModal';
import ContentFormModal, { type ContentFormData } from './components/ContentFormModal';
import DashboardView from './components/DashboardView';
import IdeaBankView from './components/IdeaBankView';
import ScheduleRecommendationsModal from './components/ScheduleRecommendationsModal';
import Sidebar from './components/Sidebar';
import StatusTrackerView from './components/StatusTrackerView';
import ToastContainer from './components/ToastContainer';
import type {
  ActivityItem,
  ActivityType,
  ContentItem,
  ContentStatus,
  DailyRecommendation,
  DailyRecommendationBundle,
  GeneratedIdea,
  NavSection,
  ToastMessage,
} from './types/content';
import { formatShortDate, formatTime, toDateKey } from './utils/date';
import { findBestEmptyDateForPlatform } from './utils/scheduler';
import {
  generateId,
  loadActivities,
  loadContentItems,
  loadDailyRecommendations,
  loadSavedAiResults,
  saveActivities,
  saveAiResults,
  saveContentItems,
  saveDailyRecommendations,
} from './utils/storage';

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Ringkasan ide, progres produksi, dan jadwal publikasi.',
  },
  ideas: {
    title: 'Bank Ide Konten',
    subtitle: 'Kumpulkan, cari, filter, dan kelola seluruh gagasan konten.',
  },
  'ai-generator': {
    title: 'AI Content Idea Generator',
    subtitle: 'Hasilkan variasi ide konten baru dengan Gemini API.',
  },
  calendar: {
    title: 'Content Calendar',
    subtitle: 'Jadwalkan dan pantau rencana publikasi bulanan maupun mingguan.',
  },
  tracker: {
    title: 'Content Status Tracker',
    subtitle: 'Pantau dan perbarui tahapan pengerjaan konten.',
  },
};

interface FormModalState {
  open: boolean;
  mode: 'create' | 'edit' | 'schedule';
  initialItem: ContentItem | null;
  defaultDate: string;
  defaultStatus: ContentStatus;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [items, setItems] = useState<ContentItem[]>(() => loadContentItems());
  const [activities, setActivities] = useState<ActivityItem[]>(() => loadActivities());
  const [aiResults, setAiResults] = useState<GeneratedIdea[]>(() => loadSavedAiResults());
  const [dailyBundle, setDailyBundle] = useState<DailyRecommendationBundle | null>(() =>
    loadDailyRecommendations(),
  );
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState<string | null>(null);
  const autoDailyTriggeredRef = useRef(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null);
  const [scheduleRecModalOpen, setScheduleRecModalOpen] = useState(false);
  const [formModal, setFormModal] = useState<FormModalState>({
    open: false,
    mode: 'create',
    initialItem: null,
    defaultDate: '',
    defaultStatus: 'Ide',
  });

  useEffect(() => {
    saveContentItems(items);
  }, [items]);

  useEffect(() => {
    saveActivities(activities);
  }, [activities]);

  useEffect(() => {
    saveAiResults(aiResults);
  }, [aiResults]);

  useEffect(() => {
    saveDailyRecommendations(dailyBundle);
  }, [dailyBundle]);

  const showToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logActivity = useCallback(
    (type: ActivityType, title: string, detail: string, contentId?: string) => {
      const entry: ActivityItem = {
        id: generateId('act'),
        type,
        title,
        detail,
        timestamp: new Date().toISOString(),
        contentId,
      };
      setActivities((prev) => [entry, ...prev].slice(0, 40));
    },
    [],
  );

  const fetchDailyRecommendations = useCallback(
    async (sourceItems: ContentItem[], isAuto = false) => {
      const todayKey = toDateKey(new Date());
      setDailyError(null);
      setDailyLoading(true);

      const topPlatforms = Array.from(
        new Set(sourceItems.map((item) => item.platform).filter(Boolean)),
      ).slice(0, 6);
      const topCategories = Array.from(
        new Set(sourceItems.map((item) => item.category).filter(Boolean)),
      ).slice(0, 6);
      const audiences = Array.from(
        new Set(sourceItems.map((item) => item.audience).filter(Boolean)),
      ).slice(0, 5);
      const existingTitles = sourceItems.slice(0, 20).map((item) => item.title);

      try {
        const response = await fetch('/api/daily-recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dateKey: todayKey,
            existingTitles,
            topPlatforms,
            topCategories,
            audiences,
          }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          dateKey?: string;
          generatedAt?: string;
          theme?: string;
          recommendations?: Array<{
            title: string;
            concept: string;
            description: string;
            category: string;
            recommendedFormat: string;
            recommendedPlatform: string;
            hook: string;
            reason: string;
          }>;
          error?: string;
        };

        if (!response.ok) {
          setDailyError(
            payload.error || 'Tidak dapat memuat rekomendasi ide harian saat ini.',
          );
          return;
        }

        if (!Array.isArray(payload.recommendations) || payload.recommendations.length === 0) {
          setDailyError('Layanan AI belum mengembalikan rekomendasi ide harian.');
          return;
        }

        const bundle: DailyRecommendationBundle = {
          dateKey: payload.dateKey || todayKey,
          generatedAt: payload.generatedAt || new Date().toISOString(),
          theme: payload.theme || 'Ide Editorial Harian',
          items: payload.recommendations.map((rec) => ({
            tempId: generateId('drec'),
            ...rec,
          })),
        };

        setDailyBundle(bundle);
        if (!isAuto) {
          showToast('success', 'Rekomendasi ide harian berhasil diperbarui.');
        }
      } catch {
        setDailyError(
          'Gagal terhubung ke server untuk memuat rekomendasi ide harian.',
        );
      } finally {
        setDailyLoading(false);
      }
    },
    [showToast],
  );

  // Automatically generate fresh daily content ideas once per day
  useEffect(() => {
    if (autoDailyTriggeredRef.current) return;
    const todayKey = toDateKey(new Date());
    const needsFresh =
      !dailyBundle || dailyBundle.dateKey !== todayKey || dailyBundle.items.length === 0;
    if (needsFresh) {
      autoDailyTriggeredRef.current = true;
      void fetchDailyRecommendations(items, true);
    } else {
      autoDailyTriggeredRef.current = true;
    }
  }, [dailyBundle, fetchDailyRecommendations, items]);

  const detailItem = useMemo(
    () => (detailItemId ? items.find((item) => item.id === detailItemId) ?? null : null),
    [detailItemId, items],
  );

  const sidebarCounts = useMemo(
    () => ({
      total: items.length,
      ideas: items.filter((i) => i.status === 'Ide').length,
      scheduled: items.filter((i) => Boolean(i.publicationDate)).length,
      inProgress: items.filter(
        (i) => i.status === 'Draft' || i.status === 'Dalam Produksi',
      ).length,
    }),
    [items],
  );

  // Modal openers
  const openNewIdeaModal = useCallback((defaultStatus: ContentStatus = 'Ide') => {
    setFormModal({
      open: true,
      mode: 'create',
      initialItem: null,
      defaultDate: '',
      defaultStatus,
    });
  }, []);

  const openScheduleModal = useCallback((defaultDate = '') => {
    setFormModal({
      open: true,
      mode: 'schedule',
      initialItem: null,
      defaultDate,
      defaultStatus: 'Draft',
    });
  }, []);

  const openEditModal = useCallback((item: ContentItem) => {
    setFormModal({
      open: true,
      mode: 'edit',
      initialItem: item,
      defaultDate: item.publicationDate || '',
      defaultStatus: item.status,
    });
  }, []);

  const closeFormModal = useCallback(() => {
    setFormModal((prev) => ({ ...prev, open: false }));
  }, []);

  // CRUD handlers
  const handleSaveNew = useCallback(
    (data: ContentFormData) => {
      const now = new Date().toISOString();
      const newItem: ContentItem = {
        id: generateId('cnt'),
        title: data.title,
        description: data.description,
        category: data.category,
        platform: data.platform,
        format: data.format,
        audience: data.audience,
        caption: data.caption,
        notes: data.notes,
        hook: data.hook,
        publicationDate: data.publicationDate,
        publicationTime: data.publicationTime,
        status: data.status,
        createdAt: now,
        updatedAt: now,
        source: 'manual',
      };

      setItems((prev) => [newItem, ...prev]);

      if (newItem.publicationDate) {
        logActivity(
          'scheduled',
          newItem.title,
          `Dijadwalkan pada ${formatShortDate(newItem.publicationDate)} pukul ${formatTime(newItem.publicationTime)}`,
          newItem.id,
        );
        showToast('success', 'Konten berhasil dibuat dan dijadwalkan.');
      } else {
        logActivity('created', newItem.title, 'Ide baru ditambahkan ke Bank Ide Konten', newItem.id);
        showToast('success', 'Ide konten berhasil disimpan.');
      }
    },
    [logActivity, showToast],
  );

  const handleUpdateItem = useCallback(
    (id: string, data: ContentFormData) => {
      const existing = items.find((item) => item.id === id);
      if (!existing) return;

      const updated: ContentItem = {
        ...existing,
        ...data,
        updatedAt: new Date().toISOString(),
      };

      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));

      const scheduleChanged =
        existing.publicationDate !== updated.publicationDate ||
        existing.publicationTime !== updated.publicationTime;

      if (scheduleChanged && updated.publicationDate) {
        logActivity(
          'scheduled',
          updated.title,
          `Dijadwalkan ulang ke ${formatShortDate(updated.publicationDate)} pukul ${formatTime(updated.publicationTime)}`,
          updated.id,
        );
        showToast('success', 'Jadwal konten berhasil diperbarui.');
      } else if (existing.status !== updated.status) {
        logActivity(
          'status_changed',
          updated.title,
          `Status diubah menjadi ${updated.status}`,
          updated.id,
        );
        showToast('success', 'Perubahan konten berhasil disimpan.');
      } else {
        logActivity('updated', updated.title, 'Detail rencana konten diperbarui', updated.id);
        showToast('success', 'Perubahan konten berhasil disimpan.');
      }
    },
    [items, logActivity, showToast],
  );

  const handleStatusChange = useCallback(
    (id: string, nextStatus: ContentStatus) => {
      const existing = items.find((item) => item.id === id);
      if (!existing || existing.status === nextStatus) return;

      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
            : item,
        ),
      );
      logActivity(
        'status_changed',
        existing.title,
        `Status diubah dari ${existing.status} menjadi ${nextStatus}`,
        existing.id,
      );
      showToast('success', `Status diperbarui ke "${nextStatus}".`);
    },
    [items, logActivity, showToast],
  );

  const confirmDeleteItem = useCallback(() => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setItems((prev) => prev.filter((item) => item.id !== target.id));
    if (detailItemId === target.id) {
      setDetailItemId(null);
    }
    setDeleteTarget(null);
    logActivity('deleted', target.title, 'Konten dihapus dari daftar rencana');
    showToast('info', 'Konten berhasil dihapus.');
  }, [deleteTarget, detailItemId, logActivity, showToast]);

  const handleSaveAiIdea = useCallback(
    (idea: GeneratedIdea): string => {
      const now = new Date().toISOString();
      const newId = generateId('cnt');
      const newItem: ContentItem = {
        id: newId,
        title: idea.title,
        description: `${idea.concept}\n\n${idea.description}`.trim(),
        category: idea.goal,
        platform: idea.recommendedPlatform || 'Instagram',
        format: idea.recommendedFormat || 'Carousel',
        audience: idea.audience,
        caption: idea.hook,
        hook: idea.hook,
        notes: `Dihasilkan dari topik: ${idea.topic}`,
        publicationDate: '',
        publicationTime: '',
        status: 'Ide',
        createdAt: now,
        updatedAt: now,
        source: 'ai',
      };

      setItems((prev) => [newItem, ...prev]);
      logActivity(
        'ai_saved',
        newItem.title,
        'Disimpan dari AI Idea Generator ke Bank Ide',
        newId,
      );
      showToast('success', 'Ide AI berhasil disimpan ke Bank Ide.');
      return newId;
    },
    [logActivity, showToast],
  );

  const handleSaveAllAiIdeas = useCallback(
    (ideasToSave: GeneratedIdea[]) => {
      if (ideasToSave.length === 0) return;
      const now = new Date().toISOString();
      const idMap = new Map<string, string>();

      const newItems: ContentItem[] = ideasToSave.map((idea) => {
        const newId = generateId('cnt');
        idMap.set(idea.tempId, newId);
        return {
          id: newId,
          title: idea.title,
          description: `${idea.concept}\n\n${idea.description}`.trim(),
          category: idea.goal,
          platform: idea.recommendedPlatform || 'Instagram',
          format: idea.recommendedFormat || 'Carousel',
          audience: idea.audience,
          caption: idea.hook,
          hook: idea.hook,
          notes: `Dihasilkan dari topik: ${idea.topic}`,
          publicationDate: '',
          publicationTime: '',
          status: 'Ide',
          createdAt: now,
          updatedAt: now,
          source: 'ai',
        };
      });

      setItems((prev) => [...newItems, ...prev]);
      setAiResults((prev) =>
        prev.map((item) =>
          idMap.has(item.tempId)
            ? { ...item, savedItemId: idMap.get(item.tempId) }
            : item,
        ),
      );
      logActivity(
        'ai_saved',
        `${newItems.length} Ide dari AI Generator`,
        'Seluruh ide yang dipilih disimpan ke Bank Ide',
      );
      showToast('success', `${newItems.length} ide berhasil disimpan ke Bank Ide.`);
    },
    [logActivity, showToast],
  );

  const handleSaveDailyRec = useCallback(
    (rec: DailyRecommendation): string => {
      if (rec.savedItemId) return rec.savedItemId;
      const now = new Date().toISOString();
      const newId = generateId('cnt');
      const newItem: ContentItem = {
        id: newId,
        title: rec.title,
        description: `${rec.concept}\n\n${rec.description}`.trim(),
        category: rec.category || 'Edukasi',
        platform: rec.recommendedPlatform || 'Instagram',
        format: rec.recommendedFormat || 'Carousel',
        audience: '',
        caption: rec.hook,
        hook: rec.hook,
        notes: rec.reason ? `Rekomendasi harian: ${rec.reason}` : 'Rekomendasi ide harian otomatis',
        publicationDate: '',
        publicationTime: '',
        status: 'Ide',
        createdAt: now,
        updatedAt: now,
        source: 'ai',
      };

      setItems((prev) => [newItem, ...prev]);
      setDailyBundle((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) =>
                item.tempId === rec.tempId ? { ...item, savedItemId: newId } : item,
              ),
            }
          : prev,
      );
      logActivity(
        'ai_saved',
        newItem.title,
        'Disimpan dari Rekomendasi Ide Harian',
        newId,
      );
      showToast('success', 'Ide harian berhasil disimpan ke Bank Ide.');
      return newId;
    },
    [logActivity, showToast],
  );

  const handleScheduleDailyRec = useCallback(
    (rec: DailyRecommendation) => {
      const slot = findBestEmptyDateForPlatform(items, rec.recommendedPlatform || 'Instagram');
      const existingId = rec.savedItemId;

      if (existingId) {
        const existingItem = items.find((i) => i.id === existingId);
        if (existingItem) {
          setFormModal({
            open: true,
            mode: 'edit',
            initialItem: {
              ...existingItem,
              publicationDate: existingItem.publicationDate || slot.dateKey,
              publicationTime: existingItem.publicationTime || slot.time,
            },
            defaultDate: slot.dateKey,
            defaultStatus: existingItem.status,
          });
          return;
        }
      }

      const now = new Date().toISOString();
      const newId = generateId('cnt');
      const newItem: ContentItem = {
        id: newId,
        title: rec.title,
        description: `${rec.concept}\n\n${rec.description}`.trim(),
        category: rec.category || 'Edukasi',
        platform: rec.recommendedPlatform || 'Instagram',
        format: rec.recommendedFormat || 'Carousel',
        audience: '',
        caption: rec.hook,
        hook: rec.hook,
        notes: rec.reason ? `Rekomendasi harian: ${rec.reason}` : 'Rekomendasi ide harian otomatis',
        publicationDate: slot.dateKey,
        publicationTime: slot.time,
        status: 'Draft',
        createdAt: now,
        updatedAt: now,
        source: 'ai',
      };

      setItems((prev) => [newItem, ...prev]);
      setDailyBundle((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) =>
                item.tempId === rec.tempId ? { ...item, savedItemId: newId } : item,
              ),
            }
          : prev,
      );
      logActivity(
        'scheduled',
        newItem.title,
        `Dijadwalkan ke slot kosong ${formatShortDate(slot.dateKey)} pukul ${formatTime(slot.time)}`,
        newId,
      );
      showToast(
        'success',
        `Ide dijadwalkan otomatis ke ${formatShortDate(slot.dateKey)} pukul ${formatTime(slot.time)}.`,
      );
    },
    [items, logActivity, showToast],
  );

  const handleApplyAutoSchedules = useCallback(
    (assignments: Array<{ itemId: string; date: string; time: string }>) => {
      if (assignments.length === 0) return;
      const assignmentMap = new Map(assignments.map((a) => [a.itemId, a]));
      const now = new Date().toISOString();

      setItems((prev) =>
        prev.map((item) => {
          const match = assignmentMap.get(item.id);
          if (!match) return item;
          return {
            ...item,
            publicationDate: match.date,
            publicationTime: match.time,
            status: item.status === 'Ide' ? 'Draft' : item.status,
            updatedAt: now,
          };
        }),
      );

      if (assignments.length === 1) {
        const one = assignments[0];
        const found = items.find((i) => i.id === one.itemId);
        if (found) {
          logActivity(
            'scheduled',
            found.title,
            `Dijadwalkan otomatis ke ${formatShortDate(one.date)} pukul ${formatTime(one.time)}`,
            found.id,
          );
        }
        showToast('success', 'Jadwal rekomendasi berhasil diterapkan.');
      } else {
        logActivity(
          'scheduled',
          `${assignments.length} konten dijadwalkan otomatis`,
          'Mengisi tanggal kosong di Content Calendar',
        );
        showToast(
          'success',
          `${assignments.length} konten berhasil dijadwalkan ke tanggal kosong.`,
        );
      }
    },
    [items, logActivity, showToast],
  );

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        counts={sidebarCounts}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {currentMeta.title}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeSection === 'calendar' ? (
              <>
                <button
                  type="button"
                  onClick={() => setScheduleRecModalOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 whitespace-nowrap"
                >
                  <CalendarClock className="h-4 w-4" />
                  Rekomendasi
                </button>
                <button
                  type="button"
                  onClick={() => openScheduleModal()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Tambah Jadwal</span>
                  <span className="sm:hidden">Jadwal</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openNewIdeaModal('Ide')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Tambah Ide</span>
                <span className="sm:hidden">Ide</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            {activeSection === 'dashboard' && (
              <DashboardView
                items={items}
                activities={activities}
                dailyBundle={dailyBundle}
                dailyLoading={dailyLoading}
                dailyError={dailyError}
                onRefreshDaily={() => void fetchDailyRecommendations(items, false)}
                onSaveDailyRec={handleSaveDailyRec}
                onScheduleDailyRec={handleScheduleDailyRec}
                onOpenAutoSchedule={() => setScheduleRecModalOpen(true)}
                onNavigate={setActiveSection}
                onOpenNewIdea={() => openNewIdeaModal('Ide')}
                onSelectItem={(item) => setDetailItemId(item.id)}
                onOpenSchedule={() => openScheduleModal()}
              />
            )}

            {activeSection === 'ideas' && (
              <IdeaBankView
                items={items}
                onAddIdea={() => openNewIdeaModal('Ide')}
                onGoToAi={() => setActiveSection('ai-generator')}
                onSelectItem={(item) => setDetailItemId(item.id)}
                onEditItem={openEditModal}
                onScheduleItem={openEditModal}
                onDeleteItem={setDeleteTarget}
              />
            )}

            {activeSection === 'ai-generator' && (
              <AiGeneratorView
                results={aiResults}
                onUpdateResults={setAiResults}
                onSaveIdea={handleSaveAiIdea}
                onSaveAllIdeas={handleSaveAllAiIdeas}
                dailyBundle={dailyBundle}
                dailyLoading={dailyLoading}
                dailyError={dailyError}
                onRefreshDaily={() => void fetchDailyRecommendations(items, false)}
                onSaveDailyRec={handleSaveDailyRec}
                onScheduleDailyRec={handleScheduleDailyRec}
              />
            )}

            {activeSection === 'calendar' && (
              <ContentCalendarView
                items={items}
                onAddScheduleForDate={(dateKey) => openScheduleModal(dateKey)}
                onSelectItem={(item) => setDetailItemId(item.id)}
                onScheduleExisting={openEditModal}
                onOpenAutoSchedule={() => setScheduleRecModalOpen(true)}
              />
            )}

            {activeSection === 'tracker' && (
              <StatusTrackerView
                items={items}
                onStatusChange={handleStatusChange}
                onAddInStatus={(status) => openNewIdeaModal(status)}
                onSelectItem={(item) => setDetailItemId(item.id)}
                onEditItem={openEditModal}
                onDeleteItem={setDeleteTarget}
              />
            )}
          </div>
        </main>
      </div>

      {/* Shared Modals */}
      <ScheduleRecommendationsModal
        open={scheduleRecModalOpen}
        items={items}
        onClose={() => setScheduleRecModalOpen(false)}
        onApplySchedules={handleApplyAutoSchedules}
        onGoToAi={() => setActiveSection('ai-generator')}
      />

      <ContentFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialItem={formModal.initialItem}
        defaultDate={formModal.defaultDate}
        defaultStatus={formModal.defaultStatus}
        existingItems={items}
        onClose={closeFormModal}
        onSaveNew={handleSaveNew}
        onUpdateItem={handleUpdateItem}
      />

      <ContentDetailModal
        item={detailItem}
        onClose={() => setDetailItemId(null)}
        onEdit={openEditModal}
        onDelete={(item) => setDeleteTarget(item)}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Konten?"
        description={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus "${deleteTarget.title}"? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        onConfirm={confirmDeleteItem}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
