import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CalendarDays, ChevronDown, ChevronUp, X } from 'lucide-react';
import {
  CONTENT_CATEGORIES,
  CONTENT_FORMATS,
  CONTENT_PLATFORMS,
  CONTENT_STATUSES,
  type ContentItem,
  type ContentStatus,
} from '../types/content';
import { formatShortDate } from '../utils/date';

export interface ContentFormData {
  title: string;
  description: string;
  category: string;
  platform: string;
  format: string;
  audience: string;
  caption: string;
  notes: string;
  hook: string;
  publicationDate: string;
  publicationTime: string;
  status: ContentStatus;
}

interface ContentFormModalProps {
  open: boolean;
  mode: 'create' | 'edit' | 'schedule';
  initialItem?: ContentItem | null;
  defaultDate?: string;
  defaultTime?: string;
  defaultStatus?: ContentStatus;
  existingItems?: ContentItem[];
  onClose: () => void;
  onSaveNew: (data: ContentFormData) => void;
  onUpdateItem: (id: string, data: ContentFormData) => void;
}

const DEFAULT_FORM: ContentFormData = {
  title: '',
  description: '',
  category: CONTENT_CATEGORIES[0],
  platform: CONTENT_PLATFORMS[0],
  format: CONTENT_FORMATS[0],
  audience: '',
  caption: '',
  notes: '',
  hook: '',
  publicationDate: '',
  publicationTime: '10:00',
  status: 'Ide',
};

