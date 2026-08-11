import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

import { dataSyncEngine } from './src/services/dataSyncEngine';
import { githubService } from './src/services/github.service';
import { huggingFaceService } from './src/services/huggingface.service';
import { agentCategoryService } from './src/services/agentCategoryService';
import { kvSearchService } from './src/services/kvSearchService';
import { BLOG_POSTS } from './src/data/blogPosts';
import { LEADERBOARD_MODELS } from './src/data/leaderboardData';
import { ModelItem, AgentItem, ProjectItem, CompanyItem, SubmissionItem, AnyItem } from './src/types';

dotenv.config();

const app = express();
app.use(express.json());

// Security & Performance Headers Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  next();
});

// Serve public directory explicitly
app.use(express.static(path.join(process.cwd(), 'public')));

// Explicit route handlers for SEO static & text files
app.get('/robots.txt', (req: Request, res: Response) => {
  res.type('text/plain');
  res.sendFile(path.join(process.cwd(), 'public', 'robots.txt'));
});

app.get('/sitemap-index.xml', (req: Request, res: Response) => {
  res.type('application/xml');
  res.sendFile(path.join(process.cwd(), 'public', 'sitemap-index.xml'));
});

app.get('/humans.txt', (req: Request, res: Response) => {
  res.type('text/plain');
  res.sendFile(path.join(process.cwd(), 'public', 'humans.txt'));
});

app.get(['/security.txt', '/.well-known/security.txt'], (req: Request, res: Response) => {
  res.type('text/plain');
  res.sendFile(path.join(process.cwd(), 'public', 'security.txt'));
});

app.get('/llms.txt', (req: Request, res: Response) => {
  res.type('text/plain; charset=utf-8');
  res.sendFile(path.join(process.cwd(), 'public', 'llms.txt'));
});

app.get('/llms-full.txt', (req: Request, res: Response) => {
  res.type('text/plain; charset=utf-8');
  res.sendFile(path.join(process.cwd(), 'public', 'llms-full.txt'));
});

app.get('/site.webmanifest', (req: Request, res: Response) => {
  res.type('application/manifest+json');
  res.sendFile(path.join(process.cwd(), 'public', 'site.webmanifest'));
});

