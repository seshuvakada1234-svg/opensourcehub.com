/**
 * OpenSourceHub Cloudflare Worker Backend Search API
 * Handles live parallel search across GitHub REST API & Hugging Face API
 * Includes Cloudflare KV caching with 24-hour TTL, query expansion, deduplication & ranking.
 */

const ALLOWED_ORIGINS = [
  'https://opensourcehub-com.vercel.app',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173'
];

// Query expansion mapping for domain categories with proper quote escaping for GitHub API search
const QUERY_EXPANSION_MAP = {
  'deepseek': ['DeepSeek', 'DeepSeek-R1', 'DeepSeek-V3', 'DeepSeek-Coder'],
  'deepseek-r1': ['DeepSeek-R1', 'DeepSeek R1', 'DeepSeek-V3', 'DeepSeek'],
  'deepseek r1': ['DeepSeek-R1', 'DeepSeek R1', 'DeepSeek-V3', 'DeepSeek'],
  'qwen': ['Qwen', 'Qwen2.5', 'Qwen-Coder', 'Qwen-VL'],
  'llama': ['Llama', 'Llama-3.3', 'Llama3', 'Meta-Llama'],
  'ocr': ['OCR', '"Optical Character Recognition"', '"Text Recognition"', 'PaddleOCR', 'EasyOCR', 'Tesseract'],
  'text to video': ['"text-to-video"', '"video generation"', 'CogVideoX', 'Open-Sora', 'LTX Video', 'HunyuanVideo', 'Wan 2.2', 'AnimateDiff', 'Stable Video Diffusion', 'Mochi', 'Pyramid Flow'],
  'image generation': ['"image generation"', '"text-to-image"', '"stable diffusion"', 'FLUX.1', 'Midjourney', 'SDXL'],
  'image editing': ['"image editing"', 'Inpainting', 'ControlNet', 'InstructPix2Pix', '"image to image"'],
  'speech': ['"speech recognition"', 'Whisper', 'ASR', '"Speech-to-Text"', '"Text-to-Speech"'],
  'tts': ['TTS', '"text to speech"', '"voice synthesis"', 'Bark', 'Coqui', 'ChatTTS', 'Kokoro'],
  'stt': ['STT', '"speech to text"', 'Whisper', 'Faster-Whisper'],
  'llm': ['LLM', '"large language model"', 'Llama', 'Mistral', 'Qwen', 'DeepSeek', 'Gemma'],
  'chat': ['Chatbot', 'ChatGPT', 'Open-WebUI', 'ChatUI'],
  'rag': ['RAG', '"retrieval augmented generation"', 'LlamaIndex', 'LangChain'],
  'ai agent': ['"AI Agent"', '"Autonomous Agent"', 'AutoGPT', 'CrewAI'],
  'general ai': ['"AI Agent"', '"Autonomous Agent"', 'AutoGPT', 'CrewAI'],
  'general-ai': ['"AI Agent"', '"Autonomous Agent"', 'AutoGPT', 'CrewAI'],
  'general ai assistant': ['"AI Agent"', '"Autonomous Agent"', 'AutoGPT', 'CrewAI'],
  'general-ai-assistant': ['"AI Agent"', '"Autonomous Agent"', 'AutoGPT', 'CrewAI'],
  'coding agent': ['"coding agent"', '"AI software engineer"', 'Aider', 'OpenDevin', 'Devin', 'SWE-bench'],
  'browser agent': ['"browser agent"', '"web automation agent"', 'WebArena'],
  'research agent': ['"research agent"', '"deep research"', 'GPT-Researcher'],
  'trading agent': ['"trading agent"', 'Freqtrade', 'FinRL'],
  'finance agent': ['"finance agent"', 'FinGPT'],
  'voice agent': ['"voice agent"', '"speech agent"', 'Ultravox', 'Pipecat'],
  'mcp': ['MCP', '"model context protocol"', 'Anthropic MCP'],
  'developer tools': ['"developer tools"', 'DevTools', 'CLI'],
  'security': ['"AI Security"', '"Vulnerability Scanner"', 'LLM Guard'],
  'vector database': ['"vector database"', 'Pinecone', 'Qdrant', 'ChromaDB', 'Milvus', 'Weaviate', 'Pgvector'],
  'framework': ['LangChain', 'LlamaIndex', 'Haystack', 'DSPy', 'Smolagents'],
  'sdk': ['"Vercel AI SDK"', 'OpenAI-SDK', 'Anthropic-SDK']
};

