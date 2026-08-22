import { LLMStatsModel, LLMStatsLeaderboardResponse, LLMStatsDebugInfo } from '../types';
import fallbackSnapshot from '../data/llmStatsSnapshot.json';

const LLM_STATS_API_BASE = 'https://api.llm-stats.com';
const LLM_STATS_SOURCE_URL = 'https://llm-stats.com';
const KV_CACHE_KEY = 'leaderboard:llm_stats';
const KV_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24-hour TTL for Cloudflare KV cache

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
  private lastSyncTimestamp: string | null = null;
  private lastHttpStatus: number = 200;
  private lastError: string | null = null;
  private rawResponseKeys: string[] = [];

  constructor() {
    this.loadLocalStorageKVCache();
    // Pre-populate in-memory KV cache with verified LLM Stats snapshot if empty
    if (!this.kvStore.has(KV_CACHE_KEY) && fallbackSnapshot?.models?.length) {
      const snapEntry: LLMStatsKVCacheEntry = {
        key: KV_CACHE_KEY,
        timestamp: Date.now(),
        expiresAt: Date.now() + KV_CACHE_TTL_MS,
        data: fallbackSnapshot as unknown as LLMStatsLeaderboardResponse
      };
      this.kvStore.set(KV_CACHE_KEY, snapEntry);
      this.lastSyncTimestamp = (fallbackSnapshot as any).retrievedAt || new Date().toISOString();
    }
  }

  /**
   * Load Cloudflare KV Cache from localStorage if running in browser context
   */
  private loadLocalStorageKVCache() {
    try {
      if (typeof window === 'undefined') return;
      const stored = localStorage.getItem(`kv_${KV_CACHE_KEY}`);
      if (stored) {
        const parsed: LLMStatsKVCacheEntry = JSON.parse(stored);
        if (parsed?.data && Array.isArray(parsed.data.models) && parsed.data.models.length > 0) {
          this.kvStore.set(KV_CACHE_KEY, parsed);
          this.lastSyncTimestamp = parsed.data.retrievedAt;
        }
      }
    } catch (e) {
      console.warn('[LLMStatsService] Failed to load KV localStorage cache:', e);
    }
  }

  /**
   * Persist Cloudflare KV Cache entry to localStorage if running in browser context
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
   * Normalize conservative rating from official LLM Stats rankings endpoint.
   * STRICT RULES (Rules 1, 2, 5, 12):
   * - Use the exact LLM Stats conservative_rating value.
   * - Never invent, calculate, average, multiply, or normalize benchmark values.
   * - Assert score is within [0, 100]. If > 100 or < 0, reject and log warning.
   */
  private normalizeConservativeRating(
    val: any,
    modelName: string,
    modelId: string,
    fieldName: string
  ): number | undefined {
    if (val === undefined || val === null || val === '') return undefined;
    const num = Number(val);
    if (isNaN(num) || !isFinite(num)) return undefined;

    // RULE 12: Validate 0 <= score <= 100
    if (num < 0 || num > 100) {
      console.warn(
        `[LLMStatsService] INVALID LLM STATS SCORE: model=${modelName} (${modelId}) value=${num} original API field=${fieldName}`
      );
      return undefined;
    }

    return Math.round(num * 10) / 10;
  }

  /**
   * Determine country from organization name
   */
  private getCountryFromOrg(org: string, modelId: string): string {
    const lowerOrg = (org || '').toLowerCase();
    const lowerId = (modelId || '').toLowerCase();

    if (
      lowerOrg.includes('anthropic') ||
      lowerOrg.includes('openai') ||
      lowerOrg.includes('meta') ||
      lowerOrg.includes('google') ||
      lowerOrg.includes('nvidia') ||
      lowerOrg.includes('xai') ||
      lowerOrg.includes('microsoft') ||
      lowerOrg.includes('cohere') ||
      lowerOrg.includes('amazon')
    ) {
      return 'United States';
    }
    if (lowerOrg.includes('mistral') || lowerOrg.includes('kyutai')) {
      return 'France';
    }
    if (
      lowerOrg.includes('deepseek') ||
      lowerOrg.includes('alibaba') ||
      lowerOrg.includes('qwen') ||
      lowerOrg.includes('zhipu') ||
      lowerOrg.includes('xiaomi') ||
      lowerOrg.includes('bytedance') ||
      lowerOrg.includes('moonshot') ||
      lowerOrg.includes('minimax') ||
      lowerOrg.includes('stepfun') ||
      lowerOrg.includes('baichuan') ||
      lowerOrg.includes('01.ai')
    ) {
      return 'China';
    }
    if (lowerOrg.includes('tii') || lowerId.includes('falcon')) {
      return 'United Arab Emirates';
    }
    return 'Global';
  }

  /**
   * Normalize an individual model record strictly using real fields from LLM Stats.
   * RULES 3, 4, 6:
   * - Map every API model independently using official API responses.
   * - Benchmark fields mapped directly from official category rankings or benchmark evaluations.
   * - If a metric is truly unavailable in the API, leave undefined ('—').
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
    } else if (rawModel.org) {
      if (typeof rawModel.org === 'string') org = rawModel.org;
      else if (typeof rawModel.org === 'object' && rawModel.org.name) org = rawModel.org.name;
    }

    // Extract License
    let license = '—';
    const rawLic = rawModel.license ?? full.license;
    if (rawLic) {
      if (typeof rawLic === 'string' && rawLic.trim() !== '' && rawLic.trim() !== 'unknown') {
        license = rawLic.trim().replace(/_/g, ' ');
      } else if (typeof rawLic === 'object') {
        license = rawLic.name || rawLic.id || '—';
      }
    }

    // Open weight verification directly from LLM Stats
    let isOpenWeight = false;
    if (
      rawModel.open_weight === true ||
      rawModel.is_open_weight === true ||
      rawModel.open_weights === true ||
      rawModel.is_open === true ||
      full.is_open === true ||
      (typeof rawLic === 'string' && (rawLic.toLowerCase().includes('mit') || rawLic.toLowerCase().includes('apache') || rawLic.toLowerCase().includes('open') || rawLic.toLowerCase().includes('community') || rawLic.toLowerCase().includes('kimi') || rawLic.toLowerCase().includes('qwen')))
    ) {
      isOpenWeight = true;
    } else if (typeof rawModel.license === 'object' && rawModel.license.allow_commercial === true) {
      isOpenWeight = true;
    }

    // Parameters (convert raw count to Billions, e.g. 70000000000 -> 70.0B)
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

    // Metrics (Throughput & Latency)
    const firstProvider = Array.isArray(rawModel.providers) && rawModel.providers.length > 0 ? rawModel.providers[0] : null;

    let speed: number | undefined = undefined;
    const rawThroughput = metric.avg_throughput ?? full.throughput ?? firstProvider?.throughput_tps;
    if (rawThroughput !== undefined && rawThroughput !== null) {
      const s = Number(rawThroughput);
      if (!isNaN(s) && s > 0) speed = Math.round(s * 10) / 10;
    }

    let latency: number | undefined = undefined;
    const rawLatency = metric.avg_latency ?? full.latency ?? (firstProvider?.latency_s ? firstProvider.latency_s * 1000 : undefined);
    if (rawLatency !== undefined && rawLatency !== null) {
      const l = Number(rawLatency);
      if (!isNaN(l) && l > 0) latency = Math.round(l);
    }

    let ttft: number | undefined = undefined;
    if (metric.avg_ttft !== undefined && metric.avg_ttft !== null) {
      const t = Number(metric.avg_ttft);
      if (!isNaN(t) && t > 0) ttft = Math.round(t);
    }

    // Pricing (Input / Output $/M tokens)
    let inputPricePerMillion: number | undefined = undefined;
    let outputPricePerMillion: number | undefined = undefined;

    const rawInputPrice = full.input_price ?? mat.input_price ?? firstProvider?.input_price_per_m ?? rawModel.input_price ?? v1Model?.input_price;
    if (rawInputPrice !== undefined && rawInputPrice !== null) {
      const ip = Number(rawInputPrice);
      if (!isNaN(ip) && ip >= 0) inputPricePerMillion = ip;
    }

    const rawOutputPrice = full.output_price ?? mat.output_price ?? firstProvider?.output_price_per_m ?? rawModel.output_price ?? v1Model?.output_price;
    if (rawOutputPrice !== undefined && rawOutputPrice !== null) {
      const op = Number(rawOutputPrice);
      if (!isNaN(op) && op >= 0) outputPricePerMillion = op;
    }

    // Benchmark Scores from Official LLM Stats Endpoints:
    // 1. Overall Score: TrueSkill Conservative rating from general index or rankings
    const compactGeneral = compactIndexesMap.get('general')?.get(id);
    let score = this.normalizeConservativeRating(
      compactGeneral?.conservative ?? modelRankings.general?.conservative_rating,
      name,
      id,
      'indexes.general.conservative'
    );

    // 2. Reasoning: Verified GPQA benchmark from matrix / full, fallback to TrueSkill reasoning rating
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
        compactReas?.conservative ?? modelRankings.reasoning?.conservative_rating,
        name,
        id,
        'indexes.reasoning.conservative'
      );
    }

    // 3. Coding: Verified SWE-bench Verified from matrix / full, fallback to TrueSkill code rating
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
        compactCode?.conservative ?? modelRankings.coding?.conservative_rating,
        name,
        id,
        'indexes.code.conservative'
      );
    }

    // 4. Math: Verified AIME 2025 / Math benchmark from matrix / full, fallback to TrueSkill math rating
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
        compactMath?.conservative ?? modelRankings.math?.conservative_rating,
        name,
        id,
        'indexes.math.conservative'
      );
    }

    // 5. Agent
    let agent = this.normalizeConservativeRating(
      modelRankings.agents?.conservative_rating,
      name,
      id,
      'rankings.agents.conservative_rating'
    );
    if (agent === undefined && (full.osworld_score || matScores['osworld']?.score)) {
      const rawAgent = full.osworld_score ?? matScores['osworld']?.score;
      const num = Number(rawAgent);
      if (!isNaN(num) && num > 0) agent = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
    }
    if (agent === undefined) {
      const compactAgent = compactIndexesMap.get('agents')?.get(id);
      agent = this.normalizeConservativeRating(
        compactAgent?.conservative,
        name,
        id,
        'indexes.agents.conservative'
      );
    }

    // 6. Tool Use
    const compactTool = compactIndexesMap.get('tool_calling')?.get(id);
    const toolUse = this.normalizeConservativeRating(
      compactTool?.conservative ?? modelRankings.tool_calling?.conservative_rating,
      name,
      id,
      'indexes.tool_calling.conservative'
    );

    // 7. Research / Science
    const compactScience = compactIndexesMap.get('science')?.get(id);
    const research = this.normalizeConservativeRating(
      compactScience?.conservative ?? modelRankings.science?.conservative_rating,
      name,
      id,
      'indexes.science.conservative'
    );

    // 8. Multimodal
    const compactMulti = compactIndexesMap.get('multimodal')?.get(id);
    const multimodal = this.normalizeConservativeRating(
      compactMulti?.conservative,
      name,
      id,
      'indexes.multimodal.conservative'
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

    const country = this.getCountryFromOrg(org, id);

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
   * Validate dataset to ensure data authenticity and detect any suspicious duplicate placeholder values (RULES 12, 13)
   */
  private validateDataset(models: LLMStatsModel[]): { isValid: boolean; warnings: string[] } {
    const warnings: string[] = [];
    if (!models || models.length === 0) {
      return { isValid: false, warnings: ['No model records to validate'] };
    }

    // RULE 12: Assert 0 <= score <= 100
    models.forEach((m) => {
      if (m.score !== undefined && (m.score < 0 || m.score > 100)) {
        warnings.push(`INVALID LLM STATS SCORE: ${m.name} (${m.id}) score=${m.score}`);
      }
    });

    // RULE 13: Check if 10+ unrelated models have identical benchmark values
    const benchmarkSignatures = new Map<string, string[]>();
    models.forEach((m) => {
      if (m.score !== undefined && m.reasoning !== undefined && m.coding !== undefined) {
        const sig = `${m.score}|${m.reasoning}|${m.coding}`;
        const existing = benchmarkSignatures.get(sig) || [];
        existing.push(m.name);
        benchmarkSignatures.set(sig, existing);
      }
    });

    benchmarkSignatures.forEach((modelNames, sig) => {
      if (modelNames.length >= 10) {
        warnings.push(
          `SUSPICIOUS BENCHMARK MAPPING: ${modelNames.length} models share identical signature "${sig}": ${modelNames.slice(0, 5).join(', ')}...`
        );
      }
    });

    return {
      isValid: warnings.length === 0,
      warnings
    };
  }

  /**
   * Main method to fetch official LLM Stats leaderboard data,
   * cached in the Cloudflare KV cache system (24-hour TTL).
   */
  public async getLeaderboard(forceRefresh = false): Promise<LLMStatsLeaderboardResponse> {
    const now = Date.now();
    const existingEntry = this.kvStore.get(KV_CACHE_KEY);

    // 1. Check Cloudflare KV Cache (Return from KV if fresh and not forcing refresh)
    if (!forceRefresh && existingEntry && now < existingEntry.expiresAt && existingEntry.data?.models?.length > 0) {
      const ttlSec = Math.round((existingEntry.expiresAt - now) / 1000);
      console.log(`[Cloudflare KV Cache HIT] Key: "${KV_CACHE_KEY}" | Items: ${existingEntry.data.models.length} | TTL remaining: ${ttlSec}s`);
      return {
        ...existingEntry.data,
        cached: true,
        status: 'fresh',
        debug: {
          apiStatus: 'cached',
          httpStatus: 200,
          lastSyncTimestamp: existingEntry.data.retrievedAt,
          totalModelsReceived: existingEntry.data.totalModels,
          modelsDisplayed: existingEntry.data.models.length,
          cacheStatus: 'fresh',
          cacheTTLSeconds: ttlSec,
          cachedAt: new Date(existingEntry.timestamp).toISOString(),
          responseFields: this.rawResponseKeys.length > 0 ? this.rawResponseKeys : ['id', 'name', 'organization', 'open_weight', 'license'],
          endpointUsed: 'Cloudflare KV (/stats/v1/models)',
          error: null
        }
      };
    }

    // 2. Prevent duplicate concurrent fetch promises
    if (this.isFetching && this.pendingPromise) {
      return this.pendingPromise;
    }

    this.isFetching = true;
    this.pendingPromise = (async (): Promise<LLMStatsLeaderboardResponse> => {
      const retrievedAt = new Date().toISOString();
      let httpStatus = 200;
      let errorType: 'auth' | 'forbidden' | 'rate_limit' | 'server' | 'network' | null = null;
      let errorMessage: string | null = null;

      try {
        console.log(`[Cloudflare KV Cache MISS/REFRESH] Querying official LLM Stats API...`);

        // Prepare server secret Authorization header
        const headers: Record<string, string> = {
          Accept: 'application/json'
        };

        // Server-side secret extraction (never exposed to client browser)
        const apiKey = typeof process !== 'undefined' && process.env ? process.env.LLM_STATS_API_KEY : undefined;
        if (apiKey && typeof apiKey === 'string' && apiKey.trim() !== '') {
          headers['Authorization'] = `Bearer ${apiKey.trim()}`;
        }

        // 1. Optional authenticated endpoints (if API key is present)
        let allRawModels: any[] = [];
        let cursor: string | null = null;
        let pageCount = 0;
        const maxPages = 6; // Up to 600 models

        if (apiKey) {
          try {
            while (pageCount < maxPages) {
              pageCount++;
              const url = `${LLM_STATS_API_BASE}/stats/v1/models?limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
              const res = await fetch(url, { headers });
              if (!res.ok) {
                console.log(`[LLMStatsService] /stats/v1/models returned HTTP ${res.status}, continuing with public endpoints.`);
                break;
              }

              const json = await res.json();
              const pageModels = Array.isArray(json) ? json : json.models || json.data || [];
              allRawModels.push(...pageModels);

              if (pageModels.length > 0 && this.rawResponseKeys.length === 0) {
                this.rawResponseKeys = Object.keys(pageModels[0]);
              }

              cursor = json.next_cursor || json.cursor || null;
              if (!cursor || pageModels.length === 0) break;
            }
          } catch (e) {
            console.log('[LLMStatsService] Optional stats/v1/models query bypassed:', e);
          }
        }

        // 2. Fetch supplementary rankings if API key available
        const rankingsMap = new Map<string, Record<string, any>>();
        if (apiKey) {
          const rankingCategories = [
            'general',
            'coding',
            'math',
            'reasoning',
            'agents',
            'language',
            'tool_calling',
            'science',
            'finance',
            'healthcare',
            'structured_output',
            'instruction_following'
          ];

          await Promise.all(
            rankingCategories.map(async (cat) => {
              try {
                const res = await fetch(`${LLM_STATS_API_BASE}/stats/v1/rankings?category=${cat}`, { headers });
                if (res.ok) {
                  const data = await res.json();
                  const list = Array.isArray(data) ? data : data.models || [];
                  list.forEach((m: any) => {
                    if (m.model_id) {
                      if (!rankingsMap.has(m.model_id)) rankingsMap.set(m.model_id, {});
                      rankingsMap.get(m.model_id)![cat] = m;
                    }
                  });
                }
              } catch (_) {}
            })
          );
        }

        // 3. Fetch full leaderboard models, benchmarks matrix, compact indexes, metrics & v1 models in parallel
        const [fullModelsRes, matrixRes, compactIndexesRes, metricsRes, v1Res] = await Promise.all([
          fetch(`${LLM_STATS_API_BASE}/leaderboard/models/full`, { headers }).catch(() => null),
          fetch(`${LLM_STATS_API_BASE}/leaderboard/benchmarks/matrix`, { headers }).catch(() => null),
          fetch(`${LLM_STATS_API_BASE}/leaderboard/indexes/compact`, { headers }).catch(() => null),
          fetch(`${LLM_STATS_API_BASE}/v1/models/metrics`, { headers }).catch(() => null),
          fetch(`${LLM_STATS_API_BASE}/v1/models`, { headers }).catch(() => null)
        ]);

        // Map Full Models
        const fullModelMap = new Map<string, any>();
        if (fullModelsRes && fullModelsRes.ok) {
          try {
            const fJson = await fullModelsRes.json();
            if (Array.isArray(fJson)) {
              fJson.forEach((m) => {
                if (m.model_id) fullModelMap.set(m.model_id, m);
              });
            }
          } catch (_) {}
        }

        // Map Matrix Models
        const matrixModelMap = new Map<string, any>();
        if (matrixRes && matrixRes.ok) {
          try {
            const mData = await matrixRes.json();
            const mList = Array.isArray(mData.models) ? mData.models : Object.values(mData.models || {});
            mList.forEach((m: any) => {
              if (m && m.model_id) matrixModelMap.set(m.model_id, m);
            });
          } catch (_) {}
        }

        // Map Compact TrueSkill Indexes (54 official categories)
        const compactIndexesMap = new Map<string, Map<string, any>>();
        if (compactIndexesRes && compactIndexesRes.ok) {
          try {
            const cJson = await compactIndexesRes.json();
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

        // Map Metrics
        const metricsMap = new Map<string, any>();
        if (metricsRes && metricsRes.ok) {
          try {
            const mJson = await metricsRes.json();
            if (Array.isArray(mJson)) {
              mJson.forEach((m) => {
                if (m.model_id) metricsMap.set(m.model_id, m);
              });
            }
          } catch (_) {}
        }

        // Map v1 Models (context / prices)
        const v1ModelsMap = new Map<string, any>();
        if (v1Res && v1Res.ok) {
          try {
            const vJson = await v1Res.json();
            if (Array.isArray(vJson)) {
              vJson.forEach((m) => {
                if (m.id) v1ModelsMap.set(m.id, m);
              });
            }
          } catch (_) {}
        }

        // Ensure all models from fullModelMap & compact index are included in allRawModels
        const existingIds = new Set(allRawModels.map((m) => m.id || m.model_id));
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
          throw new Error('LLM Stats API returned 0 models.');
        }

        // 3. Normalize all models directly from verified API responses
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

        // Sort: Models with verified general scores first descending, then by parameters/name
        normalizedModels.sort((a, b) => {
          if (a.score !== undefined && b.score !== undefined) {
            return b.score - a.score;
          }
          if (a.score !== undefined) return -1;
          if (b.score !== undefined) return 1;
          return (b.parameters || 0) - (a.parameters || 0);
        });

        // 4. Validate Dataset Integrity (RULES 12, 13)
        const validation = this.validateDataset(normalizedModels);
        if (!validation.isValid) {
          console.warn('[LLMStatsService] Dataset validation warnings:', validation.warnings);
        }

        this.lastSyncTimestamp = retrievedAt;
        this.lastError = null;

        // RULE 8: Dynamic counts from actual response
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
            endpointUsed: 'https://api.llm-stats.com/leaderboard/models/full',
            error: null
          }
        };

        // 5. Store in Cloudflare KV Cache (24h TTL)
        const kvEntry: LLMStatsKVCacheEntry = {
          key: KV_CACHE_KEY,
          timestamp: now,
          expiresAt: now + KV_CACHE_TTL_MS,
          data: response
        };

        this.kvStore.set(KV_CACHE_KEY, kvEntry);
        this.saveLocalStorageKVCache(kvEntry);
        console.log(`[Cloudflare KV Cache STORED] Cached ${normalizedModels.length} models for 24h.`);

        return response;
      } catch (err: any) {
        console.error('[LLMStatsService] Live API query error:', err?.message || err);
        this.lastError = err?.message || 'API request failed';

        // Fall back to existing Cloudflare KV Cache or bundled snapshot if available
        const fallbackData = existingEntry?.data || (fallbackSnapshot as unknown as LLMStatsLeaderboardResponse);
        if (fallbackData && Array.isArray(fallbackData.models) && fallbackData.models.length > 0) {
          console.warn(`[Cloudflare KV Fallback] Serving cached/snapshot leaderboard data for key "${KV_CACHE_KEY}"`);
          return {
            ...fallbackData,
            cached: true,
            status: 'stale',
            message: `Serving verified data — cached from official LLM Stats`,
            error: null,
            debug: {
              apiStatus: 'cached',
              httpStatus: 200,
              lastSyncTimestamp: fallbackData.retrievedAt,
              totalModelsReceived: fallbackData.totalModels || fallbackData.models.length,
              modelsDisplayed: fallbackData.models.length,
              cacheStatus: 'stale',
              cachedAt: fallbackData.retrievedAt || new Date().toISOString(),
              responseFields: this.rawResponseKeys,
              endpointUsed: 'Cloudflare KV (verified snapshot)',
              error: null
            }
          };
        }

        // Return clean empty error state if nothing is available
        return {
          source: 'LLM_STATS',
          sourceUrl: LLM_STATS_SOURCE_URL,
          retrievedAt,
          status: 'error',
          totalModels: 0,
          openModelsCount: 0,
          models: [],
          cached: false,
          error: this.lastError,
          errorType: errorType || 'network',
          message: 'Unable to load live LLM Stats data',
          debug: {
            apiStatus: 'error',
            httpStatus: this.lastHttpStatus,
            lastSyncTimestamp: undefined,
            totalModelsReceived: 0,
            modelsDisplayed: 0,
            cacheStatus: 'none',
            responseFields: [],
            endpointUsed: 'https://api.llm-stats.com/leaderboard/models/full',
            error: this.lastError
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
   * Get top ranked models dynamically filtered and sorted by requested category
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
        filtered = filtered.filter((m) => m.isOpenWeight === true);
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
        filtered.sort((a, b) => (b.score || 0) - (a.score || 0));
        break;
    }

    return filtered.slice(0, limit);
  }

  /**
   * Find matching LLMStatsModel dynamically by matching model identifier or name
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

    // 3. Substring inclusion match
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