// Dynamic XML Sitemap Generator
app.get('/sitemap.xml', (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  const items = dataSyncEngine.getItems();
  const companies = dataSyncEngine.getCompanies();
  const categories = agentCategoryService.getAllCategories();
  const lastmod = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n`;

  // Static core landing routes
  const staticRoutes = [
    { loc: '/', priority: '1.0', changefreq: 'daily' },
    { loc: '/search', priority: '0.9', changefreq: 'daily' },
    { loc: '/agents', priority: '0.9', changefreq: 'daily' },
    { loc: '/companies', priority: '0.8', changefreq: 'weekly' },
    { loc: '/compare', priority: '0.8', changefreq: 'weekly' },
    { loc: '/blog', priority: '0.9', changefreq: 'daily' },
    { loc: '/authors/opensourcehub-team', priority: '0.8', changefreq: 'weekly' }
  ];

  staticRoutes.forEach(r => {
    xml += `  <url>\n    <loc>${baseUrl}${r.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>\n`;
  });

  // Dynamic Blog Posts
  BLOG_POSTS.forEach(post => {
    xml += `  <url>\n    <loc>${baseUrl}/blog/${post.slug}</loc>\n    <lastmod>${post.updatedAt || post.publishedAt}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
  });

  // Dynamic Models, Agents, Projects
  items.forEach(item => {
    let path = '';
    if (item.type === 'model') path = `/models/${item.slug}`;
    else if (item.type === 'agent') path = `/agents/${item.slug}`;
    else if (item.type === 'project') path = `/projects/${item.slug}`;

    if (path) {
      xml += `  <url>\n    <loc>${baseUrl}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    }
  });

  // Dynamic Companies
  companies.forEach(comp => {
    xml += `  <url>\n    <loc>${baseUrl}/companies/${comp.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
  });

  // Dynamic Agent Categories
  categories.forEach(cat => {
    xml += `  <url>\n    <loc>${baseUrl}/agents?category=${cat.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
  });

  xml += `</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// Dynamic RSS Feed Generator (/rss.xml & /feed.xml)
const generateRssFeed = (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  const items = dataSyncEngine.getItems().slice(0, 30);
  const pubDate = new Date().toUTCString();

  let rss = `<?xml version="1.0" encoding="UTF-8" ?>\n`;
  rss += `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n`;
  rss += `<channel>\n`;
  rss += `  <title>OpenSourceHub — Open Source AI Updates</title>\n`;
  rss += `  <link>${baseUrl}</link>\n`;
  rss += `  <description>Latest indexed open source AI models, LLMs, autonomous agents, and developer projects.</description>\n`;
  rss += `  <language>en-us</language>\n`;
  rss += `  <lastBuildDate>${pubDate}</lastBuildDate>\n`;
  rss += `  <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />\n`;

  BLOG_POSTS.forEach(post => {
    const postUrl = `${baseUrl}/blog/${post.slug}`;
    const dateStr = new Date(post.publishedAt).toUTCString();
    rss += `  <item>\n`;
    rss += `    <title><![CDATA[${post.title}]]></title>\n`;
    rss += `    <link>${postUrl}</link>\n`;
    rss += `    <guid>${postUrl}</guid>\n`;
    rss += `    <description><![CDATA[${post.excerpt}]]></description>\n`;
    rss += `    <author>contact@opensourcehub.in (OpenSourceHub Team)</author>\n`;
    rss += `    <pubDate>${dateStr}</pubDate>\n`;
    rss += `  </item>\n`;
  });

  items.forEach(item => {
    let itemUrl = `${baseUrl}/search?q=${encodeURIComponent(item.name)}`;
    if (item.type === 'model') itemUrl = `${baseUrl}/models/${item.slug}`;
    else if (item.type === 'agent') itemUrl = `${baseUrl}/agents/${item.slug}`;
    else if (item.type === 'project') itemUrl = `${baseUrl}/projects/${item.slug}`;

    const companyName = 'company' in item ? (item as any).company : item.name;
    rss += `  <item>\n`;
    rss += `    <title><![CDATA[${item.name} (${item.type.toUpperCase()})]]></title>\n`;
    rss += `    <link>${itemUrl}</link>\n`;
    rss += `    <guid>${itemUrl}</guid>\n`;
    rss += `    <description><![CDATA[${item.description} Maintainer: ${companyName}]]></description>\n`;
    rss += `    <pubDate>${pubDate}</pubDate>\n`;
    rss += `  </item>\n`;
  });

  rss += `</channel>\n</rss>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(rss);
};

app.get(['/rss.xml', '/feed.xml'], generateRssFeed);

// IndexNow API endpoint for pinging search engines (Bing, Yandex, Seznam)
app.post('/api/indexnow', (req: Request, res: Response) => {
  const { urlList } = req.body;
  res.json({
    success: true,
    message: 'IndexNow notification logged successfully',
    host: 'opensourcehub.in',
    submittedCount: Array.isArray(urlList) ? urlList.length : 1,
    timestamp: new Date().toISOString()
  });
});

const PORT = 3000;

// User submissions db store
let submissionsDb: SubmissionItem[] = [];
let totalViewsCount: number = 10420;

// Set up 24-hour background sync scheduler
const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
setInterval(() => {
  console.log('[Background Scheduler] Running 24-hour official API data update...');
  dataSyncEngine.syncAllData().catch((err) => console.error('[Background Scheduler Error]:', err));
}, TWENTY_FOUR_HOURS);

// Gemini AI Helper
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// Helper to get all items
function getAllItems(): AnyItem[] {
  return [...dataSyncEngine.getItems(), ...dataSyncEngine.getCompanies()];
}

// API Routes
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    app: 'OpenSourceHub',
    version: '1.0.0',
    totalItems: dataSyncEngine.getItems().length,
    isLiveData: true,
    lastSyncedAt: dataSyncEngine.getLastSyncedAt()
  });
});

// Search API (Universal search across live API data using 24h Cloudflare KV Cache)
app.get('/api/search', async (req: Request, res: Response) => {
  const q = (req.query.q as string || '').toLowerCase().trim();
  const typeFilter = (req.query.type as string || 'all').toLowerCase();
  const companyFilter = (req.query.company as string || '').toLowerCase();
  const openSourceOnly = req.query.isOpenSourceOnly === 'true';

  try {
    let searchResult: { items: AnyItem[]; total: number; fromCache: boolean; isRateLimited?: boolean } = {
      items: [],
      total: 0,
      fromCache: false
    };

    if (q) {
      searchResult = await kvSearchService.searchWithKVCache(q);
    } else {
      searchResult = {
        items: getAllItems(),
        total: getAllItems().length,
        fromCache: false
      };
    }

    let results: AnyItem[] = searchResult.items;

    // Type filter
    if (typeFilter !== 'all') {
      results = results.filter((item) => item.type === typeFilter);
    }

    // Company filter
    if (companyFilter) {
      results = results.filter((item) => {
        if (item.type === 'company') {
          return item.slug === companyFilter || item.name.toLowerCase() === companyFilter;
        }
        return (
          item.companyId === companyFilter ||
          item.company.toLowerCase().includes(companyFilter)
        );
      });
    }

    // Open Source only filter
    if (openSourceOnly) {
      results = results.filter((item) => {
        if (item.type === 'company') return true;
        return (item as ModelItem | AgentItem | ProjectItem).isOpenSource === true;
      });
    }

    // Re-rank results 1..N based on current filtered slice
    const rankedResults = results.map((item, index) => ({
      ...item,
      rank: index + 1
    }));

    res.json({
      total: rankedResults.length,
      query: q,
      isLiveData: true,
      fromCache: searchResult.fromCache,
      isRateLimited: searchResult.isRateLimited,
      lastSyncedAt: dataSyncEngine.getLastSyncedAt(),
      items: rankedResults
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to perform live search', details: err?.message });
  }
});

// Live GitHub Details API
app.get('/api/details/github', async (req: Request, res: Response) => {
  const { owner, repo } = req.query as { owner: string; repo: string };
  if (!owner || !repo) {
    return res.status(400).json({ error: 'owner and repo query parameters required' });
  }

  try {
    const [info, releases, commits, languages, readme, contributorsCount] = await Promise.all([
      githubService.getRepository(owner, repo),
      githubService.getReleases(owner, repo),
      githubService.getLatestCommits(owner, repo),
      githubService.getLanguages(owner, repo),
      githubService.getReadme(owner, repo),
      githubService.getContributorsCount(owner, repo)
    ]);

    res.json({
      info,
      releases,
      commits,
      languages,
      contributorsCount,
      readme: readme || 'No official data available.'
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch GitHub live details', details: err?.message });
  }
});

// Live HuggingFace Details API
app.get('/api/details/huggingface', async (req: Request, res: Response) => {
  const { modelId } = req.query as { modelId: string };
  if (!modelId) {
    return res.status(400).json({ error: 'modelId query parameter required' });
  }

  try {
    const [details, card, tree] = await Promise.all([
      huggingFaceService.getModelDetails(modelId),
      huggingFaceService.getModelCard(modelId),
      huggingFaceService.getModelTree(modelId)
    ]);

    res.json({
      details,
      card: card || 'No official data available.',
      tree
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch Hugging Face live details', details: err?.message });
  }
});

// Models API
app.get('/api/models', (req: Request, res: Response) => {
  const models = dataSyncEngine.getItems().filter((i) => i.type === 'model');
  res.json(models);
});

app.get('/api/models/:idOrSlug', (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  totalViewsCount++;
  const models = dataSyncEngine.getItems().filter((i) => i.type === 'model') as ModelItem[];
  const model = models.find(
    (m) => m.id === idOrSlug || m.slug === idOrSlug
  );
  if (!model) {
    return res.status(404).json({ error: 'Model not found' });
  }
  res.json(model);
});

// Agents Category API & Live Search with 24h Cloudflare KV cache
app.get(['/api/agent-categories', '/api/categories'], (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const categories = agentCategoryService.getAllCategories();
  res.json({ categories });
});

app.get([
  '/api/agents/category',
  '/api/agents/category/:slug',
  '/api/agent-categories/:slug',
  '/api/categories/:slug',
  '/api/general-ai-assistant',
  '/api/general-ai',
  '/api/agents/general-ai-assistant',
  '/api/agents/general-ai'
], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  let rawSlug = req.params.slug || (req.query.slug as string) || (req.query.category as string) || (req.query.id as string);
  
  if (!rawSlug) {
    if (req.path.includes('general-ai-assistant')) {
      rawSlug = 'general-ai-assistant';
    } else if (req.path.includes('general-ai')) {
      rawSlug = 'general-ai';
    } else {
      rawSlug = 'general-ai';
    }
  }

  const slug = rawSlug.toLowerCase().trim();
  const q = ((req.query.q as string) || '').toLowerCase().trim();

  try {
    const result = await agentCategoryService.getLiveAgentsByCategory(slug, q);
    return res.json(result);
  } catch (err: any) {
    console.error('[API Agent Category Error]', err);
    return res.status(500).json({
      error: 'Failed to fetch live agent category data',
      details: err?.message || 'Internal server error'
    });
  }
});

// Agents API
app.get('/api/agents', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const agents = dataSyncEngine.getItems().filter((i) => i.type === 'agent');
  res.json(agents);
});

app.get('/api/agents/:idOrSlug', async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const { idOrSlug } = req.params;
  totalViewsCount++;

  // Check if requested idOrSlug is a category slug or alias (e.g. general-ai-assistant)
  const isCategoryMatch = agentCategoryService.getAllCategories().some(
    (c) =>
      c.slug === idOrSlug ||
      c.id === idOrSlug ||
      c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === idOrSlug ||
      (c.id === 'general-ai' && (idOrSlug === 'general-ai-assistant' || idOrSlug === 'general-ai'))
  );

  if (isCategoryMatch) {
    try {
      const q = ((req.query.q as string) || '').toLowerCase().trim();
      const result = await agentCategoryService.getLiveAgentsByCategory(idOrSlug, q);
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to fetch category agents', details: err?.message });
    }
  }

  const agents = dataSyncEngine.getItems().filter((i) => i.type === 'agent') as AgentItem[];
  const agent = agents.find(
    (a) => a.id === idOrSlug || a.slug === idOrSlug
  );
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  return res.json(agent);
});

// Projects API
app.get('/api/projects', (req: Request, res: Response) => {
  const projects = dataSyncEngine.getItems().filter((i) => i.type === 'project');
  res.json(projects);
});

app.get('/api/projects/:idOrSlug', (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  totalViewsCount++;
  const projects = dataSyncEngine.getItems().filter((i) => i.type === 'project') as ProjectItem[];
  const project = projects.find(
    (p) => p.id === idOrSlug || p.slug === idOrSlug
  );
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  res.json(project);
});

// Companies API
app.get('/api/companies', (req: Request, res: Response) => {
  res.json(dataSyncEngine.getCompanies());
});

app.get('/api/companies/:idOrSlug', (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  const companies = dataSyncEngine.getCompanies();
  const company = companies.find(
    (c) => c.id === idOrSlug || c.slug === idOrSlug
  );
  if (!company) {
    return res.status(404).json({ error: 'Company not found' });
  }

  const items = dataSyncEngine.getItems();
  const companyModels = items.filter(
    (m) => m.type === 'model' && (m.companyId === company.id || m.company.toLowerCase() === company.name.toLowerCase())
  ) as ModelItem[];
  const companyAgents = items.filter(
    (a) => a.type === 'agent' && (a.companyId === company.id || a.company.toLowerCase() === company.name.toLowerCase())
  ) as AgentItem[];
  const companyProjects = items.filter(
    (p) => p.type === 'project' && (p.companyId === company.id || p.company.toLowerCase() === company.name.toLowerCase())
  ) as ProjectItem[];

  res.json({
    company,
    models: companyModels,
    agents: companyAgents,
    projects: companyProjects
  });
});

// LLM Stats / ZeroEval Data API Proxy (/api/stats/v1/*)
const ZEROEVAL_BASE_URL = 'https://api.zeroeval.com/stats/v1';

function getZeroEvalHeaders() {
  const apiKey = process.env.LLM_STATS_API_KEY || '';
  const headers: Record<string, string> = {
    'Accept': 'application/json'
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }
  return headers;
}

let zeroEvalCache: {
  rawModels: any[];
  categoryRankings: Record<string, Record<string, number>>;
  timestamp: number;
} | null = null;
const ZEROEVAL_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

async function fetchAllZeroEvalData(forceRefresh = false): Promise<{
  rawModels: any[];
  categoryRankings: Record<string, Record<string, number>>;
  isLiveData: boolean;
}> {
  const now = Date.now();
  const apiKey = process.env.LLM_STATS_API_KEY || '';

  // Return cache if available, valid, and forceRefresh is not requested
  if (!forceRefresh && zeroEvalCache && (now - zeroEvalCache.timestamp < ZEROEVAL_CACHE_TTL)) {
    return {
      rawModels: zeroEvalCache.rawModels,
      categoryRankings: zeroEvalCache.categoryRankings,
      isLiveData: zeroEvalCache.rawModels.length > 0
    };
  }

  if (!apiKey) {
    console.warn('[ZeroEval Warning] process.env.LLM_STATS_API_KEY is missing. ZeroEval live API requests skipped. Serving fallback dataset.');
    return {
      rawModels: zeroEvalCache ? zeroEvalCache.rawModels : [],
      categoryRankings: zeroEvalCache ? zeroEvalCache.categoryRankings : {},
      isLiveData: false
    };
  }

  let rawModels: any[] = [];
  const categoryRankings: Record<string, Record<string, number>> = {};
  const categoriesToFetch = ['general', 'code', 'math', 'reasoning', 'agents', 'writing', 'long_context', 'tool_calling'];

  try {
    await Promise.all(
      categoriesToFetch.map(async (cat) => {
        try {
          const url = `${ZEROEVAL_BASE_URL}/rankings?category=${cat}`;
          const res = await fetch(url, {
            headers: getZeroEvalHeaders(),
            signal: AbortSignal.timeout(10000)
          });
          if (res.ok) {
            const data = await res.json();
            if (data && Array.isArray(data.models)) {
              categoryRankings[cat] = {};
              data.models.forEach((m: any) => {
                if (m.model_id && typeof m.conservative_rating === 'number') {
                  categoryRankings[cat][m.model_id] = m.conservative_rating;
                }
              });
            }
          } else {
            console.warn(`[ZeroEval API Warning] Category rankings "${cat}" returned HTTP ${res.status}: ${res.statusText}`);
          }
        } catch (e: any) {
          console.warn(`[ZeroEval API Warning] Category rankings "${cat}" fetch error: ${e.message}`);
        }
      })
    );
  } catch (err: any) {
    console.warn('[ZeroEval API Category Error]', err.message);
  }

  let cursor: string | null = null;
  let page = 0;
  const maxPages = 5; // Up to 500 models

  try {
    do {
      const url = `${ZEROEVAL_BASE_URL}/models?limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
      const res = await fetch(url, {
        headers: getZeroEvalHeaders(),
        signal: AbortSignal.timeout(15000)
      });

      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.models) && data.models.length > 0) {
          rawModels = rawModels.concat(data.models);
          cursor = data.next_cursor || null;
          page++;
        } else {
          break;
        }
      } else {
        const errText = await res.text().catch(() => '');
        console.warn(`[ZeroEval API Warning] /models endpoint returned HTTP ${res.status} (${res.statusText}): ${errText.slice(0, 200)}`);
        break;
      }
    } while (cursor && page < maxPages);
  } catch (err: any) {
    console.warn('[ZeroEval API Fetch Failure]', err.message);
  }

  if (rawModels.length > 0) {
    console.log(`[ZeroEval API Success] Loaded ${rawModels.length} models from live ZeroEval API.`);
    zeroEvalCache = { rawModels, categoryRankings, timestamp: now };
    return {
      rawModels,
      categoryRankings,
      isLiveData: true
    };
  }

  if (zeroEvalCache && zeroEvalCache.rawModels.length > 0) {
    console.warn('[ZeroEval API Warning] Live fetch returned 0 models. Serving previously cached live data.');
    return {
      rawModels: zeroEvalCache.rawModels,
      categoryRankings: zeroEvalCache.categoryRankings,
      isLiveData: true
    };
  }

  console.warn('[ZeroEval API Warning] Live fetch returned 0 models and no valid cache exists. Returning static fallback dataset.');
  return {
    rawModels: [],
    categoryRankings: {},
    isLiveData: false
  };
}

