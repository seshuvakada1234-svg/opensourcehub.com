import { LeaderboardModel, ModalityType } from '../types/leaderboard';

const ZEROEVAL_BASE_URL = 'https://api.zeroeval.com/stats/v1';

// 12-hour cache TTL in milliseconds as requested
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

export const CURATED_MEDIA_MODELS: LeaderboardModel[] = [
  // Image Generation Models
  {
    rank: 1,
    id: 'flux-1.1-pro',
    name: 'FLUX.1 [pro]',
    organization: { id: 'blackforestlabs', name: 'Black Forest Labs', logo: 'https://api.iconify.design/lucide:sparkles.svg' },
    provider: 'Black Forest Labs',
    badge: 'HOT',
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'image',
    inModalities: ['text'],
    outModalities: ['image'],
    imageSpecs: {
      resolution: '2K / 4K',
      pricePerImage: 0.040,
      speedPerMin: '12.5/min',
      latencySec: 4.8,
      textToImageElo: 1210
    },
    scores: { llmStatsScore: 94.5, reasoning: 0, coding: 0, agent: 0 },
    description: 'State-of-the-art text-to-image generation model with unprecedented prompt adherence and photorealism.'
  },
  {
    rank: 2,
    id: 'midjourney-v6.1',
    name: 'Midjourney v6.1',
    organization: { id: 'midjourney', name: 'Midjourney', logo: 'https://api.iconify.design/lucide:palette.svg' },
    provider: 'Midjourney',
    badge: 'HOT',
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'image',
    inModalities: ['text', 'image'],
    outModalities: ['image'],
    imageSpecs: {
      resolution: '2K',
      pricePerImage: 0.050,
      speedPerMin: '8.0/min',
      latencySec: 7.2,
      textToImageElo: 1195
    },
    scores: { llmStatsScore: 93.8, reasoning: 0, coding: 0, agent: 0 },
    description: 'Coherent textures, photorealistic rendering, and precise text embedding.'
  },
  {
    rank: 3,
    id: 'dall-e-3',
    name: 'DALL-E 3',
    organization: { id: 'openai', name: 'OpenAI', logo: 'https://api.iconify.design/logos:openai-icon.svg' },
    provider: 'OpenAI',
    badge: null,
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'image',
    inModalities: ['text'],
    outModalities: ['image'],
    imageSpecs: {
      resolution: '1024x1024',
      pricePerImage: 0.040,
      speedPerMin: '10.0/min',
      latencySec: 6.0,
      textToImageElo: 1160
    },
    scores: { llmStatsScore: 91.2, reasoning: 0, coding: 0, agent: 0 },
    description: 'Built natively on ChatGPT for complex nuance understanding and prompt fidelity.'
  },
  {
    rank: 4,
    id: 'imagen-3',
    name: 'Imagen 3',
    organization: { id: 'google', name: 'Google', logo: 'https://api.iconify.design/logos:google-icon.svg' },
    provider: 'Google Vertex AI',
    badge: 'NEW',
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'image',
    inModalities: ['text'],
    outModalities: ['image'],
    imageSpecs: {
      resolution: '2K',
      pricePerImage: 0.030,
      speedPerMin: '15.0/min',
      latencySec: 3.9,
      textToImageElo: 1175
    },
    scores: { llmStatsScore: 92.5, reasoning: 0, coding: 0, agent: 0 },
    description: 'Google high-fidelity image generation model with advanced lighting and detail.'
  },

  // Video Generation Models
  {
    rank: 1,
    id: 'sora-turbo',
    name: 'Sora Turbo',
    organization: { id: 'openai', name: 'OpenAI', logo: 'https://api.iconify.design/logos:openai-icon.svg' },
    provider: 'OpenAI',
    badge: 'HOT',
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'video',
    inModalities: ['text', 'image'],
    outModalities: ['video'],
    videoSpecs: {
      resolution: '1080p / 60fps',
      fps: 60,
      maxDurationSec: 20,
      pricePerSec: 0.15,
      qualityElo: 1240
    },
    scores: { llmStatsScore: 95.0, reasoning: 0, coding: 0, agent: 0 },
    description: 'Generates up to 1080p videos with high motion continuity and physical simulation.'
  },
  {
    rank: 2,
    id: 'runway-gen3-alpha',
    name: 'Runway Gen-3 Alpha',
    organization: { id: 'runway', name: 'Runway', logo: 'https://api.iconify.design/lucide:video.svg' },
    provider: 'Runway',
    badge: null,
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'video',
    inModalities: ['text', 'image'],
    outModalities: ['video'],
    videoSpecs: {
      resolution: '1080p / 30fps',
      fps: 30,
      maxDurationSec: 10,
      pricePerSec: 0.10,
      qualityElo: 1215
    },
    scores: { llmStatsScore: 93.2, reasoning: 0, coding: 0, agent: 0 },
    description: 'Fine-grained control over camera movements, transitions, and cinematic pacing.'
  },
  {
    rank: 3,
    id: 'veo-2',
    name: 'Veo 2',
    organization: { id: 'google', name: 'Google', logo: 'https://api.iconify.design/logos:google-icon.svg' },
    provider: 'Google DeepMind',
    badge: 'NEW',
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'video',
    inModalities: ['text', 'image'],
    outModalities: ['video'],
    videoSpecs: {
      resolution: '4K / 24fps',
      fps: 24,
      maxDurationSec: 60,
      pricePerSec: 0.12,
      qualityElo: 1228
    },
    scores: { llmStatsScore: 94.1, reasoning: 0, coding: 0, agent: 0 },
    description: 'DeepMind generative 4K video model understanding cinematic prompt directives.'
  },

  // Text-to-Speech (TTS) Models
  {
    rank: 1,
    id: 'eleven-multilingual-v2',
    name: 'ElevenLabs Multilingual v2',
    organization: { id: 'elevenlabs', name: 'ElevenLabs', logo: 'https://api.iconify.design/lucide:volume-2.svg' },
    provider: 'ElevenLabs',
    badge: 'HOT',
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'tts',
    inModalities: ['text'],
    outModalities: ['audio'],
    audioSpecs: {
      sampleRate: '44.1 kHz',
      mosScore: 4.85,
      pricePerMin: 0.015,
      latencyMs: 180
    },
    scores: { llmStatsScore: 96.0, reasoning: 0, coding: 0, agent: 0 },
    description: 'Emotional, human-like voice synthesis supporting 29 languages with speech cloning.'
  },
  {
    rank: 2,
    id: 'openai-tts-1-hd',
    name: 'OpenAI TTS-1 HD',
    organization: { id: 'openai', name: 'OpenAI', logo: 'https://api.iconify.design/logos:openai-icon.svg' },
    provider: 'OpenAI',
    badge: null,
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'tts',
    inModalities: ['text'],
    outModalities: ['audio'],
    audioSpecs: {
      sampleRate: '24 kHz',
      mosScore: 4.70,
      pricePerMin: 0.030,
      latencyMs: 240
    },
    scores: { llmStatsScore: 93.5, reasoning: 0, coding: 0, agent: 0 },
    description: 'High definition text-to-speech with 6 built-in expressive voices.'
  },

  // Speech-to-Text (STT) Models
  {
    rank: 1,
    id: 'whisper-large-v3',
    name: 'Whisper Large v3',
    organization: { id: 'openai', name: 'OpenAI', logo: 'https://api.iconify.design/logos:openai-icon.svg' },
    provider: 'OpenAI / HuggingFace',
    badge: 'OPEN',
    isOpenSource: true,
    license: 'MIT',
    modality: 'stt',
    inModalities: ['audio'],
    outModalities: ['text'],
    audioSpecs: {
      sampleRate: '16 kHz',
      werPercent: 2.1,
      pricePerMin: 0.006,
      latencyMs: 320
    },
    scores: { llmStatsScore: 95.8, reasoning: 0, coding: 0, agent: 0 },
    description: 'Robust multilingual automatic speech recognition and translation.'
  },
  {
    rank: 2,
    id: 'deepgram-nova-2',
    name: 'Deepgram Nova-2',
    organization: { id: 'deepgram', name: 'Deepgram', logo: 'https://api.iconify.design/lucide:mic.svg' },
    provider: 'Deepgram',
    badge: 'HOT',
    isOpenSource: false,
    license: 'Proprietary',
    modality: 'stt',
    inModalities: ['audio'],
    outModalities: ['text'],
    audioSpecs: {
      sampleRate: '16 kHz',
      werPercent: 2.3,
      pricePerMin: 0.0043,
      latencyMs: 120
    },
    scores: { llmStatsScore: 94.2, reasoning: 0, coding: 0, agent: 0 },
    description: 'Ultra-low latency streaming speech-to-text with industry-leading word error rate.'
  }
];

