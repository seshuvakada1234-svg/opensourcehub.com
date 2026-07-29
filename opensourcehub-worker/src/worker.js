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

// Query expansion mapping for domain categories
const QUERY_EXPANSION_MAP = {
  'ocr': ['OCR', 'Optical Character Recognition', 'Text Recognition', 'Document OCR', 'PaddleOCR', 'EasyOCR', 'Tesseract', 'docTR', 'TrOCR'],
  'text to video': ['Text to Video', 'Text-to-Video', 'Video Generation', 'Sora', 'AnimateDiff', 'CogVideo', 'Open-Sora', 'HunYuanVideo'],
  'image generation': ['Image Generation', 'Text-to-Image', 'Stable Diffusion', 'FLUX.1', 'Midjourney Alternative', 'SDXL'],
  'image editing': ['Image Editing', 'Inpainting', 'ControlNet', 'InstructPix2Pix', 'Image-to-Image', 'DragGAN'],
  'speech': ['Speech Recognition', 'Automatic Speech Recognition', 'ASR', 'Audio AI', 'Whisper'],
  'tts': ['TTS', 'Text to Speech', 'Voice Synthesis', 'Bark', 'Coqui TTS', 'ChatTTS', 'Kokoro'],
  'stt': ['STT', 'Speech to Text', 'ASR', 'Whisper', 'Faster-Whisper', 'DeepSpeech'],
  'llm': ['LLM', 'Large Language Model', 'Llama', 'Mistral', 'Qwen', 'DeepSeek', 'Gemma'],
  'chat': ['Chatbot', 'ChatGPT Alternative', 'Open WebUI', 'ChatUI', 'Llama3 Chat'],
  'rag': ['RAG', 'Retrieval Augmented Generation', 'LlamaIndex', 'LangChain RAG', 'Knowledge Base'],
  'agent': ['AI Agent', 'Autonomous Agent', 'Agentic Workflow', 'AutoGPT', 'CrewAI'],
  'coding agent': ['Coding Agent', 'AI Software Engineer', 'Devin Alternative', 'Aider', 'Claude Engineer', 'OpenDevin'],
  'browser agent': ['Browser Agent', 'Web Automation Agent', 'WebArena', 'LaMDA Browser', 'AgentBrowser'],
  'research agent': ['Research Agent', 'Deep Research', 'Academic AI', 'GPT Researcher', 'Paper Search'],
  'trading agent': ['Trading Agent', 'Quantitative Trading', 'Crypto Trading Bot', 'Stock Analysis Agent', 'Freqtrade', 'FinRL'],
  'finance agent': ['Finance Agent', 'Financial AI', 'Stock Prediction', 'Portfolio Optimization', 'FinGPT'],
  'workflow agent': ['Workflow Agent', 'n8n AI', 'Automation Agent', 'Flowise', 'Langflow'],
  'email agent': ['Email Agent', 'Email Automation', 'AI Inbox', 'Mail Agent'],
  'calendar agent': ['Calendar Agent', 'Scheduling Agent', 'AI Assistant Calendar'],
  'mcp': ['MCP', 'Model Context Protocol', 'Anthropic MCP', 'MCP Server', 'MCP Client'],
  'developer tools': ['Developer Tools', 'DevTools', 'CLI AI', 'Code Generator', 'Linter AI'],
  'cli': ['CLI AI', 'Terminal AI', 'Shell AI', 'Mods', 'Aider CLI'],
  'security': ['AI Security', 'Vulnerability Scanner', 'SecOps AI', 'Cybersecurity AI', 'Prompt Injection Defense'],
  'database': ['AI Database', 'Vector Search', 'Pgvector', 'PostgreSQL AI', 'SQL AI'],
  'vector database': ['Vector Database', 'Pinecone Alternative', 'Qdrant', 'ChromaDB', 'Milvus', 'Weaviate'],
  'framework': ['AI Framework', 'LangChain', 'LlamaIndex', 'Haystack', 'DSPy', 'Smolagents'],
  'sdk': ['AI SDK', 'Vite AI', 'Vercel AI SDK', 'OpenAI SDK', 'Anthropic SDK']
};

/**
 * Generate CORS headers based on incoming request origin
 */
function getCorsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const isAllowed = ALLOWED_ORIGINS.includes(origin) || origin.endsWith('.vercel.app') || origin.includes('localhost');
  const allowedOrigin = isAllowed ? origin : ALLOWED_ORIGINS[0];

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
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
    return QUERY_EXPANSION_MAP[rawSpaced].join(' OR ');
  }
  return rawSpaced;
}

/**
 * Safely fetch GitHub REST API with full error & rate limit handling
 */
async function fetchGitHub(query, token) {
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
      return [];
    }

    const data = await res.json();
    return data.items || [];
  } catch (err) {
    console.error(`[GitHub API Error] ${err.message}`);
    return [];
  }
}

/**
 * Safely fetch Hugging Face API with full error & rate limit handling
 */
async function fetchHuggingFace(query, token) {
  try {
    const url = `https://huggingface.co/api/models?search=${encodeURIComponent(query)}&limit=100&full=true`;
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
      console.warn(`[Hugging Face API Warning] Status ${res.status} for query "${query}"`);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error(`[Hugging Face API Error] ${err.message}`);
    return [];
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

    // Endpoint Check
    if (url.pathname !== '/search' && url.pathname !== '/') {
      return new Response(JSON.stringify({ success: false, error: 'Not Found. Use GET /search?q=<query>' }), {
        status: 404,
        headers: corsHeaders
      });
    }

    const rawQuery = url.searchParams.get('q') || 'ai';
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

    // 3. Parallel live API requests
    const [ghRepos, hfModels] = await Promise.all([
      fetchGitHub(expandedSearchQuery, env.GITHUB_TOKEN),
      fetchHuggingFace(rawQuery.toLowerCase(), env.HUGGINGFACE_TOKEN)
    ]);

    // 4. Format items
    const formattedGitHub = ghRepos.map(formatGitHubItem);
    const formattedHF = hfModels.map(formatHuggingFaceItem);

    // 5. Merge & Deduplicate (Prefer GitHub repo if duplicate name/repo exists)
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

    // 6. Sort according to specification:
    // 1. GitHub Stars / Likes descending
    // 2. Recently updated
    // 3. Repository quality (description length + license)
    results.sort((a, b) => {
      if (b.stars !== a.stars) {
        return b.stars - a.stars;
      }

      const qualityA = (a.description && a.description.length > 20 ? 2 : 0) + (a.license !== 'MIT' ? 1 : 0);
      const qualityB = (b.description && b.description.length > 20 ? 2 : 0) + (b.license !== 'MIT' ? 1 : 0);
      if (qualityB !== qualityA) {
        return qualityB - qualityA;
      }

      const dateA = new Date(a.updatedAt).getTime() || 0;
      const dateB = new Date(b.updatedAt).getTime() || 0;
      return dateB - dateA;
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
      results
    }), {
      status: 200,
      headers: corsHeaders
    });
  }
};