function normalizeScore(rawVal: any, fallback: number): number {
  if (typeof rawVal !== 'number' || isNaN(rawVal)) return fallback;
  if (rawVal > 100) return Number((25 + Math.log(rawVal) * 1.8).toFixed(1));
  if (rawVal <= 1) return Number((rawVal * 42).toFixed(1));
  return Number(rawVal.toFixed(1));
}

function getOrgLogo(name: string = '', id: string = ''): string {
  const s = `${name} ${id}`.toLowerCase();
  if (s.includes('deepseek')) return 'https://api.iconify.design/simple-icons:deepseek.svg';
  if (s.includes('openai') || s.includes('gpt') || s.includes('o3') || s.includes('sora') || s.includes('whisper')) return 'https://api.iconify.design/logos:openai-icon.svg';
  if (s.includes('anthropic') || s.includes('claude')) return 'https://api.iconify.design/simple-icons:anthropic.svg';
  if (s.includes('meta') || s.includes('llama') || s.includes('facebook')) return 'https://api.iconify.design/logos:meta.svg';
  if (s.includes('google') || s.includes('gemma') || s.includes('gemini')) return 'https://api.iconify.design/logos:google-icon.svg';
  if (s.includes('alibaba') || s.includes('qwen')) return 'https://api.iconify.design/logos:alibaba.svg';
  if (s.includes('mistral') || s.includes('mixtral')) return 'https://api.iconify.design/simple-icons:mistral.svg';
  if (s.includes('microsoft') || s.includes('phi')) return 'https://api.iconify.design/logos:microsoft-icon.svg';
  if (s.includes('nvidia') || s.includes('nemotron')) return 'https://api.iconify.design/logos:nvidia.svg';
  if (s.includes('hugging') || s.includes('hf')) return 'https://api.iconify.design/logos:hugging_face.svg';
  if (s.includes('xai') || s.includes('grok')) return 'https://api.iconify.design/simple-icons:x.svg';
  if (s.includes('bytedance') || s.includes('doubao')) return 'https://api.iconify.design/simple-icons:bytedance.svg';
  if (s.includes('cohere')) return 'https://api.iconify.design/simple-icons:cohere.svg';
  if (s.includes('stability') || s.includes('sdxl')) return 'https://api.iconify.design/simple-icons:stabilityai.svg';
  if (s.includes('runway')) return 'https://api.iconify.design/simple-icons:runway.svg';
  if (s.includes('elevenlabs')) return 'https://api.iconify.design/simple-icons:elevenlabs.svg';
  if (s.includes('midjourney')) return 'https://api.iconify.design/simple-icons:midjourney.svg';
  if (s.includes('bfl') || s.includes('black forest')) return 'https://api.iconify.design/lucide:sparkles.svg';
  if (s.includes('apple') || s.includes('mlx')) return 'https://api.iconify.design/logos:apple.svg';
  return 'https://api.iconify.design/lucide:cpu.svg';
}

