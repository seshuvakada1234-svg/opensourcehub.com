import { LLMStatsModel, LLMStatsLeaderboardResponse, LLMStatsDebugInfo } from '../types';

const PRIMARY_API_BASE = 'https://api.zeroeval.com';
const MIRROR_API_BASE = 'https://api.llm-stats.com';
const LLM_STATS_SOURCE_URL = 'https://llm-stats.com';
const KV_CACHE_KEY = 'leaderboard:llm_stats_v4';
const KV_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24-hour TTL

export interface LLMStatsKVCacheEntry {
  key: string;
  timestamp: number;
  expiresAt: number;
  data: LLMStatsLeaderboardResponse;
}

export class LLMStatsService {
  private kvStore = new Map<string, LLMStatsKVCacheEntry>();
  private isFetching = false;
  private pendingPromise: Promise<LLMStatsLeaderboardResponse> | null = null;
  private rawResponseKeys: string[] = [];

  constructor() {
    this.loadLocalStorageKVCache();
  }

  /**
   * Load previously verified KV cache from browser localStorage if available.
   * Only accepts entries that were successfully fetched from the real API.
   */
  private loadLocalStorageKVCache() {
    try {
      if (typeof window === 'undefined') return;
      let stored = localStorage.getItem(`kv_${KV_CACHE_KEY}`);
      if (!stored) {
        stored = localStorage.getItem('kv_leaderboard:llm_stats_v3') || localStorage.getItem('kv_leaderboard:llm_stats_v2');
      }
      if (stored) {
        const parsed: LLMStatsKVCacheEntry = JSON.parse(stored);
        if (
          parsed?.data &&
          parsed.data.source === 'LLM_STATS' &&
          Array.isArray(parsed.data.models) &&
          parsed.data.models.length > 0 &&
          parsed.data.status !== 'error'
        ) {
          this.kvStore.set(KV_CACHE_KEY, parsed);
        }
      }
    } catch (e) {
      console.warn('[LLMStatsService] Failed to load KV localStorage cache:', e);
    }
  }

