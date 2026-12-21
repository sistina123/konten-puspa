import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '1mb' }));

interface GenerateIdeasRequest {
  topic?: unknown;
  audience?: unknown;
  platform?: unknown;
  goal?: unknown;
  count?: unknown;
}

interface GeneratedIdeaPayload {
  title: string;
  concept: string;
  description: string;
  recommendedFormat: string;
  recommendedPlatform: string;
  hook: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function parseErrorStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    const maybeStatus =
      (err as { status?: unknown }).status ??
      (err as { statusCode?: unknown }).statusCode;
    if (typeof maybeStatus === 'number' && maybeStatus >= 400 && maybeStatus < 600) {
      return maybeStatus;
    }
  }
  return 500;
}

function parseErrorMessage(err: unknown): { status: number; message: string } {
  const status = parseErrorStatus(err);
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key')
  ) {
    return {
      status: 403,
      message:
        'Akses Gemini API ditolak atau API key tidak valid. Periksa pengaturan GEMINI_API_KEY di panel Settings > Secrets.',
    };
  }

  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Batas kuota Gemini API sementara tercapai (429). Silakan coba beberapa saat lagi atau periksa kuota API key di Settings > Secrets.',
    };
  }

  if (status === 404 || lower.includes('not_found')) {
    return {
      status: 502,
      message:
        'Model Gemini yang diminta tidak ditemukan atau sementara tidak tersedia. Silakan coba lagi nanti.',
    };
  }

  if (lower.includes('fetch') || lower.includes('network') || lower.includes('timeout')) {
    return {
      status: 503,
      message:
        'Tidak dapat terhubung ke layanan Gemini API. Periksa koneksi jaringan dan coba kembali.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message:
      'Terjadi kendala saat menghasilkan ide dari Gemini API. Silakan coba kembali beberapa saat lagi.',
  };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
});