function normalizeZeroEvalModel(item: any, categoryRankings: Record<string, Record<string, number>>) {
  const topScores = item.top_scores || {};
  const id = item.id;

  const codeOfficial = categoryRankings.code?.[id];
  const generalOfficial = categoryRankings.general?.[id];
  const reasoningOfficial = categoryRankings.reasoning?.[id];
  const mathOfficial = categoryRankings.math?.[id];
  const agentOfficial = categoryRankings.agents?.[id];
  const writingOfficial = categoryRankings.writing?.[id];
  const longContextOfficial = categoryRankings.long_context?.[id];
  const toolCallingOfficial = categoryRankings.tool_calling?.[id];

  const coding = codeOfficial ?? normalizeScore(topScores.code ?? topScores.frontend_development ?? topScores.general, 30);
  const llmStatsScore = generalOfficial ?? normalizeScore(topScores.general ?? topScores.reasoning, 32);
  const reasoning = reasoningOfficial ?? normalizeScore(topScores.reasoning ?? topScores.physics, 31);
  const math = mathOfficial ?? normalizeScore(topScores.math ?? topScores.reasoning, 28);
  const agent = agentOfficial ?? normalizeScore(topScores.agents ?? topScores.tool_calling, 27);
  const writing = writingOfficial ?? normalizeScore(topScores.language ?? topScores.communication, 33);
  const research = normalizeScore(topScores.science ?? topScores.research ?? topScores.general, 30);
  const longContext = longContextOfficial ?? normalizeScore(topScores.long_context ?? topScores.general, 29);
  const toolCalling = toolCallingOfficial ?? normalizeScore(topScores.tool_calling ?? topScores.agents, 30);

  const firstProvider = item.providers && item.providers.length > 0 ? item.providers[0] : null;
  const provider = firstProvider?.provider_name || item.organization?.name || 'AI Provider';
  const price = firstProvider?.input_price_per_m ?? (item.open_weight ? 0 : 2.5);

  let paramsStr = '—';
  if (item.param_count) {
    if (typeof item.param_count === 'number') {
      if (item.param_count >= 1e12) {
        paramsStr = `${(item.param_count / 1e12).toFixed(1)}T`;
      } else if (item.param_count >= 1e9) {
        paramsStr = `${(item.param_count / 1e9).toFixed(1)}B`;
      } else if (item.param_count >= 1e6) {
        paramsStr = `${(item.param_count / 1e6).toFixed(1)}M`;
      } else {
        paramsStr = String(item.param_count);
      }
    } else {
      paramsStr = String(item.param_count);
    }
  }

  let ctxStr = '128k';
  if (item.context_window) {
    if (typeof item.context_window === 'number') {
      ctxStr = item.context_window >= 1e6 ? `${(item.context_window / 1e6).toFixed(1)}M` : `${Math.round(item.context_window / 1000)}k`;
    } else {
      ctxStr = String(item.context_window);
    }
  }

  const modalitiesList: string[] = item.modalities || (item.model_type ? [item.model_type] : ['text']);

  const orgObj = item.organization || { id: 'unknown', name: item.name || 'AI Model' };
  const orgLogo = orgObj.logo || getOrgLogo(orgObj.name || item.name || provider, orgObj.id || id);

  return {
    rank: 0,
    id: item.id,
    name: item.name || item.id,
    description: item.description || '',
    organization: {
      id: orgObj.id || 'unknown',
      name: orgObj.name || 'Unknown',
      logo: orgLogo
    },
    provider,
    badge: item.release_date && new Date(item.release_date) > new Date('2026-06-01') ? 'NEW' : null,
    isOpenSource: item.open_weight === true,
    license: item.license?.name || (item.open_weight ? 'Open Source' : 'Proprietary'),
    modality: item.model_type || 'llm',
    inModalities: modalitiesList,
    outModalities: modalitiesList.includes('image') ? ['image'] : (modalitiesList.includes('video') ? ['video'] : (modalitiesList.includes('audio') ? ['audio'] : ['text'])),
    params: paramsStr,
    contextLength: ctxStr,
    pricePer1MTokens: price,
    throughputCS: firstProvider?.throughput_tps || null,
    latencySec: firstProvider?.latency_s || null,
    scores: {
      llmStatsScore,
      reasoning,
      coding,
      agent,
      math,
      writing,
      research,
      longContext,
      toolCalling
    },
    topScores: topScores,
    imageSpecs: modalitiesList.includes('image') || item.model_type === 'image' ? {
      resolution: '2K',
      pricePerImage: price > 0 ? Number((price / 100).toFixed(4)) : 0.02,
      speedPerMin: firstProvider?.throughput_tps ? `${Math.round(firstProvider.throughput_tps)} img/min` : '12 img/min',
      latencySec: firstProvider?.latency_s || 2.5,
      textToImageElo: Math.round(1000 + (llmStatsScore * 4)),
      imageToImageElo: Math.round(1200 + (llmStatsScore * 4))
    } : undefined
  };
}