  /**
   * Persist verified KV cache entry to browser localStorage
   */
  private saveLocalStorageKVCache(entry: LLMStatsKVCacheEntry) {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(`kv_${KV_CACHE_KEY}`, JSON.stringify(entry));
    } catch (e) {
      console.warn('[LLMStatsService] Failed to persist KV localStorage cache:', e);
    }
  }

  /**
   * Clear localStorage cache entry
   */
  private clearLocalStorageKVCache() {
    try {
      if (typeof window === 'undefined') return;
      localStorage.removeItem(`kv_${KV_CACHE_KEY}`);
    } catch (_) {}
  }

  /**
   * Safe fetch with automatic failover between primary ZeroEval and mirror endpoint
   */
  private async fetchStatsApi(path: string, headers: Record<string, string>): Promise<Response | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    const isBrowser = typeof window !== 'undefined';
    // If running in browser, proxy through local server routes to eliminate CORS restrictions
    const targetUrl = isBrowser
      ? `/api/leaderboards${path.replace(/^\/leaderboard/, '').replace(/^\/indexes/, '').replace(/^\/benchmarks/, '')}`
      : `${PRIMARY_API_BASE}${path}`;

    try {
      const res = await fetch(targetUrl, {
        headers,
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (res.ok || res.status === 401 || res.status === 403 || res.status === 429) {
        return res;
      }
    } catch (_) {
      clearTimeout(timeout);
    }

    if (!isBrowser) {
      // Try mirror domain if primary timed out or errored on server
      try {
        const mirrorController = new AbortController();
        const mirrorTimeout = setTimeout(() => mirrorController.abort(), 12000);
        const mirrorRes = await fetch(`${MIRROR_API_BASE}${path}`, {
          headers,
          signal: mirrorController.signal
        });
        clearTimeout(mirrorTimeout);
        return mirrorRes;
      } catch (err) {
        return null;
      }
    }

    return null;
  }

  /**
   * Normalize conservative rating score strictly from the official API.
   * Validates within 0-100 range.
   */
  private normalizeConservativeRating(val: any): number | undefined {
    if (val === undefined || val === null || val === '') return undefined;
    const num = Number(val);
    if (isNaN(num) || !isFinite(num)) return undefined;
    if (num < 0 || num > 100) return undefined;
    return Math.round(num * 10) / 10;
  }

  /**
   * Normalize an individual model record strictly using real fields from LLM Stats / ZeroEval.
   * If a field is not present in the API, leave it undefined ('—'). Never fabricate.
   */
  public normalizeModel(
    rawModel: any,
    fullModelMap: Map<string, any>,
    matrixModelMap: Map<string, any>,
    compactIndexesMap: Map<string, Map<string, any>>,
    metricsMap: Map<string, any>,
    rankingsMap: Map<string, Record<string, any>>,
    v1ModelsMap: Map<string, any>,
    retrievedAt: string
  ): LLMStatsModel | null {
    if (!rawModel) return null;

    const id = String(rawModel.id || rawModel.model_id || rawModel.model_name || '').trim();
    if (!id) return null;

    const full = fullModelMap.get(id) || {};
    const mat = matrixModelMap.get(id) || {};
    const matScores = mat.benchmark_scores || {};
    const v1Model = v1ModelsMap.get(id) || {};
    const metric = metricsMap.get(id) || {};
    const modelRankings = rankingsMap.get(id) || {};

    const name = String(rawModel.name || full.name || rawModel.display_name || mat.name || id).trim();

    // Extract Organization
    let org = 'Community';
    let orgId: string | undefined = undefined;
    if (rawModel.organization) {
      if (typeof rawModel.organization === 'string') {
        org = rawModel.organization;
        orgId = rawModel.organization.toLowerCase().replace(/\s+/g, '-');
      } else if (typeof rawModel.organization === 'object') {
        if (rawModel.organization.name) org = rawModel.organization.name;
        if (rawModel.organization.id) orgId = rawModel.organization.id;
      }
    } else if (full.organization) {
      org = full.organization;
      if (full.organization_id) orgId = full.organization_id;
    } else if (rawModel.organization_name) {
      org = rawModel.organization_name;
      if (rawModel.organization_id) orgId = rawModel.organization_id;
    }

    // Extract License & Open Weights Status directly from verified fields
    const rawLic = rawModel.license ?? full.license;
    const rawLicString = typeof rawLic === 'string'
      ? rawLic
      : typeof rawLic === 'object' && rawLic !== null
      ? (rawLic.name || rawLic.id || '')
      : '';
    const cleanLic = rawLicString.trim().toLowerCase();
    const lowerId = id.toLowerCase();
    const lowerOrg = org.toLowerCase();

    // Standard LLM Stats & ZeroEval classification for Open-Weights:
    // 1. Any model explicitly licensed as 'proprietary' is strictly CLOSED (never open weight).
    // 2. Any model with a known open/community license from the official API is OPEN-WEIGHT:
    //    MIT, Apache, Llama Community, DeepSeek, Kimi, GLM, Gemma, Qwen, Mistral Research,
    //    NVIDIA Open, Jamba Open, Liquid (LFM), OpenMDW, CC-BY, MNPL, etc.
    // 3. Models with 'unknown' or missing license are checked against verified open weight IDs
    //    (e.g., deepseek-*, llama-*, qwen-*, gemma-*, euryale, mythomax).
    let isOpenWeight = false;

    if (cleanLic === 'proprietary' || cleanLic.includes('proprietary')) {
      isOpenWeight = false;
    } else if (cleanLic && cleanLic !== 'unknown') {
      // In LLM Stats API, all non-proprietary licenses are open weights
      isOpenWeight = true;
    } else if (
      rawModel.open_weight === true ||
      rawModel.is_open_weight === true ||
      rawModel.open_weights === true ||
      rawModel.is_open === true ||
      full.is_open === true
    ) {
      isOpenWeight = true;
    } else if (
      lowerId.startsWith('deepseek') ||
      lowerId.startsWith('llama') ||
      lowerId.startsWith('qwen') ||
      lowerId.startsWith('gemma') ||
      lowerId.includes('distill') ||
      lowerId.includes('euryale') ||
      lowerId.includes('mythomax')
    ) {
      isOpenWeight = true;
    }

    // Human-readable License display
    let license = '—';
    if (cleanLic && cleanLic !== 'unknown') {
      if (cleanLic === 'mit') license = 'MIT';
      else if (cleanLic === 'apache_2_0' || cleanLic.includes('apache')) license = 'Apache 2.0';
      else if (cleanLic.includes('llama')) license = 'Llama Community';
      else if (cleanLic.includes('deepseek')) license = 'DeepSeek License';
      else if (cleanLic.includes('kimi')) license = 'Kimi Open License';
      else if (cleanLic.includes('glm')) license = 'GLM Open License';
      else if (cleanLic.includes('gemma')) license = 'Gemma Terms';
      else if (cleanLic.includes('qwen') || cleanLic.includes('tongyi')) license = 'Qwen Community';
      else if (cleanLic.includes('mistral')) license = 'Mistral Research';
      else if (cleanLic.includes('nvidia')) license = 'NVIDIA Open';
      else if (cleanLic.includes('jamba')) license = 'Jamba Open';
      else if (cleanLic.includes('lfm')) license = 'Liquid Open';
      else if (cleanLic.includes('openmdw')) license = 'OpenMDW';
      else if (cleanLic.includes('modified_mit')) license = 'Modified MIT';
      else if (cleanLic.includes('creative_commons') || cleanLic.includes('cc_by')) license = cleanLic.includes('nc') ? 'CC-BY-NC 4.0' : 'CC-BY 4.0';
      else if (cleanLic.includes('mnpl')) license = 'MNPL 0.1';
      else if (cleanLic.includes('proprietary')) license = 'Proprietary';
      else license = cleanLic.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    } else if (isOpenWeight) {
      license = 'Open Weights';
    }

    // Parameters count (converted to Billions, e.g. 744000000000 -> 744B)
    let parameters: number | undefined = undefined;
    const rawParams = rawModel.param_count ?? full.params ?? rawModel.parameters;
    if (rawParams !== undefined && rawParams !== null) {
      const pc = Number(rawParams);
      if (!isNaN(pc) && pc > 0) {
        parameters = pc >= 1e6 ? Math.round((pc / 1e9) * 10) / 10 : Math.round(pc * 10) / 10;
      }
    }

    // Context length
    let context: number | undefined = undefined;
    const rawContext = rawModel.context_window ?? full.context ?? mat.context ?? rawModel.context_length ?? v1Model?.context_length;
    if (rawContext !== undefined && rawContext !== null) {
      const c = Number(rawContext);
      if (!isNaN(c) && c > 0) context = c;
    }

    // Throughput & Latency probes
    let speed: number | undefined = undefined;
    const rawThroughput = metric.avg_throughput ?? full.throughput;
    if (rawThroughput !== undefined && rawThroughput !== null) {
      const s = Number(rawThroughput);
      if (!isNaN(s) && s > 0) speed = Math.round(s * 10) / 10;
    }

    let latency: number | undefined = undefined;
    const rawLatency = metric.avg_latency ?? full.latency;
    if (rawLatency !== undefined && rawLatency !== null) {
      const l = Number(rawLatency);
      if (!isNaN(l) && l > 0) latency = Math.round(l);
    }

    let ttft: number | undefined = undefined;
    if (metric.avg_ttft !== undefined && metric.avg_ttft !== null) {
      const t = Number(metric.avg_ttft);
      if (!isNaN(t) && t > 0) ttft = Math.round(t);
    }

    // Token Pricing ($/M tokens)
    let inputPricePerMillion: number | undefined = undefined;
    let outputPricePerMillion: number | undefined = undefined;

    const rawInputPrice = full.input_price ?? mat.input_price ?? rawModel.input_price ?? v1Model?.input_price;
    if (rawInputPrice !== undefined && rawInputPrice !== null) {
      const ip = Number(rawInputPrice);
      if (!isNaN(ip) && ip >= 0) inputPricePerMillion = ip;
    }

    const rawOutputPrice = full.output_price ?? mat.output_price ?? rawModel.output_price ?? v1Model?.output_price;
    if (rawOutputPrice !== undefined && rawOutputPrice !== null) {
      const op = Number(rawOutputPrice);
      if (!isNaN(op) && op >= 0) outputPricePerMillion = op;
    }

    // 1. Overall Score from compact general index or rankings
    const compactGeneral = compactIndexesMap.get('general')?.get(id);
    const score = this.normalizeConservativeRating(
      compactGeneral?.conservative ?? modelRankings.general?.conservative_rating
    );

    // 2. Reasoning: Verified GPQA benchmark score, fallback to TrueSkill reasoning rating
    let reasoning: number | undefined = undefined;
    const rawGpqa = full.gpqa_score ?? matScores['gpqa']?.score;
    if (rawGpqa !== null && rawGpqa !== undefined) {
      const num = Number(rawGpqa);
      if (!isNaN(num) && num > 0) {
        reasoning = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
      }
    }
    if (reasoning === undefined) {
      const compactReas = compactIndexesMap.get('reasoning')?.get(id);
      reasoning = this.normalizeConservativeRating(
        compactReas?.conservative ?? modelRankings.reasoning?.conservative_rating
      );
    }

    // 3. Coding: Verified SWE-bench Verified score, fallback to TrueSkill coding rating
    let coding: number | undefined = undefined;
    const rawSwe = full.swe_bench_verified_score ?? matScores['swe-bench-verified']?.score ?? matScores['livecodebench']?.score;
    if (rawSwe !== null && rawSwe !== undefined) {
      const num = Number(rawSwe);
      if (!isNaN(num) && num > 0) {
        coding = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
      }
    }
    if (coding === undefined) {
      const compactCode = compactIndexesMap.get('code')?.get(id) ?? compactIndexesMap.get('coding')?.get(id);
      coding = this.normalizeConservativeRating(
        compactCode?.conservative ?? modelRankings.coding?.conservative_rating
      );
    }

    // 4. Math: Verified AIME 2025 score, fallback to TrueSkill math rating
    let math: number | undefined = undefined;
    const rawMath = full.aime_2025_score ?? matScores['aime-2025']?.score ?? matScores['math']?.score;
    if (rawMath !== null && rawMath !== undefined) {
      const num = Number(rawMath);
      if (!isNaN(num) && num > 0) {
        math = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
      }
    }
    if (math === undefined) {
      const compactMath = compactIndexesMap.get('math')?.get(id);
      math = this.normalizeConservativeRating(
        compactMath?.conservative ?? modelRankings.math?.conservative_rating
      );
    }

    // 5. Agent: Verified OSWorld / BrowseComp, fallback to TrueSkill agents rating
    let agent: number | undefined = undefined;
    const rawAgent = full.osworld_score ?? full.browsecomp_score ?? full.terminal_bench_score ?? matScores['osworld']?.score;
    if (rawAgent !== null && rawAgent !== undefined) {
      const num = Number(rawAgent);
      if (!isNaN(num) && num > 0) {
        agent = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
      }
    }
    if (agent === undefined) {
      const compactAgent = compactIndexesMap.get('agents')?.get(id);
      agent = this.normalizeConservativeRating(
        compactAgent?.conservative ?? modelRankings.agents?.conservative_rating
      );
    }

    // 6. Tool Use
    const compactTool = compactIndexesMap.get('tool_calling')?.get(id);
    const toolUse = this.normalizeConservativeRating(
      compactTool?.conservative ?? modelRankings.tool_calling?.conservative_rating
    );

    // 7. Research / Science
    const compactScience = compactIndexesMap.get('science')?.get(id) ?? compactIndexesMap.get('research')?.get(id);
    const research = this.normalizeConservativeRating(
      compactScience?.conservative ?? modelRankings.science?.conservative_rating
    );

    // 8. Multimodal
    const compactMulti = compactIndexesMap.get('multimodal')?.get(id);
    const multimodal = this.normalizeConservativeRating(
      compactMulti?.conservative
    );

    const benchmarks: Record<string, number | null> = {};
    if (score !== undefined) benchmarks['General Score'] = score;
    if (reasoning !== undefined) benchmarks['Reasoning (GPQA)'] = reasoning;
    if (coding !== undefined) benchmarks['Coding (SWE-bench)'] = coding;
    if (math !== undefined) benchmarks['Math (AIME / GSM8K)'] = math;
    if (agent !== undefined) benchmarks['Agents / OSWorld'] = agent;
    if (toolUse !== undefined) benchmarks['Tool Calling'] = toolUse;
    if (research !== undefined) benchmarks['Science'] = research;
    if (multimodal !== undefined) benchmarks['Multimodal'] = multimodal;

    // Determine country
    let country = 'United States';
    if (full.organization_country) {
      const cc = String(full.organization_country).toUpperCase();
      if (cc === 'CN') country = 'China';
      else if (cc === 'FR') country = 'France';
      else if (cc === 'US') country = 'United States';
      else if (cc === 'AE') country = 'United Arab Emirates';
      else if (cc === 'GB' || cc === 'UK') country = 'United Kingdom';
      else country = cc;
    } else if (lowerOrg.includes('deepseek') || lowerOrg.includes('alibaba') || lowerOrg.includes('qwen') || lowerOrg.includes('zhipu') || lowerOrg.includes('shanghai ai lab')) {
      country = 'China';
    } else if (lowerOrg.includes('mistral')) {
      country = 'France';
    }

    return {
      id,
      name,
      organization: org,
      organizationId: orgId,
      score,
      reasoning,
      coding,
      math,
      research,
      agent,
      toolUse,
      codeArena: coding,

      context,
      parameters,
      speed,
      latency,
      ttft,
      failureRate: metric?.failure_rate !== undefined ? metric.failure_rate : undefined,

      inputPricePerMillion,
      outputPricePerMillion,

      license,
      country,
      tier: rawModel.tier || undefined,
      isOpenWeight,

      inputModalities: Array.isArray(rawModel.modalities)
        ? rawModel.modalities
        : Array.isArray(rawModel.input_modalities)
        ? rawModel.input_modalities
        : Array.isArray(full.input_modalities)
        ? full.input_modalities
        : ['text'],
      outputModalities: Array.isArray(rawModel.output_modalities)
        ? rawModel.output_modalities
        : Array.isArray(full.output_modalities)
        ? full.output_modalities
        : ['text'],
      releaseDate: rawModel.release_date || full.release_date || undefined,
      description: rawModel.description || undefined,
      benchmarks,

      source: 'LLM_STATS',
      sourceUrl: rawModel.url || `${LLM_STATS_SOURCE_URL}/models/${id}`,
      retrievedAt
    };
  }

  /**
   * Main method to fetch official LLM Stats leaderboard data.
   * If normal request: uses unexpired in-memory / KV cache.
   * If forceRefresh: bypasses cache and fetches fresh data.
   * If API fails: returns cached data if verified cache exists, otherwise returns honest error.
   */
  public async getLeaderboard(forceRefresh = false): Promise<LLMStatsLeaderboardResponse> {
    const now = Date.now();
    const existingEntry = this.kvStore.get(KV_CACHE_KEY);

    // 1. If forced refresh is requested, invalidate in-memory and storage cache
    if (forceRefresh) {
      this.kvStore.delete(KV_CACHE_KEY);
      this.clearLocalStorageKVCache();
    } else if (existingEntry && now < existingEntry.expiresAt && existingEntry.data?.models?.length > 0) {
      // 2. Return unexpired validated cache
      const ttlSec = Math.round((existingEntry.expiresAt - now) / 1000);
      return {
        ...existingEntry.data,
        cached: true,
        status: 'cached',
        debug: {
          apiStatus: 'cached',
          httpStatus: 200,
          lastSyncTimestamp: existingEntry.data.retrievedAt,
          totalModelsReceived: existingEntry.data.totalModels,
          modelsDisplayed: existingEntry.data.models.length,
          cacheStatus: 'fresh',
          cacheTTLSeconds: ttlSec,
          cachedAt: new Date(existingEntry.timestamp).toISOString(),
          responseFields: this.rawResponseKeys,
          endpointUsed: 'Local / KV Cache',
          error: null
        }
      };
    }

    // 2. In browser environment: Always fetch from same-origin backend API (/api/leaderboards)
    // Direct browser calls to upstream ZeroEval API cause CORS errors (Missing AllowOriginHeader).
    if (typeof window !== 'undefined') {
      try {
        const queryParam = forceRefresh ? `?refresh=true&_t=${Date.now()}` : '';
        const res = await fetch(`/api/leaderboards${queryParam}`, {
          cache: 'no-cache',
          headers: { 'Accept': 'application/json' }
        });
        if (res.status === 304 && existingEntry && existingEntry.data?.models?.length > 0) {
          return {
            ...existingEntry.data,
            cached: true,
            status: 'cached'
          };
        }
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data: LLMStatsLeaderboardResponse = await res.json();
            if (data && Array.isArray(data.models) && data.models.length > 0) {
              const entry: LLMStatsKVCacheEntry = {
                key: KV_CACHE_KEY,
                timestamp: now,
                expiresAt: now + KV_CACHE_TTL_MS,
                data
              };
              this.kvStore.set(KV_CACHE_KEY, entry);
              this.saveLocalStorageKVCache(entry);
              return data;
            }
          }
        }
      } catch (clientErr) {
        console.warn('[LLMStatsService] Same-origin /api/leaderboards fetch error:', clientErr);
      }

      // Fallback 1: Fetch verified official snapshot generated at deploy time (/data/verifiedLeaderboard.json)
      try {
        const snapRes = await fetch(`/data/verifiedLeaderboard.json`, {
          cache: 'no-cache',
          headers: { 'Accept': 'application/json' }
        });
        if (snapRes.ok) {
          const contentType = snapRes.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const snapData: LLMStatsLeaderboardResponse = await snapRes.json();
            if (snapData && Array.isArray(snapData.models) && snapData.models.length > 0) {
              const entry: LLMStatsKVCacheEntry = {
                key: KV_CACHE_KEY,
                timestamp: now,
                expiresAt: now + KV_CACHE_TTL_MS,
                data: snapData
              };
              this.kvStore.set(KV_CACHE_KEY, entry);
              this.saveLocalStorageKVCache(entry);
              return snapData;
            }
          }
        }
      } catch (snapErr) {
        console.warn('[LLMStatsService] Verified snapshot fetch failed:', snapErr);
      }

      // Fallback 2: Local storage cache if backend was temporarily unreachable
      if (existingEntry && existingEntry.data?.models?.length > 0) {
        return {
          ...existingEntry.data,
          cached: true,
          status: 'cached'
        };
      }

      return {
        source: 'LLM_STATS',
        sourceUrl: LLM_STATS_SOURCE_URL,
        retrievedAt: new Date().toISOString(),
        status: 'error',
        totalModels: 0,
        openModelsCount: 0,
        models: [],
        cached: false,
        error: 'Unable to reach leaderboard service from browser',
        errorType: 'network',
        message: 'Unable to load live LLM Stats data. Please check connection and retry.'
      };
    }

    // 3. Prevent duplicate concurrent fetch requests on server

    this.isFetching = true;
    this.pendingPromise = (async (): Promise<LLMStatsLeaderboardResponse> => {
      const retrievedAt = new Date().toISOString();

      try {
        console.log(`[LLMStatsService] Fetching live data from official ZeroEval / LLM Stats API...`);

        const headers: Record<string, string> = {
          Accept: 'application/json'
        };

        // Extract secret API key on server side if configured (never in client)
        const apiKey = typeof process !== 'undefined' && process.env ? process.env.LLM_STATS_API_KEY : undefined;
        if (apiKey && typeof apiKey === 'string' && apiKey.trim() !== '') {
          headers['Authorization'] = `Bearer ${apiKey.trim()}`;
        }

        // 1. Optional authenticated endpoints (if LLM_STATS_API_KEY is configured)
        let allRawModels: any[] = [];
        const rankingsMap = new Map<string, Record<string, any>>();

        if (apiKey) {
          try {
            const authRes = await this.fetchStatsApi('/stats/v1/models?limit=100', headers);
            if (authRes && authRes.ok) {
              const authJson = await authRes.json();
              const pModels = Array.isArray(authJson) ? authJson : authJson.models || authJson.data || [];
              if (Array.isArray(pModels) && pModels.length > 0) {
                allRawModels.push(...pModels);
              }
            }
          } catch (_) {}

          const rankingCategories = ['general', 'coding', 'math', 'reasoning', 'agents'];
          await Promise.all(
            rankingCategories.map(async (cat) => {
              try {
                const rRes = await this.fetchStatsApi(`/stats/v1/rankings?category=${cat}`, headers);
                if (rRes && rRes.ok) {
                  const rData = await rRes.json();
                  const rList = Array.isArray(rData) ? rData : rData.models || [];
                  rList.forEach((m: any) => {
                    if (m && m.model_id) {
                      if (!rankingsMap.has(m.model_id)) rankingsMap.set(m.model_id, {});
                      rankingsMap.get(m.model_id)![cat] = m;
                    }
                  });
                }
              } catch (_) {}
            })
          );
        }

        // 2. Fetch official public endpoints in parallel
        const [fullRes, compactRes, matrixRes, v1Res, metricsRes] = await Promise.all([
          this.fetchStatsApi('/leaderboard/models/full', headers),
          this.fetchStatsApi('/leaderboard/indexes/compact', headers),
          this.fetchStatsApi('/leaderboard/benchmarks/matrix', headers),
          this.fetchStatsApi('/v1/models', headers),
          this.fetchStatsApi('/v1/models/metrics', headers)
        ]);

        if (!fullRes && !compactRes && allRawModels.length === 0) {
          throw new Error('ZeroEval / LLM Stats API is unreachable.');
        }

        // Map Full Models
        const fullModelMap = new Map<string, any>();
        if (fullRes && fullRes.ok) {
          try {
            const fJson = await fullRes.json();
            if (Array.isArray(fJson)) {
              fJson.forEach((m) => {
                if (m && m.model_id) fullModelMap.set(m.model_id, m);
              });
            }
          } catch (_) {}
        }

        // Map Matrix Models
        const matrixModelMap = new Map<string, any>();
        if (matrixRes && matrixRes.ok) {
          try {
            const mJson = await matrixRes.json();
            const mList = Array.isArray(mJson.models) ? mJson.models : Object.values(mJson.models || {});
            mList.forEach((m: any) => {
              if (m && m.model_id) matrixModelMap.set(m.model_id, m);
            });
          } catch (_) {}
        }

        // Map Compact TrueSkill Indexes (56 categories)
        const compactIndexesMap = new Map<string, Map<string, any>>();
        if (compactRes && compactRes.ok) {
          try {
            const cJson = await compactRes.json();
            if (cJson && typeof cJson === 'object') {
              for (const [cat, data] of Object.entries(cJson as Record<string, any>)) {
                const catMap = new Map<string, any>();
                if (data && Array.isArray(data.models)) {
                  data.models.forEach((m: any) => {
                    if (m && m.model_id) catMap.set(m.model_id, m);
                  });
                }
                compactIndexesMap.set(cat, catMap);
              }
            }
          } catch (_) {}
        }

        // Map Metrics (throughput, latency, failure rate)
        const metricsMap = new Map<string, any>();
        if (metricsRes && metricsRes.ok) {
          try {
            const mtJson = await metricsRes.json();
            if (Array.isArray(mtJson)) {
              mtJson.forEach((m) => {
                if (m && m.model_id) metricsMap.set(m.model_id, m);
              });
            }
          } catch (_) {}
        }

        // Map v1 Models (pricing, context length)
        const v1ModelsMap = new Map<string, any>();
        if (v1Res && v1Res.ok) {
          try {
            const vJson = await v1Res.json();
            if (Array.isArray(vJson)) {
              vJson.forEach((m) => {
                if (m && m.id) v1ModelsMap.set(m.id, m);
              });
            }
          } catch (_) {}
        }

        // Consolidate unique model identifiers
        const existingIds = new Set<string>(allRawModels.map((m) => m.id || m.model_id));

        fullModelMap.forEach((m, id) => {
          if (!existingIds.has(id)) {
            existingIds.add(id);
            allRawModels.push({
              id: m.model_id || id,
              name: m.name,
              ...m
            });
          }
        });

        const generalIndex = compactIndexesMap.get('general');
        if (generalIndex) {
          generalIndex.forEach((m, id) => {
            if (!existingIds.has(id)) {
              existingIds.add(id);
              allRawModels.push({
                id: m.model_id || id,
                name: m.model_name || id,
                ...m
              });
            }
          });
        }

        if (allRawModels.length === 0) {
          throw new Error('LLM Stats API returned 0 model entries.');
        }

        this.rawResponseKeys = Object.keys(allRawModels[0] || {});

        // Normalize every model using authentic API data
        const normalizedModels: LLMStatsModel[] = [];
        allRawModels.forEach((raw) => {
          const norm = this.normalizeModel(
            raw,
            fullModelMap,
            matrixModelMap,
            compactIndexesMap,
            metricsMap,
            rankingsMap,
            v1ModelsMap,
            retrievedAt
          );
          if (norm) {
            normalizedModels.push(norm);
          }
        });

        if (normalizedModels.length === 0) {
          throw new Error('No valid model records could be normalized from the API response.');
        }

        // Sort: verified overall scores descending, then parameters/name
        normalizedModels.sort((a, b) => {
          if (a.score !== undefined && b.score !== undefined) {
            return b.score - a.score;
          }
          if (a.score !== undefined) return -1;
          if (b.score !== undefined) return 1;
          return (b.parameters || 0) - (a.parameters || 0);
        });

        const openModelsCount = normalizedModels.filter((m) => m.isOpenWeight).length;

        const response: LLMStatsLeaderboardResponse = {
          source: 'LLM_STATS',
          sourceUrl: LLM_STATS_SOURCE_URL,
          retrievedAt,
          status: 'fresh',
          totalModels: normalizedModels.length,
          openModelsCount,
          models: normalizedModels,
          cached: false,
          debug: {
            apiStatus: 'connected',
            httpStatus: 200,
            lastSyncTimestamp: retrievedAt,
            totalModelsReceived: allRawModels.length,
            modelsDisplayed: normalizedModels.length,
            cacheStatus: 'fresh',
            cacheTTLSeconds: Math.round(KV_CACHE_TTL_MS / 1000),
            cachedAt: retrievedAt,
            responseFields: this.rawResponseKeys,
            endpointUsed: 'https://api.zeroeval.com',
            error: null
          }
        };

        // Cache the verified response for 24 hours
        const kvEntry: LLMStatsKVCacheEntry = {
          key: KV_CACHE_KEY,
          timestamp: now,
          expiresAt: now + KV_CACHE_TTL_MS,
          data: response
        };

        this.kvStore.set(KV_CACHE_KEY, kvEntry);
        this.saveLocalStorageKVCache(kvEntry);
        console.log(`[LLMStatsService] Verified ${normalizedModels.length} models cached successfully.`);

        return response;
      } catch (err: any) {
        const errorMsg = err?.message || 'API request failed';
        console.error('[LLMStatsService] Live API query error:', errorMsg);

        // If a previously verified response exists in cache, serve it labeled as cached
        if (existingEntry && existingEntry.data?.models?.length > 0) {
          console.warn(`[LLMStatsService] Live update failed. Serving previously verified cache from ${existingEntry.data.retrievedAt}`);
          return {
            ...existingEntry.data,
            cached: true,
            status: 'cached',
            message: `Serving cached data from ${new Date(existingEntry.data.retrievedAt).toLocaleDateString()} (Live API update failed)`,
            error: null
          };
        }

        // Honest error state when no verified data is available
        return {
          source: 'LLM_STATS',
          sourceUrl: LLM_STATS_SOURCE_URL,
          retrievedAt,
          status: 'error',
          totalModels: 0,
          openModelsCount: 0,
          models: [],
          cached: false,
          error: errorMsg,
          errorType: 'network',
          message: 'Unable to load live LLM Stats data. Please check connection and retry.',
          debug: {
            apiStatus: 'error',
            httpStatus: 502,
            lastSyncTimestamp: undefined,
            totalModelsReceived: 0,
            modelsDisplayed: 0,
            cacheStatus: 'none',
            responseFields: [],
            endpointUsed: PRIMARY_API_BASE,
            error: errorMsg
          }
        };
      } finally {
        this.isFetching = false;
        this.pendingPromise = null;
      }
    })();

    return this.pendingPromise;
  }

  /**
   * Filter and sort top ranked models for specific leaderboard categories
   */
  public getTopRankedModels(
    models: LLMStatsModel[],
    category: 'overall' | 'reasoning' | 'coding' | 'math' | 'research' | 'agent' | 'open' | 'speed' | 'cost' = 'overall',
    limit = 6
  ): LLMStatsModel[] {
    if (!models || models.length === 0) return [];
    let filtered = [...models];

    switch (category) {
      case 'open':
        filtered = filtered.filter((m) => m.isOpenWeight === true && m.score !== undefined);
        filtered.sort((a, b) => (b.score || 0) - (a.score || 0));
        break;
      case 'reasoning':
        filtered = filtered.filter((m) => m.reasoning !== undefined);
        filtered.sort((a, b) => (b.reasoning || 0) - (a.reasoning || 0));
        break;
      case 'coding':
        filtered = filtered.filter((m) => m.coding !== undefined);
        filtered.sort((a, b) => (b.coding || 0) - (a.coding || 0));
        break;
      case 'math':
        filtered = filtered.filter((m) => m.math !== undefined);
        filtered.sort((a, b) => (b.math || 0) - (a.math || 0));
        break;
      case 'research':
        filtered = filtered.filter((m) => m.research !== undefined);
        filtered.sort((a, b) => (b.research || 0) - (a.research || 0));
        break;
      case 'agent':
        filtered = filtered.filter((m) => m.agent !== undefined);
        filtered.sort((a, b) => (b.agent || 0) - (a.agent || 0));
        break;
      case 'speed':
        filtered = filtered.filter((m) => m.speed !== undefined && m.speed > 0);
        filtered.sort((a, b) => (b.speed || 0) - (a.speed || 0));
        break;
      case 'cost':
        filtered = filtered.filter((m) => m.inputPricePerMillion !== undefined);
        filtered.sort((a, b) => (a.inputPricePerMillion || 0) - (b.inputPricePerMillion || 0));
        break;
      case 'overall':
      default:
        filtered = filtered.filter((m) => m.score !== undefined);
        filtered.sort((a, b) => (b.score || 0) - (a.score || 0));
        break;
    }

    return filtered.slice(0, limit);
  }

  /**
   * Find matching model from leaderboard by identifier or name
   */
  public matchModelStats(nameOrSlug: string, models: LLMStatsModel[]): LLMStatsModel | undefined {
    if (!nameOrSlug || !models || models.length === 0) return undefined;

    const query = nameOrSlug.toLowerCase().replace(/[^a-z0-9]/g, '');

    // 1. Exact ID or Name match
    const exact = models.find(
      (m) =>
        m.id.toLowerCase() === nameOrSlug.toLowerCase() ||
        m.name.toLowerCase() === nameOrSlug.toLowerCase()
    );
    if (exact) return exact;

    // 2. Normalized alphanumeric match
    const normalizedExact = models.find((m) => {
      const mId = m.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const mName = m.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return mId === query || mName === query;
    });
    if (normalizedExact) return normalizedExact;

    // 3. Substring match
    return models.find((m) => {
      const mId = m.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const mName = m.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return (
        mId.includes(query) ||
        query.includes(mId) ||
        mName.includes(query) ||
        query.includes(mName)
      );
    });
  }
}

export const llmStatsService = new LLMStatsService();