/**
 * Generate CORS headers based on incoming request origin
 */
function getCorsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const isAllowed = !origin || ALLOWED_ORIGINS.includes(origin) || origin.endsWith('.vercel.app') || origin.includes('localhost') || origin.includes('127.0.0.1');
  const allowedOrigin = isAllowed && origin ? origin : '*';

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Access-Control-Max-Age': '86400',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

/**
 * Normalize search query according to Cloudflare KV specifications
 * "Text To Video" -> "text-to-video"
 */
function normalizeQuery(rawQuery) {
  return (rawQuery || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-');
}

/**
 * Get expanded query search term or original
 */
function getExpandedQuery(normalizedKey) {
  const rawSpaced = normalizedKey.replace(/-/g, ' ');
  if (QUERY_EXPANSION_MAP[rawSpaced]) {
    // Return max 4 top terms joined by OR to avoid GitHub query length / syntax limit
    return QUERY_EXPANSION_MAP[rawSpaced].slice(0, 4).join(' OR ');
  }
  return rawSpaced.includes(' ') ? `"${rawSpaced}"` : rawSpaced;
}

/**
 * Safely fetch GitHub REST API with full error, rate limit & query fallback handling
 */
async function fetchGitHub(query, token, fallbackQuery = null) {
  try {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=100`;
    const headers = {
      'User-Agent': 'OpenSourceHub-Worker/1.0',
      'Accept': 'application/vnd.github.v3+json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(url, { headers, signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(`[GitHub API Warning] Status ${res.status} for query "${query}"`);
      if (fallbackQuery && fallbackQuery !== query) {
        console.log(`[GitHub API Fallback] Retrying with fallback query: "${fallbackQuery}"`);
        return await fetchGitHub(fallbackQuery, token, null);
      }
      return { success: false, items: [] };
    }

    const data = await res.json();
    const items = data.items || [];

    // If expanded search returned 0 items, try fallback query
    if (items.length === 0 && fallbackQuery && fallbackQuery !== query) {
      console.log(`[GitHub API Zero Items] Retrying with fallback query: "${fallbackQuery}"`);
      return await fetchGitHub(fallbackQuery, token, null);
    }

    return { success: true, items };
  } catch (err) {
    console.error(`[GitHub API Error] ${err.message}`);
    if (fallbackQuery && fallbackQuery !== query) {
      return await fetchGitHub(fallbackQuery, token, null);
    }
    return { success: false, items: [] };
  }
}

/**
 * Safely fetch Hugging Face API with full error & rate limit handling
 */
async function fetchHuggingFace(query, token) {
  try {
    const cleanSearch = query.replace(/-/g, ' ').trim();
    const url = `https://huggingface.co/api/models?search=${encodeURIComponent(cleanSearch)}&limit=100&full=true`;
    const headers = {
      'User-Agent': 'OpenSourceHub-Worker/1.0'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(url, { headers, signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(`[Hugging Face API Warning] Status ${res.status} for query "${cleanSearch}"`);
      return { success: false, items: [] };
    }

    const data = await res.json();
    return { success: true, items: Array.isArray(data) ? data : [] };
  } catch (err) {
    console.error(`[Hugging Face API Error] ${err.message}`);
    return { success: false, items: [] };
  }
}

/**
 * Format GitHub repository item into standard output format
 */
function formatGitHubItem(repo) {
  const owner = repo.owner?.login || 'GitHub';
  const repoFullName = repo.full_name || `${owner}/${repo.name}`;

  return {
    id: `gh-${repo.id}`,
    type: 'github',
    repository: repoFullName,
    name: repo.name,
    description: repo.description || 'No official description provided.',
    owner,
    stars: repo.stargazers_count || 0,
    forks: repo.forks_count || 0,
    language: repo.language || 'Code',
    license: repo.license?.name || repo.license?.spdx_id || 'MIT',
    updatedAt: repo.updated_at || repo.pushed_at || new Date().toISOString(),
    homepage: repo.homepage || repo.html_url,
    githubUrl: repo.html_url,
    huggingfaceUrl: null,
    avatar: repo.owner?.avatar_url || `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(owner)}`,
    topics: repo.topics || [],
    downloads: 0,
    likes: repo.stargazers_count || 0,
    verified: (repo.stargazers_count || 0) > 100 || repo.owner?.type === 'Organization'
  };
}

/**
 * Format Hugging Face model item into standard output format
 */
function formatHuggingFaceItem(model) {
  const author = model.author || model.id.split('/')[0] || 'HuggingFace';
  const name = model.id.split('/')[1] || model.id;

  return {
    id: `hf-${model.id.replace(/[^a-zA-Z0-9]/g, '-')}`,
    type: 'huggingface',
    repository: model.id,
    name,
    description: `Official Hugging Face AI model (${model.id}) with ${(model.downloads || 0).toLocaleString()} downloads.`,
    owner: author,
    stars: model.likes || 0,
    forks: 0,
    language: 'Python',
    license: 'Open Source',
    updatedAt: model.lastModified || new Date().toISOString(),
    homepage: `https://huggingface.co/${model.id}`,
    githubUrl: null,
    huggingfaceUrl: `https://huggingface.co/${model.id}`,
    avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(author)}`,
    topics: model.tags ? model.tags.slice(0, 8) : ['AI Model', author],
    downloads: model.downloads || 0,
    likes: model.likes || 0,
    verified: Boolean(model.private === false && (model.likes || 0) > 50)
  };
}

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = getCorsHeaders(request);

    // Handle OPTIONS Preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method !== 'GET') {
      return new Response(JSON.stringify({ success: false, error: 'Method Not Allowed' }), {
        status: 405,
        headers: corsHeaders
      });
    }

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/$/, '') || '/';

    // Root endpoint: GET / returns status ok
    if (pathname === '/') {
      return new Response(JSON.stringify({
        status: 'ok',
        service: 'OpenSourceHub API'
      }), {
        status: 200,
        headers: corsHeaders
      });
    }

    // Support /search, /api/search, /api/agents/category, /api/general-ai-assistant, /api/agent-categories, etc.
    const isCategoryRoute = pathname.includes('/category') || pathname.includes('general-ai') || pathname.includes('/agent-categories');
    const isSearchRoute = pathname === '/search' || pathname === '/api/search' || pathname === '/api/agents';

    if (!isSearchRoute && !isCategoryRoute && pathname !== '/') {
      return new Response(JSON.stringify({ success: false, error: 'Not Found. Available endpoints: GET /, GET /search, GET /api/agents/category' }), {
        status: 404,
        headers: corsHeaders
      });
    }

    let categorySlug = url.searchParams.get('slug') || url.searchParams.get('category') || 'general-ai';
    if (pathname.includes('general-ai-assistant')) {
      categorySlug = 'general-ai-assistant';
    } else if (pathname.includes('general-ai')) {
      categorySlug = 'general-ai';
    }

    const rawQuery = url.searchParams.get('q') || categorySlug || 'ai';
    const normalizedKey = normalizeQuery(rawQuery);
    const cacheKey = `search:${normalizedKey}`;

    // 1. Check Cloudflare KV Cache
    if (env.CACHE) {
      try {
        const cachedData = await env.CACHE.get(cacheKey, { type: 'json' });
        if (cachedData) {
          return new Response(JSON.stringify({
            success: true,
            query: rawQuery,
            normalizedQuery: normalizedKey,
            cached: true,
            count: cachedData.length,
            results: cachedData
          }), {
            status: 200,
            headers: corsHeaders
          });
        }
      } catch (cacheErr) {
        console.warn(`[KV Cache Read Warning] ${cacheErr.message}`);
      }
    }

    // 2. Query expansion
    const expandedSearchQuery = getExpandedQuery(normalizedKey);

    // 3. Parallel live API requests with fallback resilience
    const simpleFallbackQuery = normalizedKey.replace(/-/g, ' ');
    const [ghRes, hfRes] = await Promise.all([
      fetchGitHub(expandedSearchQuery, env.GITHUB_TOKEN, simpleFallbackQuery),
      fetchHuggingFace(simpleFallbackQuery, env.HUGGINGFACE_TOKEN)
    ]);

    // Check if both APIs completely failed
    if (!ghRes.success && !hfRes.success) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Live search unavailable'
      }), {
        status: 503,
        headers: corsHeaders
      });
    }

    // 4. Format items
    const formattedGitHub = (ghRes.items || []).map(formatGitHubItem);
    const formattedHF = (hfRes.items || []).map(formatHuggingFaceItem);

    // 5. Merge & Deduplicate (Prefer GitHub repo if duplicate repository exists)
    const mergedMap = new Map();

    // Insert GitHub items first
    formattedGitHub.forEach((item) => {
      const key = `${item.name.toLowerCase()}-${item.owner.toLowerCase()}`;
      mergedMap.set(key, item);
    });

    // Insert HF items only if key doesn't exist
    formattedHF.forEach((item) => {
      const key = `${item.name.toLowerCase()}-${item.owner.toLowerCase()}`;
      if (!mergedMap.has(key)) {
        mergedMap.set(key, item);
      }
    });

    let results = Array.from(mergedMap.values());

    // 6. Ranking Specification:
    // 1. GitHub Stars (descending)
    // 2. Repository Quality (Description exists, License exists, Verified organization)
    // 3. Recently Updated (descending)
    // 4. Hugging Face Likes (descending)
    results.sort((a, b) => {
      // 1. GitHub Stars
      if ((b.stars || 0) !== (a.stars || 0)) {
        return (b.stars || 0) - (a.stars || 0);
      }

      // 2. Repository Quality
      const getQualityScore = (item) => {
        let score = 0;
        if (item.description && item.description.length > 5 && item.description !== 'No official description provided.') {
          score += 1;
        }
        if (item.license && item.license !== 'Unknown' && item.license !== 'None') {
          score += 1;
        }
        if (item.verified) {
          score += 1;
        }
        return score;
      };

      const qualityA = getQualityScore(a);
      const qualityB = getQualityScore(b);
      if (qualityB !== qualityA) {
        return qualityB - qualityA;
      }

      // 3. Recently Updated
      const dateA = new Date(a.updatedAt).getTime() || 0;
      const dateB = new Date(b.updatedAt).getTime() || 0;
      if (dateB !== dateA) {
        return dateB - dateA;
      }

      // 4. Hugging Face Likes
      return (b.likes || 0) - (a.likes || 0);
    });

    // 7. Top 100 limit
    results = results.slice(0, 100);

    // 8. Store in Cloudflare KV (24 hours TTL = 86400s)
    if (env.CACHE && results.length > 0) {
      ctx.waitUntil(
        env.CACHE.put(cacheKey, JSON.stringify(results), { expirationTtl: 86400 }).catch((err) => {
          console.warn(`[KV Cache Write Warning] ${err.message}`);
        })
      );
    }

    return new Response(JSON.stringify({
      success: true,
      query: rawQuery,
      normalizedQuery: normalizedKey,
      cached: false,
      count: results.length,
      githubCount: formattedGitHub.length,
      huggingFaceCount: formattedHF.length,
      items: results,
      results
    }), {
      status: 200,
      headers: corsHeaders
    });
  }
};