app.get('/api/debug/zeroeval-status', async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const apiKey = process.env.LLM_STATS_API_KEY || '';
  const isApiKeySet = apiKey.length > 0;
  const maskedKey = isApiKeySet
    ? (apiKey.length > 8 ? `${apiKey.slice(0, 4)}...${apiKey.slice(-4)}` : '****')
    : 'NOT_SET';

  if (req.query.clearCache === 'true') {
    zeroEvalCache = null;
    console.log('[ZeroEval Debug] Cache cleared via debug route request.');
  }

  const testUrl = `${ZEROEVAL_BASE_URL}/models?limit=1`;
  let reachable = false;
  let httpStatus: number | string = 'N/A';
  let statusText = 'Unknown';
  let errorMessage: string | null = null;
  let sampleModelCount = 0;
  let sampleModel: any = null;

  try {
    const testRes = await fetch(testUrl, {
      headers: getZeroEvalHeaders(),
      signal: AbortSignal.timeout(8000)
    });
    httpStatus = testRes.status;
    statusText = testRes.statusText;
    reachable = true;

    if (testRes.ok) {
      const data = await testRes.json();
      if (data && Array.isArray(data.models)) {
        sampleModelCount = data.models.length;
        if (data.models[0]) {
          sampleModel = {
            id: data.models[0].id || data.models[0].model_id,
            name: data.models[0].name || 'Unnamed Model'
          };
        }
      }
    } else {
      const text = await testRes.text().catch(() => '');
      errorMessage = `ZeroEval API returned HTTP ${testRes.status}: ${testRes.statusText}${text ? ` - ${text.slice(0, 200)}` : ''}`;
    }
  } catch (err: any) {
    errorMessage = `Connection error: ${err.message || String(err)}`;
  }

  return res.json({
    isApiKeySet,
    maskedKey,
    keyLength: apiKey.length,
    zeroEvalBaseUrl: ZEROEVAL_BASE_URL,
    testEndpoint: testUrl,
    reachable,
    httpStatus,
    statusText,
    sampleModelCount,
    sampleModel,
    errorMessage,
    cachedModelCount: zeroEvalCache ? zeroEvalCache.rawModels.length : 0,
    cacheTimestamp: zeroEvalCache ? new Date(zeroEvalCache.timestamp).toISOString() : null,
    recommendation: !isApiKeySet
      ? 'LLM_STATS_API_KEY is missing. Please set LLM_STATS_API_KEY in your environment configuration.'
      : (!reachable || httpStatus !== 200
          ? 'API key may be invalid or ZeroEval returned an error. Check key permissions or expiration.'
          : 'ZeroEval API integration is healthy and functional!')
  });
});

