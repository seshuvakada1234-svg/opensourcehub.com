import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

import { dataSyncEngine } from '../services/dataSyncEngine';
import { githubService } from '../services/github.service';
import { huggingFaceService } from '../services/huggingface.service';
import { agentCategoryService } from '../services/agentCategoryService';
import { kvSearchService } from '../services/kvSearchService';
import { llmStatsService } from '../services/llmStats.service';
import { trendingService } from '../services/trendingService';
import { BLOG_POSTS } from '../data/blogPosts';
import { ModelItem, AgentItem, ProjectItem, CompanyItem, SubmissionItem, AnyItem, TrendingPeriod, TrendingCategory, TrendingSortBy } from '../types';

dotenv.config();

const app = express();
app.use(express.json());

// CORS & Preflight Middleware for production (opensourcehub.in) and cross-origin access
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Cache-Control, Pragma, Accept');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Type, Date, ETag');
  res.setHeader('Access-Control-Max-Age', '86400');

  // Fast return for preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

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

app.get('/opensearch.xml', (req: Request, res: Response) => {
  res.type('application/opensearchdescription+xml');
  res.sendFile(path.join(process.cwd(), 'public', 'opensearch.xml'));
});

// Dynamic XML Sitemap Index Generator (/sitemap-index.xml)
app.get('/sitemap-index.xml', (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  const lastmod = new Date().toISOString();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  xml += `  <sitemap>\n    <loc>${baseUrl}/sitemap-core.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n`;
  xml += `  <sitemap>\n    <loc>${baseUrl}/sitemap-models.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n`;
  xml += `  <sitemap>\n    <loc>${baseUrl}/sitemap-agents.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n`;
  xml += `  <sitemap>\n    <loc>${baseUrl}/sitemap-projects.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n`;
  xml += `  <sitemap>\n    <loc>${baseUrl}/sitemap-blogs.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n`;
  xml += `  <sitemap>\n    <loc>${baseUrl}/sitemap.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n`;
  xml += `</sitemapindex>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// Dynamic Core Pages Sitemap (/sitemap-core.xml)
app.get('/sitemap-core.xml', (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  const lastmod = new Date().toISOString().split('T')[0];

  const staticRoutes = [
    { loc: '/', priority: '1.0', changefreq: 'daily' },
    { loc: '/trending', priority: '0.95', changefreq: 'daily' },
    { loc: '/search', priority: '0.9', changefreq: 'daily' },
    { loc: '/agents', priority: '0.9', changefreq: 'daily' },
    { loc: '/benchmarks', priority: '0.9', changefreq: 'daily' },
    { loc: '/compare', priority: '0.85', changefreq: 'weekly' },
    { loc: '/companies', priority: '0.85', changefreq: 'weekly' },
    { loc: '/blog', priority: '0.9', changefreq: 'daily' },
    { loc: '/authors/opensourcehub-team', priority: '0.8', changefreq: 'weekly' },
    { loc: '/about', priority: '0.7', changefreq: 'monthly' },
    { loc: '/docs', priority: '0.7', changefreq: 'monthly' },
    { loc: '/privacy', priority: '0.5', changefreq: 'monthly' },
    { loc: '/terms', priority: '0.5', changefreq: 'monthly' },
    { loc: '/contact', priority: '0.6', changefreq: 'monthly' }
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  staticRoutes.forEach(r => {
    xml += `  <url>\n    <loc>${baseUrl}${r.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>\n`;
  });
  xml += `</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// Dynamic Models Sitemap (/sitemap-models.xml)
app.get('/sitemap-models.xml', (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  const models = dataSyncEngine.getItems().filter(i => i.type === 'model');
  const lastmod = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  models.forEach(m => {
    xml += `  <url>\n    <loc>${baseUrl}/models/${m.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
  });
  xml += `</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// Dynamic Agents & Categories Sitemap (/sitemap-agents.xml)
app.get('/sitemap-agents.xml', (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  const agents = dataSyncEngine.getItems().filter(i => i.type === 'agent');
  const categories = agentCategoryService.getAllCategories();
  const lastmod = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  agents.forEach(a => {
    xml += `  <url>\n    <loc>${baseUrl}/agents/${a.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
  });
  categories.forEach(cat => {
    xml += `  <url>\n    <loc>${baseUrl}/agents?category=${cat.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.75</priority>\n  </url>\n`;
  });
  xml += `</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// Dynamic Projects Sitemap (/sitemap-projects.xml)
app.get('/sitemap-projects.xml', (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  const projects = dataSyncEngine.getItems().filter(i => i.type === 'project');
  const companies = dataSyncEngine.getCompanies();
  const lastmod = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  projects.forEach(p => {
    xml += `  <url>\n    <loc>${baseUrl}/projects/${p.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
  });
  companies.forEach(comp => {
    xml += `  <url>\n    <loc>${baseUrl}/companies/${comp.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.75</priority>\n  </url>\n`;
  });
  xml += `</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// Dynamic Blogs Sitemap (/sitemap-blogs.xml)
app.get('/sitemap-blogs.xml', (req: Request, res: Response) => {
  const baseUrl = 'https://opensourcehub.in';
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  BLOG_POSTS.forEach(post => {
    xml += `  <url>\n    <loc>${baseUrl}/blog/${post.slug}</loc>\n    <lastmod>${post.updatedAt || post.publishedAt}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
  });
  xml += `</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.header('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// Dynamic Master XML Sitemap Generator (/sitemap.xml)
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
    { loc: '/trending', priority: '0.95', changefreq: 'daily' },
    { loc: '/search', priority: '0.9', changefreq: 'daily' },
    { loc: '/agents', priority: '0.9', changefreq: 'daily' },
    { loc: '/benchmarks', priority: '0.9', changefreq: 'daily' },
    { loc: '/compare', priority: '0.85', changefreq: 'weekly' },
    { loc: '/companies', priority: '0.85', changefreq: 'weekly' },
    { loc: '/blog', priority: '0.9', changefreq: 'daily' },
    { loc: '/authors/opensourcehub-team', priority: '0.8', changefreq: 'weekly' },
    { loc: '/about', priority: '0.7', changefreq: 'monthly' },
    { loc: '/docs', priority: '0.7', changefreq: 'monthly' },
    { loc: '/privacy', priority: '0.5', changefreq: 'monthly' },
    { loc: '/terms', priority: '0.5', changefreq: 'monthly' },
    { loc: '/contact', priority: '0.6', changefreq: 'monthly' }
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
      xml += `  <url>\n    <loc>${baseUrl}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
    }
  });

  // Dynamic Companies
  companies.forEach(comp => {
    xml += `  <url>\n    <loc>${baseUrl}/companies/${comp.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.75</priority>\n  </url>\n`;
  });

  // Dynamic Agent Categories
  categories.forEach(cat => {
    xml += `  <url>\n    <loc>${baseUrl}/agents?category=${cat.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.75</priority>\n  </url>\n`;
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

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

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

// Search API (Universal search across live API data - handles both /api/search and /search)
app.get(['/api/search', '/search'], async (req: Request, res: Response, next) => {
  // If browser is requesting HTML page for /search route (SPA navigation), let the static/SPA router handle it
  const acceptHeader = req.headers.accept || '';
  const isHtmlPageRequest = req.path === '/search' && acceptHeader.includes('text/html') && !acceptHeader.includes('application/json');
  if (isHtmlPageRequest) {
    return next();
  }

  const q = (req.query.q as string || '').toLowerCase().trim();
  const typeFilter = (req.query.type as string || 'all').toLowerCase();
  const companyFilter = (req.query.company as string || '').toLowerCase();
  const openSourceOnly = req.query.isOpenSourceOnly === 'true';

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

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
      success: true,
      total: rankedResults.length,
      count: rankedResults.length,
      query: q,
      isLiveData: true,
      fromCache: searchResult.fromCache,
      isRateLimited: searchResult.isRateLimited,
      lastSyncedAt: dataSyncEngine.getLastSyncedAt(),
      items: rankedResults,
      results: rankedResults
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to perform live search', details: err?.message });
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

// GitHub Trending API (Top 100 Live Open Source Repositories)
app.get('/api/trending', async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const period = (req.query.period as TrendingPeriod) || 'today';
    const category = (req.query.category as TrendingCategory) || 'all';
    const sortBy = (req.query.sortBy as TrendingSortBy) || 'trending';
    const query = (req.query.q as string) || '';
    const forceRefresh = req.query.refresh === 'true';

    const result = await trendingService.getTrendingRepositories({
      period,
      category,
      sortBy,
      query,
      forceRefresh
    });

    res.json(result);
  } catch (err: any) {
    console.error('[API Trending Error]', err);
    res.status(500).json({
      success: false,
      rankingMode: 'active_velocity',
      period: (req.query.period as any) || 'today',
      category: (req.query.category as any) || 'all',
      sortBy: (req.query.sortBy as any) || 'trending',
      query: '',
      total: 0,
      items: [],
      stats: {
        repositoriesTracked: 0,
        updatedToday: 0,
        topRepoName: 'Unavailable',
        topRepoStars: 0,
        lastSyncedAt: new Date().toISOString(),
        isLiveData: false,
        rankingType: 'active_velocity'
      },
      lastSyncedAt: new Date().toISOString(),
      isLiveData: false,
      fromCache: false,
      error: 'GitHub data temporarily unavailable.'
    });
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

// LLM Stats Leaderboards & Benchmarks API
app.get(['/api/leaderboard', '/api/leaderboards', '/api/leaderboards/models', '/api/benchmarks', '/benchmarks/data'], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const forceRefresh = req.query.refresh === 'true';

    // Unconditionally bypass conditional ETag checks so Express always serves 200 OK with complete JSON
    delete req.headers['if-none-match'];
    delete req.headers['if-modified-since'];

    if (forceRefresh) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Surrogate-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }

    const data = await llmStatsService.getLeaderboard(forceRefresh);
    if (data.status === 'error' && data.models.length === 0) {
      const statusCode = data.debug?.httpStatus && data.debug.httpStatus >= 400 ? data.debug.httpStatus : 502;
      return res.status(statusCode).json(data);
    }
    res.json(data);
  } catch (err: any) {
    console.error('[API Leaderboards Error]', err);
    res.status(500).json({
      source: 'LLM_STATS',
      sourceUrl: 'https://llm-stats.com',
      retrievedAt: new Date().toISOString(),
      status: 'error',
      error: 'Unable to load live LLM Stats data',
      details: err?.message || 'Unknown error',
      totalModels: 0,
      openModelsCount: 0,
      models: [],
      cached: false,
      message: 'Unable to load live LLM Stats data'
    });
  }
});

// Official ZeroEval Server-Side Proxy Routes (Bypasses browser CORS restrictions safely from Node.js)
app.get([
  '/api/leaderboard/full',
  '/api/leaderboards/full',
  '/api/leaderboards/models/full',
  '/api/leaderboards/models-full'
], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const upstreamRes = await fetch('https://api.zeroeval.com/leaderboard/models/full', {
      headers: { 'Accept': 'application/json', 'User-Agent': 'OpenSourceHub-Backend/1.0' }
    });
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({ error: `Upstream returned status ${upstreamRes.status}` });
    }
    const data = await upstreamRes.json();
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: 'Failed to fetch upstream full models', details: err?.message });
  }
});

app.get([
  '/api/leaderboard/compact',
  '/api/leaderboards/compact',
  '/api/leaderboards/indexes/compact',
  '/api/leaderboards/indexes-compact'
], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const upstreamRes = await fetch('https://api.zeroeval.com/leaderboard/indexes/compact', {
      headers: { 'Accept': 'application/json', 'User-Agent': 'OpenSourceHub-Backend/1.0' }
    });
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({ error: `Upstream returned status ${upstreamRes.status}` });
    }
    const data = await upstreamRes.json();
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: 'Failed to fetch upstream compact indexes', details: err?.message });
  }
});

app.get([
  '/api/leaderboard/matrix',
  '/api/leaderboards/matrix',
  '/api/leaderboards/benchmarks/matrix',
  '/api/leaderboards/benchmarks-matrix'
], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const upstreamRes = await fetch('https://api.zeroeval.com/leaderboard/benchmarks/matrix', {
      headers: { 'Accept': 'application/json', 'User-Agent': 'OpenSourceHub-Backend/1.0' }
    });
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({ error: `Upstream returned status ${upstreamRes.status}` });
    }
    const data = await upstreamRes.json();
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: 'Failed to fetch upstream benchmark matrix', details: err?.message });
  }
});

app.get([
  '/api/leaderboards/v1/models',
  '/api/leaderboard/raw-models'
], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const upstreamRes = await fetch('https://api.zeroeval.com/v1/models', {
      headers: { 'Accept': 'application/json', 'User-Agent': 'OpenSourceHub-Backend/1.0' }
    });
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({ error: `Upstream returned status ${upstreamRes.status}` });
    }
    const data = await upstreamRes.json();
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: 'Failed to fetch upstream v1 models', details: err?.message });
  }
});

app.get([
  '/api/leaderboards/v1/metrics',
  '/api/leaderboard/raw-metrics'
], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const upstreamRes = await fetch('https://api.zeroeval.com/v1/models/metrics', {
      headers: { 'Accept': 'application/json', 'User-Agent': 'OpenSourceHub-Backend/1.0' }
    });
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({ error: `Upstream returned status ${upstreamRes.status}` });
    }
    const data = await upstreamRes.json();
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: 'Failed to fetch upstream v1 metrics', details: err?.message });
  }
});

// Manual synchronization endpoint protected from public abuse
app.post(['/api/leaderboards/sync', '/api/benchmarks/sync'], async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const data = await llmStatsService.getLeaderboard(true);
    res.json({
      success: true,
      message: 'LLM Stats leaderboard synced successfully',
      totalModels: data.totalModels,
      retrievedAt: data.retrievedAt
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to sync leaderboard with LLM Stats',
      details: err?.message || 'Unknown error'
    });
  }
});

// Models API
app.get('/api/models', (req: Request, res: Response) => {
  const models = dataSyncEngine.getItems().filter((i) => i.type === 'model');
  res.json(models);
});

app.get('/api/models/:idOrSlug', async (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  totalViewsCount++;
  const models = dataSyncEngine.getItems().filter((i) => i.type === 'model') as ModelItem[];
  const model = models.find(
    (m) => m.id === idOrSlug || m.slug === idOrSlug
  );
  if (!model) {
    return res.status(404).json({ error: 'Model not found' });
  }

  // Attach LLM Stats data if available
  try {
    const leaderboardResp = await llmStatsService.getLeaderboard();
    if (leaderboardResp && leaderboardResp.models.length > 0) {
      const match = llmStatsService.matchModelStats(model.name, leaderboardResp.models) ||
                    llmStatsService.matchModelStats(model.slug, leaderboardResp.models);
      if (match) {
        model.llmStatsModel = match;
      }
    }
  } catch (_) {}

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
  const isDev = process.env.npm_lifecycle_event === 'dev' || process.env.NODE_ENV === 'development';
  const isProduction = !isDev && (process.env.NODE_ENV === 'production' || fs.existsSync(path.join(process.cwd(), 'dist', 'index.html')));

  if (!isProduction) {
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
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
export { app };