export default function ContentFormModal({
  open,
  mode,
  initialItem,
  defaultDate = '',
  defaultTime = '10:00',
  defaultStatus = 'Ide',
  existingItems = [],
  onClose,
  onSaveNew,
  onUpdateItem,
}: ContentFormModalProps) {
  const [form, setForm] = useState<ContentFormData>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ContentFormData | 'selectedIdeaId', string>>>({});
  const [scheduleSource, setScheduleSource] = useState<'existing' | 'new'>('new');
  const [selectedIdeaId, setSelectedIdeaId] = useState<string>('');
  const [showMoreFields, setShowMoreFields] = useState<boolean>(false);

  const schedulableIdeas = existingItems.filter((item) => !item.publicationDate);

  useEffect(() => {
    if (!open) return;
    setErrors({});

    if (mode === 'edit' && initialItem) {
      setForm({
        title: initialItem.title,
        description: initialItem.description,
        category: initialItem.category || CONTENT_CATEGORIES[0],
        platform: initialItem.platform || CONTENT_PLATFORMS[0],
        format: initialItem.format || CONTENT_FORMATS[0],
        audience: initialItem.audience || '',
        caption: initialItem.caption || '',
        notes: initialItem.notes || '',
        hook: initialItem.hook || '',
        publicationDate: initialItem.publicationDate || defaultDate || '',
        publicationTime: initialItem.publicationTime || defaultTime || '10:00',
        status: initialItem.status,
      });
      setShowMoreFields(true);
      setScheduleSource('new');
      setSelectedIdeaId('');
    } else if (mode === 'schedule') {
      const hasUnscheduled = existingItems.some((item) => !item.publicationDate);
      setScheduleSource(hasUnscheduled ? 'existing' : 'new');
      const firstUnscheduled = existingItems.find((item) => !item.publicationDate);
      setSelectedIdeaId(firstUnscheduled?.id ?? '');
      setForm({
        ...DEFAULT_FORM,
        publicationDate: defaultDate,
        publicationTime: defaultTime || '10:00',
        status: defaultStatus === 'Ide' ? 'Draft' : defaultStatus,
      });
      setShowMoreFields(true);
    } else {
      setForm({
        ...DEFAULT_FORM,
        publicationDate: defaultDate,
        publicationTime: defaultDate ? defaultTime || '10:00' : '',
        status: defaultStatus,
      });
      setShowMoreFields(Boolean(defaultDate));
      setScheduleSource('new');
      setSelectedIdeaId('');
    }
  }, [open, mode, initialItem, defaultDate, defaultTime, defaultStatus, existingItems]);

  if (!open) return null;

  const updateField = <K extends keyof ContentFormData>(key: K, value: ContentFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof ContentFormData | 'selectedIdeaId', string>> = {};

    if (mode === 'schedule' && scheduleSource === 'existing') {
      const target = existingItems.find((item) => item.id === selectedIdeaId);
      if (!target) {
        nextErrors.selectedIdeaId = 'Pilih salah satu ide konten terlebih dahulu.';
      }
      if (!form.publicationDate) {
        nextErrors.publicationDate = 'Tanggal publikasi wajib dipilih.';
      }
      if (!form.publicationTime) {
        nextErrors.publicationTime = 'Jam publikasi wajib diisi.';
      }
      if (Object.keys(nextErrors).length > 0 || !target) {
        setErrors(nextErrors);
        return;
      }

      onUpdateItem(target.id, {
        title: target.title,
        description: target.description,
        category: target.category,
        platform: form.platform || target.platform,
        format: target.format,
        audience: target.audience,
        caption: target.caption,
        notes: target.notes || '',
        hook: target.hook || '',
        publicationDate: form.publicationDate,
        publicationTime: form.publicationTime,
        status: form.status,
      });
      onClose();
      return;
    }

    if (form.title.trim().length < 3) {
      nextErrors.title = 'Judul konten wajib diisi (minimal 3 karakter).';
    }
    if (form.description.trim().length < 5) {
      nextErrors.description = 'Deskripsi ide wajib diisi (minimal 5 karakter).';
    }
    if (mode === 'schedule') {
      if (!form.publicationDate) {
        nextErrors.publicationDate = 'Tanggal publikasi wajib dipilih.';
      }
      if (!form.publicationTime) {
        nextErrors.publicationTime = 'Jam publikasi wajib diisi.';
      }
    } else if (form.publicationDate && !form.publicationTime) {
      nextErrors.publicationTime = 'Tentukan jam publikasi untuk tanggal yang dipilih.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const cleaned: ContentFormData = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      audience: form.audience.trim(),
      caption: form.caption.trim(),
      notes: form.notes.trim(),
      hook: form.hook.trim(),
      publicationDate: form.publicationDate.trim(),
      publicationTime: form.publicationDate.trim() ? form.publicationTime.trim() : '',
    };

    if (mode === 'edit' && initialItem) {
      onUpdateItem(initialItem.id, cleaned);
    } else {
      onSaveNew(cleaned);
    }
    onClose();
  };

  const selectedIdea = existingItems.find((item) => item.id === selectedIdeaId);

  const modalTitle =
    mode === 'edit'
      ? 'Edit Rencana Konten'
      : mode === 'schedule'
        ? 'Tambah Jadwal Publikasi'
        : 'Tambah Ide Konten Baru';

  const modalSubtitle =
    mode === 'edit'
      ? 'Perbarui detail, status, atau jadwal publikasi konten.'
      : mode === 'schedule'
        ? defaultDate
          ? `Jadwalkan konten untuk ${formatShortDate(defaultDate)}.`
          : 'Pilih ide dari Bank Ide atau buat konten terjadwal baru.'
        : 'Simpan ide dengan cepat—detail jadwal dan caption dapat dilengkapi kapan saja.';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="content-form-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] animate-fade-in"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl animate-fade-slide-up">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="content-form-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {modalTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">{modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {/* Schedule Source Toggle */}
            {mode === 'schedule' && (
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setScheduleSource('existing');
                    if (!selectedIdeaId && schedulableIdeas[0]) {
                      setSelectedIdeaId(schedulableIdeas[0].id);
                      setForm((prev) => ({
                        ...prev,
                        platform: schedulableIdeas[0].platform,
                      }));
                    }
                  }}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    scheduleSource === 'existing'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Dari Bank Ide ({schedulableIdeas.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleSource('new')}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    scheduleSource === 'new'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Buat Konten Baru
                </button>
              </div>
            )}

            {mode === 'schedule' && scheduleSource === 'existing' ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="select-idea"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Pilih Ide Konten <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="select-idea"
                    value={selectedIdeaId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedIdeaId(nextId);
                      const found = existingItems.find((item) => item.id === nextId);
                      if (found) {
                        setForm((prev) => ({ ...prev, platform: found.platform }));
                      }
                      if (errors.selectedIdeaId) {
                        setErrors((prev) => ({ ...prev, selectedIdeaId: undefined }));
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  >
                    <option value="">-- Pilih ide dari Bank Ide --</option>
                    {schedulableIdeas.length > 0 && (
                      <optgroup label="Belum Dijadwalkan">
                        {schedulableIdeas.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title} ({item.platform})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {existingItems.some((item) => item.publicationDate) && (
                      <optgroup label="Ubah Jadwal Konten Lain">
                        {existingItems
                          .filter((item) => item.publicationDate)
                          .map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.title} — {formatShortDate(item.publicationDate)}
                            </option>
                          ))}
                      </optgroup>
                    )}
                  </select>
                  {errors.selectedIdeaId && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.selectedIdeaId}
                    </p>
                  )}
                </div>

                {selectedIdea && (
                  <div className="rounded-xl bg-slate-50 p-4 text-sm">
                    <p className="font-semibold text-slate-900">{selectedIdea.title}</p>
                    <p className="mt-1 text-slate-600 line-clamp-2">{selectedIdea.description}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {selectedIdea.category} · {selectedIdea.format} · {selectedIdea.audience || 'Audiens umum'}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="schedule-date-existing"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Tanggal Publikasi <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="schedule-date-existing"
                      type="date"
                      value={form.publicationDate}
                      onChange={(e) => updateField('publicationDate', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                    {errors.publicationDate && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.publicationDate}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="schedule-time-existing"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Jam Publikasi <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="schedule-time-existing"
                      type="time"
                      value={form.publicationTime}
                      onChange={(e) => updateField('publicationTime', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                    {errors.publicationTime && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.publicationTime}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="schedule-platform-existing"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Platform Publikasi
                    </label>
                    <select
                      id="schedule-platform-existing"
                      value={form.platform}
                      onChange={(e) => updateField('platform', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    >
                      {CONTENT_PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="schedule-status-existing"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Status Konten
                    </label>
                    <select
                      id="schedule-status-existing"
                      value={form.status}
                      onChange={(e) => updateField('status', e.target.value as ContentStatus)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    >
                      {CONTENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Primary Idea Fields */}
                <div>
                  <label
                    htmlFor="content-title"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Judul Ide / Konten <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="content-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="Contoh: 5 Tips Menjaga Konsistensi Upload Konten"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="content-description"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Deskripsi Ide <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="content-description"
                    rows={3}
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Jelaskan secara singkat gagasan utama dan pesan yang ingin disampaikan..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="content-category"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Kategori
                    </label>
                    <select
                      id="content-category"
                      value={form.category}
                      onChange={(e) => updateField('category', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    >
                      {CONTENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="content-platform"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Platform
                    </label>
                    <select
                      id="content-platform"
                      value={form.platform}
                      onChange={(e) => updateField('platform', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    >
                      {CONTENT_PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="content-format"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Format Konten
                    </label>
                    <select
                      id="content-format"
                      value={form.format}
                      onChange={(e) => updateField('format', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    >
                      {CONTENT_FORMATS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="content-audience"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Target Audiens
                  </label>
                  <input
                    id="content-audience"
                    type="text"
                    value={form.audience}
                    onChange={(e) => updateField('audience', e.target.value)}
                    placeholder="Contoh: Profesional muda, pelaku UMKM, atau tim pemasaran"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="content-notes"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Catatan Tambahan
                  </label>
                  <textarea
                    id="content-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    placeholder="Referensi visual, tautan aset, atau arahan produksi..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                {/* Expandable Schedule & Caption Section for progressive disclosure */}
                {mode === 'create' && (
                  <button
                    type="button"
                    onClick={() => setShowMoreFields((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-slate-500" />
                      Atur jadwal publikasi, caption & status (opsional)
                    </span>
                    {showMoreFields ? (
                      <ChevronUp className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                  </button>
                )}

                {(showMoreFields || mode !== 'create') && (
                  <div className="space-y-4 border-t border-slate-200 pt-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="content-date"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          Tanggal Publikasi {mode === 'schedule' && <span className="text-red-500">*</span>}
                        </label>
                        <input
                          id="content-date"
                          type="date"
                          value={form.publicationDate}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateField('publicationDate', val);
                            if (val && !form.publicationTime) {
                              updateField('publicationTime', '10:00');
                            }
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                        />
                        {errors.publicationDate && (
                          <p className="mt-1 text-xs font-medium text-red-600">
                            {errors.publicationDate}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="content-time"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          Jam Publikasi {mode === 'schedule' && <span className="text-red-500">*</span>}
                        </label>
                        <input
                          id="content-time"
                          type="time"
                          value={form.publicationTime}
                          onChange={(e) => updateField('publicationTime', e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                        />
                        {errors.publicationTime && (
                          <p className="mt-1 text-xs font-medium text-red-600">
                            {errors.publicationTime}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="content-status"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          Status Konten
                        </label>
                        <select
                          id="content-status"
                          value={form.status}
                          onChange={(e) => updateField('status', e.target.value as ContentStatus)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                        >
                          {CONTENT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="content-hook"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Contoh Hook / Pembuka
                      </label>
                      <input
                        id="content-hook"
                        type="text"
                        value={form.hook}
                        onChange={(e) => updateField('hook', e.target.value)}
                        placeholder="Kalimat pembuka yang menarik perhatian audiens..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="content-caption"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Caption Konten
                      </label>
                      <textarea
                        id="content-caption"
                        rows={3}
                        value={form.caption}
                        onChange={(e) => updateField('caption', e.target.value)}
                        placeholder="Tulis draf caption atau teks pengantar publikasi..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {mode === 'edit'
                ? 'Simpan Perubahan'
                : mode === 'schedule'
                  ? 'Simpan Jadwal'
                  : 'Simpan Ide'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