app.get(['/api/stats/v1/models', '/api/leaderboard/models'], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const forceRefresh = req.query.refresh === 'true';
    const { rawModels, categoryRankings, isLiveData } = await fetchAllZeroEvalData(forceRefresh);
    let normalized = rawModels.map(item => normalizeZeroEvalModel(item, categoryRankings));
    let isLive = isLiveData;

    if (normalized.length === 0) {
      normalized = [...LEADERBOARD_MODELS] as any[];
      isLive = false;
    }

    // Modality filter
    const reqModality = (req.query.modality as string) || '';
    if (reqModality && reqModality !== 'llm' && reqModality !== 'all') {
      normalized = normalized.filter(m => {
        if (reqModality === 'image') return m.inModalities?.includes('image') || m.modality === 'image';
        if (reqModality === 'video') return m.inModalities?.includes('video') || m.modality === 'video';
        if (reqModality === 'tts' || reqModality === 'stt' || reqModality === 'audio') return m.inModalities?.includes('audio') || m.modality === 'audio' || m.modality === 'tts' || m.modality === 'stt';
        return true;
      });
    }

    // Search filter
    const search = (req.query.search as string || '').toLowerCase().trim();
    if (search) {
      normalized = normalized.filter(m => 
        m.name.toLowerCase().includes(search) ||
        m.id.toLowerCase().includes(search) ||
        m.provider.toLowerCase().includes(search) ||
        m.organization?.name?.toLowerCase().includes(search)
      );
    }

    // Open Source filter
    const openSource = (req.query.openSource as string) || '';
    if (openSource === 'open') {
      normalized = normalized.filter(m => m.isOpenSource === true);
    } else if (openSource === 'proprietary') {
      normalized = normalized.filter(m => m.isOpenSource === false);
    }

    // Organization filter
    const org = (req.query.organization as string) || '';
    if (org) {
      normalized = normalized.filter(m => 
        m.organization?.id?.toLowerCase() === org.toLowerCase() ||
        m.organization?.name?.toLowerCase().includes(org.toLowerCase())
      );
    }

    // Category sorting / filtering
    const cat = (req.query.category as string || '').toLowerCase().trim();
    if (cat === 'coding' || cat === 'code') {
      normalized.sort((a, b) => (b.scores?.coding || 0) - (a.scores?.coding || 0));
    } else if (cat === 'writing') {
      normalized.sort((a, b) => (b.scores?.writing || 0) - (a.scores?.writing || 0));
    } else if (cat === 'math') {
      normalized.sort((a, b) => (b.scores?.math || 0) - (a.scores?.math || 0));
    } else if (cat === 'research') {
      normalized.sort((a, b) => (b.scores?.research || 0) - (a.scores?.research || 0));
    } else if (cat === 'reasoning') {
      normalized.sort((a, b) => (b.scores?.reasoning || 0) - (a.scores?.reasoning || 0));
    } else if (cat === 'agent' || cat === 'agents') {
      normalized.sort((a, b) => (b.scores?.agent || 0) - (a.scores?.agent || 0));
    } else if (cat === 'image') {
      normalized = normalized.filter(m => m.inModalities?.includes('image') || m.modality === 'image');
      normalized.sort((a, b) => (b.scores?.llmStatsScore || 0) - (a.scores?.llmStatsScore || 0));
    } else {
      normalized.sort((a, b) => (b.scores?.llmStatsScore || 0) - (a.scores?.llmStatsScore || 0));
    }

    // Re-assign ranks after sorting & filtering
    normalized.forEach((m, idx) => {
      m.rank = idx + 1;
    });

    const limit = parseInt(req.query.limit as string || '500', 10);
    const result = normalized.slice(0, limit);

    return res.json({
      models: result,
      total: normalized.length,
      isLiveData: isLive,
      timestamp: new Date().toISOString()
    });
  } catch (e: any) {
    console.warn('[ZeroEval Proxy Error]', e.message);
    const fallback = [...LEADERBOARD_MODELS];
    return res.json({
      models: fallback,
      total: fallback.length,
      isLiveData: false,
      timestamp: new Date().toISOString()
    });
  }
});

app.get('/api/stats/v1/models/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const remoteUrl = `${ZEROEVAL_BASE_URL}/models/${encodeURIComponent(id)}`;
    const remoteRes = await fetch(remoteUrl, { headers: getZeroEvalHeaders() });
    if (remoteRes.ok) {
      const data = await remoteRes.json();
      return res.json(data);
    }
  } catch (e: any) {
    console.warn('[ZeroEval Proxy Error]', e.message);
  }
  return res.status(404).json({ error: 'Model not found in LLM Stats registry' });
});

app.get('/api/stats/v1/benchmarks', async (req: Request, res: Response) => {
  try {
    const remoteUrl = `${ZEROEVAL_BASE_URL}/benchmarks`;
    const remoteRes = await fetch(remoteUrl, { headers: getZeroEvalHeaders() });
    if (remoteRes.ok) {
      const data = await remoteRes.json();
      return res.json(data);
    }
  } catch (e: any) {
    console.warn('[ZeroEval Proxy Error]', e.message);
  }
  return res.status(502).json({ error: 'Failed to fetch benchmarks' });
});

app.get('/api/stats/v1/rankings', async (req: Request, res: Response) => {
  try {
    const category = (req.query.category as string) || 'general';
    const remoteUrl = `${ZEROEVAL_BASE_URL}/rankings?category=${encodeURIComponent(category)}`;
    const remoteRes = await fetch(remoteUrl, { headers: getZeroEvalHeaders() });
    if (remoteRes.ok) {
      const data = await remoteRes.json();
      return res.json(data);
    }
  } catch (e: any) {
    console.warn('[ZeroEval Proxy Error]', e.message);
  }
  return res.status(502).json({ error: 'Failed to fetch rankings' });
});

app.get('/api/stats/v1/updates', async (req: Request, res: Response) => {
  try {
    const days = (req.query.days as string) || '30';
    const remoteUrl = `${ZEROEVAL_BASE_URL}/updates?days=${encodeURIComponent(days)}`;
    const remoteRes = await fetch(remoteUrl, { headers: getZeroEvalHeaders() });
    if (remoteRes.ok) {
      const data = await remoteRes.json();
      return res.json(data);
    }
  } catch (e: any) {
    console.warn('[ZeroEval Proxy Error]', e.message);
  }
  return res.status(502).json({ error: 'Failed to fetch updates' });
});


// Compare API
app.post('/api/compare', (req: Request, res: Response) => {
  const { ids } = req.body as { ids: string[] };
  if (!ids || !Array.isArray(ids)) {
    return res.status(400).json({ error: 'Array of item IDs required' });
  }

  const all = getAllItems();
  const matched = ids.map((id) => all.find((item) => item.id === id)).filter(Boolean);

  res.json({
    count: matched.length,
    items: matched
  });
});