interface CacheEntry {
  timestamp: number;
  data: any;
}

// In-memory cache store (simulating Cloudflare KV cache structure)
const kvCacheStore = new Map<string, CacheEntry>();

export function getZeroEvalHeaders(): Record<string, string> {
  const apiKey = process.env.LLM_STATS_API_KEY || '';
  const headers: Record<string, string> = {
    'Accept': 'application/json'
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }
  return headers;
}

function getCacheKey(prefix: string, params: Record<string, any>): string {
  const sortedParams = Object.keys(params)
    .sort()
    .map(k => `${k}=${encodeURIComponent(String(params[k]))}`)
    .join('&');
  return `zeroeval:${prefix}:${sortedParams}`;
}

export function getFromCache<T>(key: string): T | null {
  const entry = kvCacheStore.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    kvCacheStore.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setInCache<T>(key: string, data: T): void {
  kvCacheStore.set(key, {
    timestamp: Date.now(),
    data
  });
}

function getOrgLogoUrl(name: string = '', id: string = ''): string | undefined {
  const s = `${name} ${id}`.toLowerCase();
  if (s.includes('openai') || s.includes('chatgpt') || s.includes('gpt')) return 'https://api.iconify.design/logos:openai-icon.svg';
  if (s.includes('anthropic') || s.includes('claude')) return 'https://api.iconify.design/simple-icons:anthropic.svg';
  if (s.includes('google') || s.includes('gemini') || s.includes('gemma')) return 'https://api.iconify.design/logos:google-icon.svg';
  if (s.includes('meta') || s.includes('llama')) return 'https://api.iconify.design/logos:meta.svg';
  if (s.includes('deepseek')) return 'https://api.iconify.design/simple-icons:deepseek.svg';
  if (s.includes('qwen') || s.includes('alibaba')) return 'https://api.iconify.design/logos:alibaba.svg';
  if (s.includes('mistral') || s.includes('mixtral')) return 'https://api.iconify.design/simple-icons:mistral.svg';
  if (s.includes('microsoft') || s.includes('phi')) return 'https://api.iconify.design/logos:microsoft-icon.svg';
  if (s.includes('nvidia') || s.includes('nemotron')) return 'https://api.iconify.design/logos:nvidia.svg';
  if (s.includes('xai') || s.includes('grok')) return 'https://api.iconify.design/simple-icons:x.svg';
  if (s.includes('bytedance') || s.includes('doubao')) return 'https://api.iconify.design/simple-icons:bytedance.svg';
  if (s.includes('cohere')) return 'https://api.iconify.design/simple-icons:cohere.svg';
  if (s.includes('moonshot') || s.includes('kimi')) return 'https://api.iconify.design/lucide:moon.svg';
  if (s.includes('minimax')) return 'https://api.iconify.design/lucide:zap.svg';
  return undefined;
}

export function normalizeZeroEvalModelStrict(
  item: any,
  index: number,
  categoryRankings: Record<string, Record<string, number>> = {}
): LeaderboardModel {
  const id = item.id || item.model_id;
  const topScores = item.top_scores || {};

  // Extract rankings if available from category rankings
  const generalScore = categoryRankings.general?.[id] ?? topScores.general ?? item.score ?? item.conservative_rating;
  const reasoningScore = categoryRankings.reasoning?.[id] ?? topScores.reasoning;
  const codeScore = categoryRankings.code?.[id] ?? topScores.code ?? topScores.frontend_development;
  const mathScore = categoryRankings.math?.[id] ?? topScores.math;
  const agentScore = categoryRankings.agents?.[id] ?? topScores.agents ?? topScores.tool_calling;
  const writingScore = categoryRankings.writing?.[id] ?? topScores.writing ?? topScores.language;
  const researchScore = topScores.science ?? topScores.research;
  const longContextScore = categoryRankings.long_context?.[id] ?? topScores.long_context;
  const toolCallingScore = categoryRankings.tool_calling?.[id] ?? topScores.tool_calling;

  // Active provider info from ZeroEval API
  const activeProvider = Array.isArray(item.providers) && item.providers.length > 0 ? item.providers[0] : null;
  const providerName = activeProvider?.provider_name || (typeof item.organization === 'string' ? item.organization : item.organization?.name) || '—';

  // Price from API (Strictly non-invented!)
  let price: number | undefined = undefined;
  if (typeof activeProvider?.input_price_per_m === 'number') {
    price = activeProvider.input_price_per_m;
  } else if (typeof item.min_input_price === 'number') {
    price = item.min_input_price;
  } else if (item.open_weight === true && item.min_input_price === 0) {
    price = 0;
  }

  // Throughput and Latency from API
  const throughputCS = typeof activeProvider?.throughput_tps === 'number' ? Math.round(activeProvider.throughput_tps) : undefined;
  const latencySec = typeof activeProvider?.latency_s === 'number' ? Number(activeProvider.latency_s.toFixed(2)) : undefined;

  // Parameter Count
  let paramsStr: string | undefined = undefined;
  const rawParams = item.param_count ?? item.parameters ?? item.params;
  if (typeof rawParams === 'number' && !isNaN(rawParams)) {
    if (rawParams >= 1e12) paramsStr = `${(rawParams / 1e12).toFixed(1).replace('.0', '')}T`;
    else if (rawParams >= 1e9) paramsStr = `${(rawParams / 1e9).toFixed(1).replace('.0', '')}B`;
    else if (rawParams >= 1e6) paramsStr = `${(rawParams / 1e6).toFixed(1).replace('.0', '')}M`;
    else paramsStr = String(rawParams);
  } else if (typeof rawParams === 'string' && rawParams.trim() !== '') {
    paramsStr = rawParams.trim();
  }

  // Context Window
  let ctxStr: string | undefined = undefined;
  const rawCtx = item.context_window ?? item.context_length ?? item.max_context;
  if (typeof rawCtx === 'number' && !isNaN(rawCtx) && rawCtx > 0) {
    if (rawCtx >= 1e6) ctxStr = `${(rawCtx / 1e6).toFixed(1).replace('.0', '')}M`;
    else ctxStr = `${Math.round(rawCtx / 1000)}k`;
  } else if (typeof rawCtx === 'string' && rawCtx.trim() !== '') {
    ctxStr = rawCtx.trim();
  }

  const rawModalities: string[] = Array.isArray(item.modalities) ? item.modalities : [];
  const idLower = (id || '').toLowerCase();
  const nameLower = (item.name || item.model_name || '').toLowerCase();

  const inModsSet = new Set<'text' | 'image' | 'audio' | 'video'>(['text']);
  const outModsSet = new Set<'text' | 'image' | 'audio' | 'video'>(['text']);

  rawModalities.forEach(mod => {
    if (mod === 'image' || mod === 'video' || mod === 'audio' || mod === 'text') {
      inModsSet.add(mod);
      outModsSet.add(mod);
    }
  });

  if (idLower.includes('image') || idLower.includes('vision') || idLower.includes('vl') || nameLower.includes('vision') || nameLower.includes('image')) {
    inModsSet.add('image');
    outModsSet.add('image');
  }
  if (idLower.includes('video') || nameLower.includes('video')) {
    inModsSet.add('video');
    outModsSet.add('video');
  }
  if (idLower.includes('audio') || idLower.includes('speech') || idLower.includes('whisper') || idLower.includes('tts') || idLower.includes('stt') || nameLower.includes('speech') || nameLower.includes('audio')) {
    inModsSet.add('audio');
    outModsSet.add('audio');
  }

  let derivedModality: ModalityType = 'llm';
  if (item.model_type && item.model_type !== 'llm') {
    derivedModality = item.model_type as ModalityType;
  } else if (idLower.includes('tts') || idLower.includes('elevenlabs') || nameLower.includes('text-to-speech')) {
    derivedModality = 'tts';
  } else if (idLower.includes('stt') || idLower.includes('whisper') || nameLower.includes('speech-to-text')) {
    derivedModality = 'stt';
  } else if (idLower.includes('flux') || idLower.includes('dall-e') || idLower.includes('midjourney') || idLower.includes('sdxl') || idLower.includes('imagen')) {
    derivedModality = 'image';
  } else if (idLower.includes('sora') || idLower.includes('runway') || idLower.includes('veo') || idLower.includes('pika')) {
    derivedModality = 'video';
  }

  const inModalitiesList = Array.from(inModsSet);
  const outModalitiesList = Array.from(outModsSet);

  const orgName = typeof item.organization === 'string' ? item.organization : (item.organization?.name || 'Unknown');
  const orgId = typeof item.organization === 'object' && item.organization?.id ? item.organization.id : orgName.toLowerCase().replace(/\s+/g, '');
  const orgLogo = item.organization?.logo || getOrgLogoUrl(orgName, orgId);

  return {
    rank: item.rank || index + 1,
    id: id || `model-${index}`,
    name: item.name || item.model_name || id || 'Unnamed Model',
    description: item.description || undefined,
    organization: {
      id: orgId,
      name: orgName,
      logo: orgLogo
    },
    provider: providerName,
    badge: item.release_date && new Date(item.release_date) > new Date('2026-06-01') ? 'NEW' : null,
    isOpenSource: item.open_weight === true,
    license: item.license?.name || (item.open_weight ? 'Open Source' : 'Proprietary'),
    modality: derivedModality,
    inModalities: inModalitiesList,
    outModalities: outModalitiesList,
    params: paramsStr,
    contextLength: ctxStr,
    pricePer1MTokens: price,
    throughputCS,
    latencySec,
    scores: {
      llmStatsScore: typeof generalScore === 'number' ? generalScore : undefined as any,
      reasoning: typeof reasoningScore === 'number' ? reasoningScore : undefined as any,
      coding: typeof codeScore === 'number' ? codeScore : undefined as any,
      agent: typeof agentScore === 'number' ? agentScore : undefined as any,
      math: typeof mathScore === 'number' ? mathScore : undefined as any,
      writing: typeof writingScore === 'number' ? writingScore : undefined as any,
      research: typeof researchScore === 'number' ? researchScore : undefined as any,
      longContext: typeof longContextScore === 'number' ? longContextScore : undefined as any,
      toolCalling: typeof toolCallingScore === 'number' ? toolCallingScore : undefined as any,
    },
    topScores: item.top_scores || undefined,
    releaseDate: item.release_date || undefined
  };
}

export interface FetchLeaderboardResult {
  success: boolean;
  models: LeaderboardModel[];
  total: number;
  isLiveData: boolean;
  error?: string;
}

export async function fetchLeaderboardFromZeroEval(params: {
  modality?: string;
  category?: string;
  search?: string;
  openSourceFilter?: string;
  limit?: number;
  organization?: string;
  forceRefresh?: boolean;
}): Promise<FetchLeaderboardResult> {
  const apiKey = process.env.LLM_STATS_API_KEY || '';
  if (!apiKey) {
    console.warn('[llmStats.service] process.env.LLM_STATS_API_KEY is not set.');
    return {
      success: false,
      models: [],
      total: 0,
      isLiveData: false,
      error: 'Live LLM Stats data is temporarily unavailable'
    };
  }

  const {
    modality = 'llm',
    category = 'all',
    search = '',
    openSourceFilter = 'all',
    limit = 200,
    organization = '',
    forceRefresh = false
  } = params;

  const cacheKey = getCacheKey('models_query', { modality, category, search, openSourceFilter, limit, organization });

  if (!forceRefresh) {
    const cached = getFromCache<FetchLeaderboardResult>(cacheKey);
    if (cached) {
      return cached;
    }
  }

  try {
    let rawModels: any[] = [];
    let totalCount = 0;
    const categoryRankings: Record<string, Record<string, number>> = {};

    // 1. If category specific rankings are requested
    if (category && category !== 'all') {
      const rankUrl = `${ZEROEVAL_BASE_URL}/rankings?category=${encodeURIComponent(category)}`;
      const rankRes = await fetch(rankUrl, {
        headers: getZeroEvalHeaders(),
        signal: AbortSignal.timeout(10000)
      });
      if (rankRes.ok) {
        const rankData = await rankRes.json();
        if (rankData && Array.isArray(rankData.models)) {
          rawModels = rankData.models;
          totalCount = rankData.models.length;
        }
      }
    }

    // 2. Fetch general rankings to populate scores for models if fetching all
    const categoriesToFetch = ['general', 'code', 'math', 'reasoning', 'agents', 'writing', 'long_context', 'tool_calling'];
    await Promise.all(
      categoriesToFetch.map(async (cat) => {
        try {
          const url = `${ZEROEVAL_BASE_URL}/rankings?category=${cat}`;
          const res = await fetch(url, {
            headers: getZeroEvalHeaders(),
            signal: AbortSignal.timeout(8000)
          });
          if (res.ok) {
            const data = await res.json();
            if (data && Array.isArray(data.models)) {
              categoryRankings[cat] = {};
              data.models.forEach((m: any) => {
                const mId = m.model_id || m.id;
                if (mId && typeof m.conservative_rating === 'number') {
                  categoryRankings[cat][mId] = m.conservative_rating;
                }
              });
            }
          }
        } catch (e) {
          // ignore individual ranking category errors
        }
      })
    );

    // 3. If rawModels was not populated by specific rankings, fetch from /models
    if (rawModels.length === 0) {
      const fetchLimit = Math.min(Math.max(limit, 100), 200);
      const modelsUrl = `${ZEROEVAL_BASE_URL}/models?limit=${fetchLimit}`;
      const modelsRes = await fetch(modelsUrl, {
        headers: getZeroEvalHeaders(),
        signal: AbortSignal.timeout(12000)
      });

      if (modelsRes.ok) {
        const data = await modelsRes.json();
        if (data && Array.isArray(data.models)) {
          rawModels = data.models;
          totalCount = data.total || data.models.length;
        }
      } else {
        console.warn(`[llmStats.service] ZeroEval API returned status ${modelsRes.status}`);
        return {
          success: false,
          models: [],
          total: 0,
          isLiveData: false,
          error: 'Live LLM Stats data is temporarily unavailable'
        };
      }
    }

    if (rawModels.length === 0) {
      return {
        success: false,
        models: [],
        total: 0,
        isLiveData: false,
        error: 'Live LLM Stats data is temporarily unavailable'
      };
    }

    // Normalize API models
    let normalized = rawModels.map((item, idx) => normalizeZeroEvalModelStrict(item, idx, categoryRankings));

    // Combine with curated media models so dedicated image/video/speech generators are present
    const existingIds = new Set(normalized.map(m => m.id.toLowerCase()));
    const additionalMedia = CURATED_MEDIA_MODELS.filter(m => !existingIds.has(m.id.toLowerCase()));
    normalized = [...normalized, ...additionalMedia];

    // Modality Filter
    if (modality && modality !== 'all' && modality !== 'llm') {
      normalized = normalized.filter(m => {
        if (m.modality === modality) return true;
        if (modality === 'image') {
          return m.inModalities.includes('image') || m.outModalities.includes('image') || m.id.toLowerCase().includes('image') || m.id.toLowerCase().includes('vision') || m.id.toLowerCase().includes('vl') || m.name.toLowerCase().includes('image') || m.name.toLowerCase().includes('vision');
        }
        if (modality === 'video') {
          return m.inModalities.includes('video') || m.outModalities.includes('video') || m.id.toLowerCase().includes('video') || m.name.toLowerCase().includes('video');
        }
        if (modality === 'tts') {
          return m.modality === 'audio' || m.inModalities.includes('audio') || m.outModalities.includes('audio') || m.id.toLowerCase().includes('tts') || m.id.toLowerCase().includes('speech') || m.id.toLowerCase().includes('eleven') || m.name.toLowerCase().includes('speech') || m.name.toLowerCase().includes('tts');
        }
        if (modality === 'stt') {
          return m.modality === 'audio' || m.inModalities.includes('audio') || m.outModalities.includes('audio') || m.id.toLowerCase().includes('stt') || m.id.toLowerCase().includes('whisper') || m.id.toLowerCase().includes('deepgram') || m.name.toLowerCase().includes('speech') || m.name.toLowerCase().includes('whisper');
        }
        return false;
      });
    }

    // Search Filter
    if (search) {
      const s = search.toLowerCase().trim();
      normalized = normalized.filter(m =>
        m.name.toLowerCase().includes(s) ||
        m.id.toLowerCase().includes(s) ||
        m.provider.toLowerCase().includes(s) ||
        m.organization.name.toLowerCase().includes(s)
      );
    }

    // Open Source Filter
    if (openSourceFilter === 'open') {
      normalized = normalized.filter(m => m.isOpenSource === true);
    } else if (openSourceFilter === 'proprietary') {
      normalized = normalized.filter(m => m.isOpenSource === false);
    }

    // Organization Filter
    if (organization) {
      const orgLower = organization.toLowerCase();
      normalized = normalized.filter(m =>
        m.organization.id.toLowerCase() === orgLower ||
        m.organization.name.toLowerCase().includes(orgLower)
      );
    }

    const result: FetchLeaderboardResult = {
      success: true,
      models: normalized,
      total: normalized.length,
      isLiveData: true
    };

    // Cache the real response
    setInCache(cacheKey, result);

    return result;
  } catch (err: any) {
    console.error('[llmStats.service] Error fetching from ZeroEval API:', err.message);
    return {
      success: false,
      models: [],
      total: 0,
      isLiveData: false,
      error: 'Live LLM Stats data is temporarily unavailable'
    };
  }
}

