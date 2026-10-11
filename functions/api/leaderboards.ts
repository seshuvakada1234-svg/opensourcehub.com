// Cloudflare Pages Function for /api/leaderboards
// Fetches and normalizes official ZeroEval / LLM Stats rankings with Cloudflare KV caching

export async function onRequest(context: any) {
  const { request, env } = context;
  const url = new URL(request.url);

  const corsHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const isRefresh = url.searchParams.get('refresh') === 'true';
  const KV_CACHE_KEY = 'leaderboard:llm_stats_v3';
  const PRIMARY_API = 'https://api.zeroeval.com';
  const MIRROR_API = 'https://api.llm-stats.com';

  // 1. Check Cloudflare KV Cache if available and not forcing refresh
  let staleData: any = null;
  if (env && env.CACHE) {
    try {
      const cached = await env.CACHE.get(KV_CACHE_KEY, { type: 'json' });
      if (cached && Array.isArray(cached.models) && cached.models.length > 0 && cached.status !== 'error') {
        staleData = cached;
        if (!isRefresh) {
          return new Response(
            JSON.stringify({
              ...cached,
              cached: true,
              status: 'cached'
            }),
            { status: 200, headers: corsHeaders }
          );
        }
      }
    } catch (kvErr) {
      console.warn('[Pages Functions KV Error]', kvErr);
    }
  }

  // Helper fetch with failover
  async function safeFetch(path: string, headers: Record<string, string>) {
    try {
      const res = await fetch(`${PRIMARY_API}${path}`, { headers });
      if (res.ok || res.status === 401 || res.status === 403 || res.status === 429) {
        return res;
      }
    } catch (_) {}
    try {
      return await fetch(`${MIRROR_API}${path}`, { headers });
    } catch (_) {
      return null;
    }
  }

  // 2. Fetch live data
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (env && env.LLM_STATS_API_KEY) {
      headers['Authorization'] = `Bearer ${env.LLM_STATS_API_KEY}`;
    }

    const [fullRes, compactRes, matrixRes, v1Res, metricsRes] = await Promise.all([
      safeFetch('/leaderboard/models/full', headers),
      safeFetch('/leaderboard/indexes/compact', headers),
      safeFetch('/leaderboard/benchmarks/matrix', headers),
      safeFetch('/v1/models', headers),
      safeFetch('/v1/models/metrics', headers)
    ]);

    if (!fullRes && !compactRes) {
      throw new Error('ZeroEval / LLM Stats API unreachable');
    }

    const fullJson = fullRes && fullRes.ok ? await fullRes.json() : [];
    const compactJson = compactRes && compactRes.ok ? await compactRes.json() : {};
    const matrixJson = matrixRes && matrixRes.ok ? await matrixRes.json() : { models: {} };
    const v1Json = v1Res && v1Res.ok ? await v1Res.json() : [];
    const metricsJson = metricsRes && metricsRes.ok ? await metricsRes.json() : [];

    const fullMap = new Map();
    if (Array.isArray(fullJson)) {
      fullJson.forEach((m: any) => {
        if (m && m.model_id) fullMap.set(m.model_id, m);
      });
    }

    const matMap = new Map();
    const mList = Array.isArray(matrixJson.models) ? matrixJson.models : Object.values(matrixJson.models || {});
    mList.forEach((m: any) => {
      if (m && m.model_id) matMap.set(m.model_id, m);
    });

    const compactMap = new Map();
    if (compactJson && typeof compactJson === 'object') {
      for (const [cat, data] of Object.entries(compactJson as Record<string, any>)) {
        const catMap = new Map();
        if (data && Array.isArray(data.models)) {
          data.models.forEach((m: any) => {
            if (m && m.model_id) catMap.set(m.model_id, m);
          });
        }
        compactMap.set(cat, catMap);
      }
    }

    const metricsMap = new Map();
    if (Array.isArray(metricsJson)) {
      metricsJson.forEach((m: any) => {
        if (m && m.model_id) metricsMap.set(m.model_id, m);
      });
    }

    const v1Map = new Map();
    if (Array.isArray(v1Json)) {
      v1Json.forEach((m: any) => {
        if (m && m.id) v1Map.set(m.id, m);
      });
    }

    const allModels: any[] = [];
    const seenIds = new Set();

    fullMap.forEach((m: any, id: string) => {
      if (!seenIds.has(id)) {
        seenIds.add(id);
        allModels.push(m);
      }
    });

    const genModels = compactMap.get('general');
    if (genModels) {
      genModels.forEach((m: any, id: string) => {
        if (!seenIds.has(id)) {
          seenIds.add(id);
          allModels.push({ model_id: id, name: m.model_name || id, ...m });
        }
      });
    }

    const retrievedAt = new Date().toISOString();

    const normalizeScore = (val: any) => {
      if (val === undefined || val === null || val === '') return undefined;
      const num = Number(val);
      if (isNaN(num) || num < 0 || num > 100) return undefined;
      return Math.round(num * 10) / 10;
    };

    const normalized = allModels.map((raw: any) => {
      const id = String(raw.model_id || raw.id || '').trim();
      const full = fullMap.get(id) || {};
      const mat = matMap.get(id) || {};
      const matScores = mat.benchmark_scores || {};
      const v1 = v1Map.get(id) || {};
      const metric = metricsMap.get(id) || {};

      const name = String(raw.name || full.name || raw.display_name || id).trim();
      const org = full.organization || raw.organization || raw.organization_name || 'Community';
      const rawLic = String(full.license || raw.license || '').trim().toLowerCase();
      const lowerId = id.toLowerCase();
      const lowerOrg = org.toLowerCase();

      // Standard LLM Stats & ZeroEval classification for Open-Weights:
      // Models with 'proprietary' license are strictly closed.
      // All other valid licenses are open-weights.
      let isOpen = false;
      if (rawLic === 'proprietary' || rawLic.includes('proprietary')) {
        isOpen = false;
      } else if (rawLic && rawLic !== 'unknown') {
        isOpen = true;
      } else if (raw.open_weight === true || raw.is_open === true || full.is_open === true) {
        isOpen = true;
      } else if (
        lowerId.startsWith('deepseek') ||
        lowerId.startsWith('llama') ||
        lowerId.startsWith('qwen') ||
        lowerId.startsWith('gemma') ||
        lowerId.includes('distill') ||
        lowerId.includes('euryale') ||
        lowerId.includes('mythomax')
      ) {
        isOpen = true;
      }

      let license = '—';
      if (rawLic && rawLic !== 'unknown') {
        if (rawLic === 'mit') license = 'MIT';
        else if (rawLic === 'apache_2_0' || rawLic.includes('apache')) license = 'Apache 2.0';
        else if (rawLic.includes('llama')) license = 'Llama Community';
        else if (rawLic.includes('deepseek')) license = 'DeepSeek License';
        else if (rawLic.includes('kimi')) license = 'Kimi Open License';
        else if (rawLic.includes('glm')) license = 'GLM Open License';
        else if (rawLic.includes('gemma')) license = 'Gemma Terms';
        else if (rawLic.includes('qwen') || rawLic.includes('tongyi')) license = 'Qwen Community';
        else if (rawLic.includes('mistral')) license = 'Mistral Research';
        else if (rawLic.includes('nvidia')) license = 'NVIDIA Open';
        else if (rawLic.includes('jamba')) license = 'Jamba Open';
        else if (rawLic.includes('lfm')) license = 'Liquid Open';
        else if (rawLic.includes('openmdw')) license = 'OpenMDW';
        else if (rawLic.includes('modified_mit')) license = 'Modified MIT';
        else if (rawLic.includes('creative_commons') || rawLic.includes('cc_by')) license = rawLic.includes('nc') ? 'CC-BY-NC 4.0' : 'CC-BY 4.0';
        else if (rawLic.includes('mnpl')) license = 'MNPL 0.1';
        else if (rawLic.includes('proprietary')) license = 'Proprietary';
        else license = rawLic.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      } else if (isOpen) {
        license = 'Open Weights';
      }

      let params: number | undefined = undefined;
      const rawP = full.params ?? raw.params ?? raw.param_count;
      if (rawP && !isNaN(Number(rawP)) && Number(rawP) > 0) {
        const pc = Number(rawP);
        params = pc >= 1e6 ? Math.round((pc / 1e9) * 10) / 10 : Math.round(pc * 10) / 10;
      }

      const context = v1.context_length ?? full.context ?? undefined;
      const speed = metric.avg_throughput ? Math.round(metric.avg_throughput * 10) / 10 : full.throughput ? Math.round(full.throughput * 10) / 10 : undefined;
      const latency = metric.avg_latency ? Math.round(metric.avg_latency) : full.latency ? Math.round(full.latency) : undefined;
      const ttft = metric.avg_ttft ? Math.round(metric.avg_ttft) : undefined;

      const inputPrice = v1.input_price ?? full.input_price ?? undefined;
      const outputPrice = v1.output_price ?? full.output_price ?? undefined;

      // Authentic scores
      const compactGen = compactMap.get('general')?.get(id);
      const score = normalizeScore(compactGen?.conservative);

      let reasoning = undefined;
      const rawGpqa = full.gpqa_score ?? matScores['gpqa']?.score;
      if (rawGpqa !== null && rawGpqa !== undefined && !isNaN(Number(rawGpqa))) {
        const num = Number(rawGpqa);
        reasoning = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
      }
      if (reasoning === undefined) {
        reasoning = normalizeScore(compactMap.get('reasoning')?.get(id)?.conservative);
      }

      let coding = undefined;
      const rawSwe = full.swe_bench_verified_score ?? matScores['swe-bench-verified']?.score;
      if (rawSwe !== null && rawSwe !== undefined && !isNaN(Number(rawSwe))) {
        const num = Number(rawSwe);
        coding = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
      }
      if (coding === undefined) {
        coding = normalizeScore(compactMap.get('code')?.get(id)?.conservative ?? compactMap.get('coding')?.get(id)?.conservative);
      }

      let math = undefined;
      const rawMath = full.aime_2025_score ?? matScores['aime-2025']?.score;
      if (rawMath !== null && rawMath !== undefined && !isNaN(Number(rawMath))) {
        const num = Number(rawMath);
        math = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
      }
      if (math === undefined) {
        math = normalizeScore(compactMap.get('math')?.get(id)?.conservative);
      }

      const agent = normalizeScore(compactMap.get('agents')?.get(id)?.conservative);
      const toolUse = normalizeScore(compactMap.get('tool_calling')?.get(id)?.conservative);
      const research = normalizeScore(compactMap.get('science')?.get(id)?.conservative);

      const benchmarks: Record<string, number | null> = {};
      if (score !== undefined) benchmarks['General Score'] = score;
      if (reasoning !== undefined) benchmarks['Reasoning (GPQA)'] = reasoning;
      if (coding !== undefined) benchmarks['Coding (SWE-bench)'] = coding;
      if (math !== undefined) benchmarks['Math (AIME / GSM8K)'] = math;

      return {
        id,
        name,
        organization: org,
        score,
        reasoning,
        coding,
        math,
        research,
        agent,
        toolUse,
        codeArena: coding,
        context,
        parameters: params,
        speed,
        latency,
        ttft,
        inputPricePerMillion: inputPrice,
        outputPricePerMillion: outputPrice,
        license,
        country: lowerOrg.includes('deepseek') || lowerOrg.includes('qwen') ? 'China' : lowerOrg.includes('mistral') ? 'France' : 'United States',
        isOpenWeight: isOpen,
        benchmarks,
        source: 'LLM_STATS',
        sourceUrl: `https://llm-stats.com/models/${id}`,
        retrievedAt
      };
    });

    normalized.sort((a: any, b: any) => {
      if (a.score !== undefined && b.score !== undefined) return b.score - a.score;
      if (a.score !== undefined) return -1;
      if (b.score !== undefined) return 1;
      return (b.parameters || 0) - (a.parameters || 0);
    });

    const payload = {
      source: 'LLM_STATS',
      sourceUrl: 'https://llm-stats.com',
      retrievedAt,
      status: 'fresh',
      totalModels: normalized.length,
      openModelsCount: normalized.filter((m: any) => m.isOpenWeight).length,
      models: normalized,
      cached: false
    };

    // Store in KV with 24h TTL
    if (env && env.CACHE) {
      try {
        await env.CACHE.put(KV_CACHE_KEY, JSON.stringify(payload), { expirationTtl: 86400 });
      } catch (_) {}
    }

    return new Response(JSON.stringify(payload), { status: 200, headers: corsHeaders });
  } catch (err: any) {
    console.error('[Leaderboards Function Error]', err);

    if (staleData) {
      return new Response(
        JSON.stringify({
          ...staleData,
          cached: true,
          status: 'cached',
          message: 'Serving cached leaderboard (live refresh failed)'
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({
        source: 'LLM_STATS',
        sourceUrl: 'https://llm-stats.com',
        retrievedAt: new Date().toISOString(),
        status: 'error',
        totalModels: 0,
        openModelsCount: 0,
        models: [],
        cached: false,
        error: err?.message || 'Failed to load live LLM Stats data'
      }),
      { status: 502, headers: corsHeaders }
    );
  }
}