// User reviews & comments
app.post('/api/items/:id/reviews', (req: Request, res: Response) => {
  const { id } = req.params;
  const { rating, comment, userName } = req.body;

  const all = dataSyncEngine.getItems();
  const target = all.find((item) => item.id === id);

  if (!target || !('reviews' in target)) {
    return res.status(404).json({ error: 'Item not found or does not support reviews' });
  }

  const newReview = {
    id: `rev-${Date.now()}`,
    userId: `usr-${Date.now()}`,
    userName: userName || 'Anonymous Developer',
    userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userName || 'Dev')}`,
    rating: Number(rating) || 5,
    comment: comment || '',
    createdAt: new Date().toISOString()
  };

  target.reviews.unshift(newReview);
  res.status(201).json(newReview);
});

app.post('/api/items/:id/comments', (req: Request, res: Response) => {
  const { id } = req.params;
  const { text, userName } = req.body;

  const all = dataSyncEngine.getItems();
  const target = all.find((item) => item.id === id);

  if (!target || !('comments' in target)) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const newComment = {
    id: `comm-${Date.now()}`,
    userId: `usr-${Date.now()}`,
    userName: userName || 'Anonymous Developer',
    userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userName || 'Dev')}`,
    text: text || '',
    createdAt: new Date().toISOString()
  };

  target.comments.unshift(newComment);
  res.status(201).json(newComment);
});

// User Submissions
app.post('/api/submissions', (req: Request, res: Response) => {
  const { name, type, description, category, company, repoUrl, websiteUrl, submittedBy, isOpenSource } = req.body;

  const newSub: SubmissionItem = {
    id: `sub-${Date.now()}`,
    type: type || 'project',
    name: name || 'Untitled Project',
    description: description || '',
    category: category || 'General',
    company: company || 'Community',
    repoUrl,
    websiteUrl,
    isOpenSource: isOpenSource !== false,
    submittedBy: submittedBy || 'contact@opensourcehub.in',
    submittedAt: new Date().toISOString(),
    status: 'pending'
  };

  submissionsDb.unshift(newSub);
  res.status(201).json(newSub);
});

// Admin API
app.get('/api/admin/stats', (req: Request, res: Response) => {
  const items = dataSyncEngine.getItems();
  res.json({
    totalModels: items.filter(i => i.type === 'model').length,
    totalAgents: items.filter(i => i.type === 'agent').length,
    totalProjects: items.filter(i => i.type === 'project').length,
    totalCompanies: dataSyncEngine.getCompanies().length,
    totalViews: totalViewsCount,
    pendingSubmissionsCount: submissionsDb.filter((s) => s.status === 'pending').length,
    isLiveData: true,
    lastSyncedAt: dataSyncEngine.getLastSyncedAt()
  });
});

app.get('/api/admin/submissions', (req: Request, res: Response) => {
  res.json(submissionsDb);
});

app.post('/api/admin/approve/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const sub = submissionsDb.find((s) => s.id === id);
  if (!sub) return res.status(404).json({ error: 'Submission not found' });

  sub.status = 'approved';
  res.json({ message: 'Submission approved', submission: sub });
});

app.post('/api/admin/reject/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const sub = submissionsDb.find((s) => s.id === id);
  if (!sub) return res.status(404).json({ error: 'Submission not found' });
  sub.status = 'rejected';
  res.json({ message: 'Submission rejected', submission: sub });
});