app.post('/api/generate-ideas', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as GenerateIdeasRequest;

  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const audience = typeof body.audience === 'string' ? body.audience.trim() : '';
  const platform = typeof body.platform === 'string' ? body.platform.trim() : 'Semua Platform';
  const goal = typeof body.goal === 'string' ? body.goal.trim() : 'Edukasi';
  const parsedCount = Number(body.count);
  const count = Number.isFinite(parsedCount)
    ? Math.min(10, Math.max(1, Math.round(parsedCount)))
    : 5;

  if (topic.length < 3) {
    res.status(400).json({
      error: 'Topik utama minimal 3 karakter agar AI dapat menghasilkan ide yang relevan.',
    });
    return;
  }

  if (audience.length < 2) {
    res.status(400).json({
      error: 'Target audiens wajib diisi agar ide konten tepat sasaran.',
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Layanan AI belum dikonfigurasi karena GEMINI_API_KEY belum tersedia di server. Tambahkan API key melalui panel Settings > Secrets untuk menggunakan AI Content Idea Generator.',
    });
    return;
  }

  const systemInstruction = [
    'Anda adalah seorang Senior Content Strategist dan Creative Director berbahasa Indonesia yang membantu tim komunikasi, publikasi, dan media sosial.',
    'Tugas Anda adalah menghasilkan ide konten orisinal, tajam, praktis, relevan dengan topik, target audiens, platform, dan tujuan yang diminta.',
    'Aturan wajib:',
    '1. Gunakan Bahasa Indonesia yang natural, profesional, dan menarik.',
    '2. Setiap ide HARUS memiliki sudut pandang (angle) yang berbeda satu sama lain — dilarang mengulang gagasan atau struktur yang mirip.',
    '3. Variasikan pendekatan seperti storytelling, studi kasus, mitos vs fakta, checklist praktis, behind-the-scenes, perbandingan, panduan langkah-demi-langkah, atau opini berbasis data sesuai jumlah yang diminta.',
    '4. Contoh hook/pembuka harus spesifik, memancing rasa ingin tahu atau relevansi langsung dalam 1–2 kalimat.',
    '5. Sesuaikan rekomendasi format dengan karakteristik platform (misalnya Carousel/Reels/Story untuk Instagram, Thread/Utas untuk X, Artikel/Post Carousel PDF untuk LinkedIn, Short Video untuk TikTok/YouTube Shorts, Artikel Blog untuk Website).',
    '6. Kembalikan tepat sejumlah ide yang diminta dalam format JSON sesuai skema.',
  ].join('\n');

  const userPrompt = [
    `Buatkan tepat ${count} ide konten media sosial/publikasi yang berbeda sudut pandang dengan detail berikut:`,
    `- Topik utama: ${topic}`,
    `- Target audiens: ${audience}`,
    `- Platform publikasi utama: ${platform}`,
    `- Tujuan konten: ${goal}`,
    '',
    'Pastikan setiap objek memiliki: title (judul konten), concept (konsep konten singkat & sudut pandangnya), description (deskripsi eksekusi konten secara jelas 2-3 kalimat), recommendedFormat (rekomendasi format konten), recommendedPlatform (rekomendasi platform publikasi), dan hook (contoh hook atau kalimat pembuka konten yang siap pakai).',
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: userPrompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            ideas: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: {
                    type: 'string',
                    description: 'Judul konten yang ringkas, kuat, dan relevan.',
                  },
                  concept: {
                    type: 'string',
                    description: 'Konsep inti dan sudut pandang kreatif konten.',
                  },
                  description: {
                    type: 'string',
                    description: 'Penjelasan alur atau isi konten yang perlu dibuat (2-3 kalimat).',
                  },
                  recommendedFormat: {
                    type: 'string',
                    description:
                      'Format konten yang direkomendasikan, misalnya Carousel, Reels, Video Pendek, Utas, Infografis, atau Artikel.',
                  },
                  recommendedPlatform: {
                    type: 'string',
                    description:
                      'Platform publikasi paling sesuai, misalnya Instagram, TikTok, LinkedIn, YouTube Shorts, X, atau Blog/Website.',
                  },
                  hook: {
                    type: 'string',
                    description: 'Contoh hook atau kalimat pembuka konten yang memikat audiens.',
                  },
                },
                required: [
                  'title',
                  'concept',
                  'description',
                  'recommendedFormat',
                  'recommendedPlatform',
                  'hook',
                ],
              },
            },
          },
          required: ['ideas'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'Gemini API mengembalikan respons kosong. Silakan coba generate ulang.',
      });
      return;
    }

    let parsed: { ideas?: unknown };
    try {
      parsed = JSON.parse(rawText) as { ideas?: unknown };
    } catch {
      res.status(502).json({
        error: 'Respons dari Gemini API tidak dapat diproses dalam format yang diharapkan. Silakan coba lagi.',
      });
      return;
    }

    if (!Array.isArray(parsed.ideas) || parsed.ideas.length === 0) {
      res.status(502).json({
        error: 'Gemini API tidak menghasilkan daftar ide yang valid. Silakan coba lagi dengan topik yang lebih spesifik.',
      });
      return;
    }

    const sanitizedIdeas: GeneratedIdeaPayload[] = parsed.ideas
      .map((item) => {
        const obj = (item ?? {}) as Record<string, unknown>;
        return {
          title: typeof obj.title === 'string' ? obj.title.trim() : '',
          concept: typeof obj.concept === 'string' ? obj.concept.trim() : '',
          description: typeof obj.description === 'string' ? obj.description.trim() : '',
          recommendedFormat:
            typeof obj.recommendedFormat === 'string' ? obj.recommendedFormat.trim() : '',
          recommendedPlatform:
            typeof obj.recommendedPlatform === 'string'
              ? obj.recommendedPlatform.trim()
              : platform,
          hook: typeof obj.hook === 'string' ? obj.hook.trim() : '',
        };
      })
      .filter((idea) => idea.title.length > 0 && idea.description.length > 0);

    if (sanitizedIdeas.length === 0) {
      res.status(502).json({
        error: 'Hasil ide yang dikembalikan tidak lengkap. Silakan coba generate ulang.',
      });
      return;
    }

    res.json({ ideas: sanitizedIdeas });
  } catch (err) {
    console.error('Gemini API error:', err);
    const { status, message } = parseErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

interface DailyRecommendationsRequest {
  dateKey?: unknown;
  existingTitles?: unknown;
  topPlatforms?: unknown;
  topCategories?: unknown;
  audiences?: unknown;
}

interface DailyRecommendationPayload {
  title: string;
  concept: string;
  description: string;
  category: string;
  recommendedFormat: string;
  recommendedPlatform: string;
  hook: string;
  reason: string;
}

app.post('/api/daily-recommendations', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as DailyRecommendationsRequest;

  const dateKey =
    typeof body.dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.dateKey)
      ? body.dateKey
      : new Date().toISOString().slice(0, 10);

  const existingTitles = Array.isArray(body.existingTitles)
    ? body.existingTitles
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .slice(0, 20)
    : [];
  const topPlatforms = Array.isArray(body.topPlatforms)
    ? body.topPlatforms
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .slice(0, 6)
    : ['Instagram', 'LinkedIn', 'TikTok'];
  const topCategories = Array.isArray(body.topCategories)
    ? body.topCategories
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .slice(0, 6)
    : ['Edukasi', 'Tips & Tutorial', 'Studi Kasus'];
  const audiences = Array.isArray(body.audiences)
    ? body.audiences
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .slice(0, 6)
    : ['Tim komunikasi, kreator, dan audiens digital'];

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Rekomendasi ide harian belum dapat dibuat karena GEMINI_API_KEY belum dikonfigurasi di server.',
    });
    return;
  }

  const systemInstruction = [
    'Anda adalah seorang Senior Content Strategist berbahasa Indonesia.',
    'Tugas Anda adalah menyusun tepat 3 rekomendasi ide konten harian yang segar, praktis, dan relevan untuk tanggal yang diberikan.',
    'Aturan wajib:',
    '1. Gunakan Bahasa Indonesia yang natural, tajam, dan siap dieksekusi oleh tim media sosial/komunikasi.',
    '2. Dilarang mengulang atau membuat variasi terlalu mirip dengan daftar judul konten yang sudah ada.',
    '3. Variasikan platform, format, dan sudut pandang di antara ketiga rekomendasi (misalnya 1 edukatif cepat, 1 cerita/studi kasus, 1 interaktif/engagement).',
    '4. Sertakan alasan singkat mengapa ide ini layak diprioritaskan hari ini.',
    '5. Kembalikan output JSON sesuai skema.',
  ].join('\n');

  const userPrompt = [
    `Tanggal rekomendasi: ${dateKey}`,
    `Platform utama tim saat ini: ${topPlatforms.join(', ')}`,
    `Kategori konten yang sering digunakan: ${topCategories.join(', ')}`,
    `Gambaran target audiens: ${audiences.join('; ')}`,
    existingTitles.length > 0
      ? `Judul konten yang SUDAH ADA (hindari duplikasi):\n- ${existingTitles.join('\n- ')}`
      : 'Belum ada judul sebelumnya.',
    '',
    'Buatkan 1 tema fokus harian (dailyTheme) singkat dan tepat 3 rekomendasi ide konten berbeda sudut pandang yang melengkapi kalender editorial tim.',
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: userPrompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            dailyTheme: {
              type: 'string',
              description: 'Tema fokus konten hari ini dalam 3-6 kata.',
            },
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: {
                    type: 'string',
                    description: 'Judul konten yang ringkas dan menarik.',
                  },
                  concept: {
                    type: 'string',
                    description: 'Konsep inti dan sudut pandang konten.',
                  },
                  description: {
                    type: 'string',
                    description: 'Deskripsi singkat pelaksanaan konten (2 kalimat).',
                  },
                  category: {
                    type: 'string',
                    description:
                      'Kategori konten (misalnya Edukasi, Tips & Tutorial, Studi Kasus, Behind the Scenes, Pengumuman, Opini & Insight, Testimoni, atau Produk & Layanan).',
                  },
                  recommendedFormat: {
                    type: 'string',
                    description:
                      'Format konten (Carousel, Reels / Video Pendek, Single Post / Infografis, Story Interaktif, Artikel Panjang, Utas (Thread), atau Video Edukasi).',
                  },
                  recommendedPlatform: {
                    type: 'string',
                    description:
                      'Platform publikasi (Instagram, TikTok, LinkedIn, YouTube Shorts, X (Twitter), atau Blog / Website).',
                  },
                  hook: {
                    type: 'string',
                    description: 'Contoh kalimat pembuka/hook yang siap pakai.',
                  },
                  reason: {
                    type: 'string',
                    description: 'Alasan singkat mengapa ide ini relevan untuk dibuat hari ini.',
                  },
                },
                required: [
                  'title',
                  'concept',
                  'description',
                  'category',
                  'recommendedFormat',
                  'recommendedPlatform',
                  'hook',
                  'reason',
                ],
              },
            },
          },
          required: ['dailyTheme', 'recommendations'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'Gemini API mengembalikan respons kosong untuk rekomendasi harian.',
      });
      return;
    }

    let parsed: { dailyTheme?: unknown; recommendations?: unknown };
    try {
      parsed = JSON.parse(rawText) as { dailyTheme?: unknown; recommendations?: unknown };
    } catch {
      res.status(502).json({
        error: 'Respons rekomendasi harian dari Gemini API tidak dapat diproses.',
      });
      return;
    }

    if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
      res.status(502).json({
        error: 'Tidak ada rekomendasi harian yang valid dari Gemini API.',
      });
      return;
    }

    const recommendations: DailyRecommendationPayload[] = parsed.recommendations
      .map((item) => {
        const obj = (item ?? {}) as Record<string, unknown>;
        return {
          title: typeof obj.title === 'string' ? obj.title.trim() : '',
          concept: typeof obj.concept === 'string' ? obj.concept.trim() : '',
          description: typeof obj.description === 'string' ? obj.description.trim() : '',
          category:
            typeof obj.category === 'string' && obj.category.trim()
              ? obj.category.trim()
              : 'Edukasi',
          recommendedFormat:
            typeof obj.recommendedFormat === 'string' && obj.recommendedFormat.trim()
              ? obj.recommendedFormat.trim()
              : 'Carousel',
          recommendedPlatform:
            typeof obj.recommendedPlatform === 'string' && obj.recommendedPlatform.trim()
              ? obj.recommendedPlatform.trim()
              : 'Instagram',
          hook: typeof obj.hook === 'string' ? obj.hook.trim() : '',
          reason: typeof obj.reason === 'string' ? obj.reason.trim() : '',
        };
      })
      .filter((r) => r.title.length > 0 && r.description.length > 0)
      .slice(0, 3);

    if (recommendations.length === 0) {
      res.status(502).json({
        error: 'Hasil rekomendasi ide harian tidak lengkap. Silakan coba perbarui.',
      });
      return;
    }

    const dailyTheme =
      typeof parsed.dailyTheme === 'string' && parsed.dailyTheme.trim()
        ? parsed.dailyTheme.trim()
        : 'Ide Editorial Harian';

    res.json({
      dateKey,
      generatedAt: new Date().toISOString(),
      theme: dailyTheme,
      recommendations,
    });
  } catch (err) {
    console.error('Daily recommendations Gemini error:', err);
    const { status, message } = parseErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Content Planner server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
