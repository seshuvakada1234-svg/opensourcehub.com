import fs from 'fs';

async function buildSnapshot() {
  const [fullModelsRes, matrixRes, compactIndexesRes, metricsRes, v1Res] = await Promise.all([
    fetch('https://api.llm-stats.com/leaderboard/models/full').then(r => r.json()).catch(() => []),
    fetch('https://api.llm-stats.com/leaderboard/benchmarks/matrix').then(r => r.json()).catch(() => ({ models: [] })),
    fetch('https://api.llm-stats.com/leaderboard/indexes/compact').then(r => r.json()).catch(() => ({})),
    fetch('https://api.llm-stats.com/v1/models/metrics').then(r => r.json()).catch(() => []),
    fetch('https://api.llm-stats.com/v1/models').then(r => r.json()).catch(() => [])
  ]);

  const fullModelMap = new Map();
  if (Array.isArray(fullModelsRes)) {
    fullModelsRes.forEach(m => { if (m.model_id) fullModelMap.set(m.model_id, m); });
  }

  const matrixModelMap = new Map();
  const mList = Array.isArray(matrixRes.models) ? matrixRes.models : Object.values(matrixRes.models || {});
  mList.forEach(m => { if (m && m.model_id) matrixModelMap.set(m.model_id, m); });

  const compactIndexesMap = new Map();
  for (const [cat, data] of Object.entries(compactIndexesRes)) {
    const catMap = new Map();
    if (data && Array.isArray(data.models)) {
      data.models.forEach(m => { if (m && m.model_id) catMap.set(m.model_id, m); });
    }
    compactIndexesMap.set(cat, catMap);
  }

  const metricsMap = new Map();
  if (Array.isArray(metricsRes)) {
    metricsRes.forEach(m => { if (m.model_id) metricsMap.set(m.model_id, m); });
  }

  const v1ModelsMap = new Map();
  if (Array.isArray(v1Res)) {
    v1Res.forEach(m => { if (m.id) v1ModelsMap.set(m.id, m); });
  }

  function normalizeConservative(val) {
    if (val === undefined || val === null || val === '') return undefined;
    const num = Number(val);
    if (isNaN(num) || !isFinite(num) || num < 0 || num > 100) return undefined;
    return Math.round(num * 10) / 10;
  }

  function getCountry(org, id) {
    const lowerOrg = (org || '').toLowerCase();
    const lowerId = (id || '').toLowerCase();
    if (lowerOrg.includes('anthropic') || lowerOrg.includes('openai') || lowerOrg.includes('meta') || lowerOrg.includes('google') || lowerOrg.includes('nvidia') || lowerOrg.includes('xai') || lowerOrg.includes('microsoft') || lowerOrg.includes('cohere') || lowerOrg.includes('amazon')) return 'United States';
    if (lowerOrg.includes('mistral') || lowerOrg.includes('kyutai')) return 'France';
    if (lowerOrg.includes('deepseek') || lowerOrg.includes('alibaba') || lowerOrg.includes('qwen') || lowerOrg.includes('zhipu') || lowerOrg.includes('xiaomi') || lowerOrg.includes('bytedance') || lowerOrg.includes('moonshot') || lowerOrg.includes('minimax') || lowerOrg.includes('stepfun') || lowerOrg.includes('baichuan') || lowerOrg.includes('01.ai')) return 'China';
    if (lowerOrg.includes('tii') || lowerId.includes('falcon')) return 'United Arab Emirates';
    return 'Global';
  }

  const allRawModels = [];
  const existingIds = new Set();
  fullModelMap.forEach((m, id) => {
    if (!existingIds.has(id)) {
      existingIds.add(id);
      allRawModels.push({ id: m.model_id || id, name: m.name, ...m });
    }
  });

  const generalIndex = compactIndexesMap.get('general');
  if (generalIndex) {
    generalIndex.forEach((m, id) => {
      if (!existingIds.has(id)) {
        existingIds.add(id);
        allRawModels.push({ id: m.model_id || id, name: m.model_name || id, ...m });
      }
    });
  }

  const retrievedAt = new Date().toISOString();
  const normalizedModels = [];

  for (const rawModel of allRawModels) {
    const id = String(rawModel.id || rawModel.model_id || '').trim();
    if (!id) continue;
    const full = fullModelMap.get(id) || {};
    const mat = matrixModelMap.get(id) || {};
    const matScores = mat.benchmark_scores || {};
    const v1Model = v1ModelsMap.get(id) || {};
    const metric = metricsMap.get(id) || {};

    const name = String(rawModel.name || full.name || id).trim();

    let org = 'Community';
    let orgId = undefined;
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
    }

    let license = '—';
    const rawLic = rawModel.license ?? full.license;
    if (rawLic) {
      if (typeof rawLic === 'string' && rawLic.trim() !== '' && rawLic.trim() !== 'unknown') {
        license = rawLic.trim().replace(/_/g, ' ');
      } else if (typeof rawLic === 'object') {
        license = rawLic.name || rawLic.id || '—';
      }
    }

    let isOpenWeight = false;
    if (
      rawModel.open_weight === true || rawModel.is_open_weight === true ||
      full.is_open === true ||
      (typeof rawLic === 'string' && (rawLic.toLowerCase().includes('mit') || rawLic.toLowerCase().includes('apache') || rawLic.toLowerCase().includes('open') || rawLic.toLowerCase().includes('community') || rawLic.toLowerCase().includes('kimi') || rawLic.toLowerCase().includes('qwen')))
    ) {
      isOpenWeight = true;
    }

    let parameters = undefined;
    const rawParams = rawModel.param_count ?? full.params ?? rawModel.parameters;
    if (rawParams !== undefined && rawParams !== null) {
      const pc = Number(rawParams);
      if (!isNaN(pc) && pc > 0) {
        parameters = pc >= 1e6 ? Math.round((pc / 1e9) * 10) / 10 : Math.round(pc * 10) / 10;
      }
    }

    let context = undefined;
    const rawContext = rawModel.context_window ?? full.context ?? mat.context ?? v1Model?.context_length;
    if (rawContext !== undefined && rawContext !== null) {
      const c = Number(rawContext);
      if (!isNaN(c) && c > 0) context = c;
    }

    let speed = undefined;
    const rawThroughput = metric.avg_throughput ?? full.throughput;
    if (rawThroughput !== undefined && rawThroughput !== null) {
      const s = Number(rawThroughput);
      if (!isNaN(s) && s > 0) speed = Math.round(s * 10) / 10;
    }

    let latency = undefined;
    const rawLatency = metric.avg_latency ?? full.latency;
    if (rawLatency !== undefined && rawLatency !== null) {
      const l = Number(rawLatency);
      if (!isNaN(l) && l > 0) latency = Math.round(l);
    }

    let inputPricePerMillion = undefined;
    let outputPricePerMillion = undefined;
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

    const compactGeneral = compactIndexesMap.get('general')?.get(id);
    const score = normalizeConservative(compactGeneral?.conservative);

    let reasoning = undefined;
    const rawGpqa = full.gpqa_score ?? matScores['gpqa']?.score;
    if (rawGpqa !== null && rawGpqa !== undefined) {
      const num = Number(rawGpqa);
      if (!isNaN(num) && num > 0) reasoning = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
    }
    if (reasoning === undefined) {
      const compactReas = compactIndexesMap.get('reasoning')?.get(id);
      reasoning = normalizeConservative(compactReas?.conservative);
    }

    let coding = undefined;
    const rawSwe = full.swe_bench_verified_score ?? matScores['swe-bench-verified']?.score ?? matScores['livecodebench']?.score;
    if (rawSwe !== null && rawSwe !== undefined) {
      const num = Number(rawSwe);
      if (!isNaN(num) && num > 0) coding = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
    }
    if (coding === undefined) {
      const compactCode = compactIndexesMap.get('code')?.get(id) ?? compactIndexesMap.get('coding')?.get(id);
      coding = normalizeConservative(compactCode?.conservative);
    }

    let math = undefined;
    const rawMath = full.aime_2025_score ?? matScores['aime-2025']?.score ?? matScores['math']?.score;
    if (rawMath !== null && rawMath !== undefined) {
      const num = Number(rawMath);
      if (!isNaN(num) && num > 0) math = num <= 1 ? Math.round(num * 1000) / 10 : Math.round(num * 10) / 10;
    }
    if (math === undefined) {
      const compactMath = compactIndexesMap.get('math')?.get(id);
      math = normalizeConservative(compactMath?.conservative);
    }

    const compactAgent = compactIndexesMap.get('agents')?.get(id);
    const agent = normalizeConservative(compactAgent?.conservative);

    const compactTool = compactIndexesMap.get('tool_calling')?.get(id);
    const toolUse = normalizeConservative(compactTool?.conservative);

    const compactScience = compactIndexesMap.get('science')?.get(id);
    const research = normalizeConservative(compactScience?.conservative);

    const benchmarks = {};
    if (reasoning !== undefined) benchmarks['GPQA'] = reasoning;
    if (coding !== undefined) benchmarks['SWE-bench'] = coding;
    if (math !== undefined) benchmarks['AIME / Math'] = math;

    normalizedModels.push({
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
      inputPricePerMillion,
      outputPricePerMillion,
      license,
      country: getCountry(org, id),
      isOpenWeight,
      inputModalities: ['text'],
      outputModalities: ['text'],
      benchmarks,
      source: 'LLM_STATS',
      sourceUrl: `https://llm-stats.com/models/${id}`,
      retrievedAt
    });
  }

  normalizedModels.sort((a, b) => {
    if (a.score !== undefined && b.score !== undefined) return b.score - a.score;
    if (a.score !== undefined) return -1;
    if (b.score !== undefined) return 1;
    return (b.parameters || 0) - (a.parameters || 0);
  });

  const snapshot = {
    source: 'LLM_STATS',
    sourceUrl: 'https://llm-stats.com',
    retrievedAt,
    status: 'fresh',
    totalModels: normalizedModels.length,
    openModelsCount: normalizedModels.filter(m => m.isOpenWeight).length,
    models: normalizedModels
  };

  fs.writeFileSync('./src/data/llmStatsSnapshot.json', JSON.stringify(snapshot, null, 2));
  console.log('Successfully saved snapshot of', normalizedModels.length, 'models to ./src/data/llmStatsSnapshot.json');
}

buildSnapshot();