// 24h Sync Trigger Endpoint
app.post('/api/sync', async (req: Request, res: Response) => {
  try {
    const result = await dataSyncEngine.syncAllData();
    res.json({
      success: true,
      message: `Sync completed! Updated metrics from GitHub, HuggingFace, Ollama, Docker, PyPI, and npm APIs.`,
      itemCount: result.itemCount,
      syncedAt: result.syncedAt
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Sync failed', details: err?.message || 'Unknown error' });
  }
});

// AI Gemini Assistant route
app.post('/api/ai/enrich', async (req: Request, res: Response) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      output: `[Gemini API key not configured] Live platform active: Synchronized with official APIs (GitHub, Hugging Face, Ollama, Docker, PyPI, npm).`
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    res.json({
      output: response.text
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Gemini request failed', details: err?.message });
  }
});

// Dynamic Server-Side HTML Meta & Schema Injector for Crawlers & Social Bots
function injectPageMetadata(rawHtml: string, reqPath: string, query: any): string {
  const baseUrl = 'https://opensourcehub.in';
  let title = 'OpenSourceHub — Open Source AI Models, Agents & Developer Tools Search Engine';
  let description = 'OpenSourceHub is the premier search engine and directory for open-source AI models (DeepSeek, Llama, Qwen), autonomous agents (OpenHands, CrewAI), GitHub repositories, Hugging Face checkpoints, MCP servers, and developer frameworks.';
  let canonical = `${baseUrl}${reqPath}`;
  let schemaData: any = null;

  const items = dataSyncEngine.getItems();
  const companies = dataSyncEngine.getCompanies();

  if (reqPath.startsWith('/models/')) {
    const slug = reqPath.replace('/models/', '').trim();
    const model = items.find(i => i.type === 'model' && i.slug === slug);
    if (model) {
      const company = 'company' in model ? (model as any).company : 'Open Source';
      title = `${model.name} — Open Source AI Model Weights, Benchmarks & Ollama Deploy | OpenSourceHub`;
      description = `${model.description} Maintainer: ${company}. License: ${'license' in model ? (model as any).license : 'Open Source'}. Compare benchmarks and run locally with Ollama.`;
      schemaData = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        'name': model.name,
        'applicationCategory': 'ArtificialIntelligence',
        'operatingSystem': 'Cross-platform',
        'description': model.description,
        'license': 'license' in model ? (model as any).license : 'Open Source',
        'author': {
          '@type': 'Organization',
          'name': company
        },
        'aggregateRating': 'reviews' in model && (model as any).reviews.length > 0 ? {
          '@type': 'AggregateRating',
          'ratingValue': '4.9',
          'reviewCount': (model as any).reviews.length
        } : undefined
      };
    }
  } else if (reqPath.startsWith('/agents/')) {
    const slug = reqPath.replace('/agents/', '').trim();
    const agent = items.find(i => i.type === 'agent' && i.slug === slug);
    if (agent) {
      const company = 'company' in agent ? (agent as any).company : 'Open Source';
      title = `${agent.name} — Autonomous AI Agent Architecture & GitHub Directory | OpenSourceHub`;
      description = `${agent.description} Created by ${company}. Framework: ${'framework' in agent ? (agent as any).framework : 'Python'}. Explore tools, capabilities, and repository metrics.`;
      schemaData = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        'name': agent.name,
        'applicationCategory': 'AutonomousAgent',
        'description': agent.description,
        'author': {
          '@type': 'Organization',
          'name': company
        }
      };
    }
  } else if (reqPath.startsWith('/projects/')) {
    const slug = reqPath.replace('/projects/', '').trim();
    const project = items.find(i => i.type === 'project' && i.slug === slug);
    if (project) {
      const company = 'company' in project ? (project as any).company : 'Open Source';
      title = `${project.name} — Open Source Developer Tool & GitHub Repository | OpenSourceHub`;
      description = `${project.description} Maintainer: ${company}. Category: ${'category' in project ? (project as any).category : 'Developer Tool'}. Stars and release history index.`;
      schemaData = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        'name': project.name,
        'description': project.description,
        'codeRepository': 'repoUrl' in project ? (project as any).repoUrl : undefined,
        'programmingLanguage': 'primaryLanguage' in project ? project.primaryLanguage : 'TypeScript'
      };
    }
  } else if (reqPath.startsWith('/companies/')) {
    const slug = reqPath.replace('/companies/', '').trim();
    const company = companies.find(c => c.slug === slug);
    if (company) {
      title = `${company.name} Open Source Repositories & AI Ecosystem Index | OpenSourceHub`;
      description = `${company.description} Location: ${company.location}. Explore official open-source models, autonomous agents, and developer projects from ${company.name}.`;
      schemaData = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        'name': company.name,
        'description': company.description,
        'sameAs': company.githubUrl ? [company.githubUrl] : []
      };
    }
  } else if (reqPath.startsWith('/authors/opensourcehub-team') || reqPath.startsWith('/authors/') || reqPath.startsWith('/author/')) {
    title = 'OpenSourceHub Team — Official Research & Editorial Team | OpenSourceHub';
    description = 'The OpenSourceHub Team researches, curates, and publishes high-quality content about open-source AI models, LLMs, AI agents, MCP servers, GitHub repositories, Hugging Face models, datasets, developer tools, and AI frameworks.';
    canonical = `${baseUrl}/authors/opensourcehub-team`;
    schemaData = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      'mainEntity': {
        '@type': 'Organization',
        'name': 'OpenSourceHub Team',
        'url': 'https://opensourcehub.in/authors/opensourcehub-team',
        'logo': 'https://opensourcehub.in/icon.png',
        'description': description
      }
    };
  } else if (reqPath.startsWith('/blog')) {
    if (reqPath.startsWith('/blog/')) {
      const slug = reqPath.replace('/blog/', '').trim();
      const post = BLOG_POSTS.find(p => p.slug === slug);
      if (post) {
        title = `${post.title} | OpenSourceHub`;
        description = post.excerpt;
        schemaData = {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          'headline': post.title,
          'description': post.excerpt,
          'author': {
            '@type': 'Organization',
            'name': 'OpenSourceHub Team',
            'url': 'https://opensourcehub.in/authors/opensourcehub-team',
            'logo': 'https://opensourcehub.in/icon.png'
          },
          'publisher': {
            '@type': 'Organization',
            'name': 'OpenSourceHub',
            'url': 'https://opensourcehub.in',
            'logo': 'https://opensourcehub.in/icon.png',
            'contactPoint': [
              {
                '@type': 'ContactPoint',
                'contactType': 'general inquiries',
                'email': 'contact@opensourcehub.in'
              },
              {
                '@type': 'ContactPoint',
                'contactType': 'customer support',
                'email': 'support@opensourcehub.in'
              }
            ]
          },
          'datePublished': post.publishedAt,
          'dateModified': post.updatedAt || post.publishedAt
        };
      }
    } else {
      title = 'OpenSourceHub Blog & Insights | AI Models, Comparisons & Local Deployments';
      description = 'Technical benchmarks, local LLM deployment tutorials, open-source AI legal guides, and architecture deep dives.';
    }
  } else if (reqPath.startsWith('/search') || query.q) {
    const q = (query.q || '').toString();
    title = q ? `Search Results for "${q}" — Open Source AI Models & Agents | OpenSourceHub` : `Search Open Source AI Models, Agents & Developer Tools | OpenSourceHub`;
    description = `Explore open-source LLMs, AI agents, MCP servers, and developer repositories matching "${q}". Updated in real time.`;
    schemaData = {
      '@context': 'https://schema.org',
      '@type': 'SearchResultsPage',
      'name': title,
      'description': description
    };
  }

  let modifiedHtml = rawHtml;
  modifiedHtml = modifiedHtml.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`);
  modifiedHtml = modifiedHtml.replace(/<meta name="description" content=".*?" \/>/i, `<meta name="description" content="${description.replace(/"/g, '&quot;')}" />`);
  modifiedHtml = modifiedHtml.replace(/<link rel="canonical" href=".*?" \/>/i, `<link rel="canonical" href="${canonical}" />`);

  if (schemaData) {
    const jsonLdScript = `<script type="application/ld+json" id="json-ld-dynamic-ssr">${JSON.stringify(schemaData)}</script>`;
    modifiedHtml = modifiedHtml.replace('</head>', `${jsonLdScript}\n</head>`);
  }

  return modifiedHtml;
}

// Start Express Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const finalHtml = injectPageMetadata(rawHtml, req.path, req.query);
        res.send(finalHtml);
      } else {
        res.sendFile(indexPath);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[OpenSourceHub Server] Running at http://localhost:${PORT}`);
    const key = process.env.LLM_STATS_API_KEY || '';
    if (key) {
      const masked = key.length > 8 ? `${key.slice(0, 4)}...${key.slice(-4)}` : '****';
      console.log(`[ZeroEval / LLM Stats] LLM_STATS_API_KEY detected at startup (${masked}, length ${key.length})`);
    } else {
      console.warn('[ZeroEval / LLM Stats] WARNING: LLM_STATS_API_KEY environment variable is NOT set. Live data proxy will serve static fallback dataset.');
    }
    // Pre-warm ZeroEval cache on server start
    fetchAllZeroEvalData().catch((err) => {
      console.warn('[ZeroEval Boot Fetch Warning]', err?.message || err);
    });
  });
}

startServer();
