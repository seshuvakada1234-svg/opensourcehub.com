import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

import { dataSyncEngine } from './src/services/dataSyncEngine';
import { githubService } from './src/services/github.service';
import { huggingFaceService } from './src/services/huggingface.service';
import { agentCategoryService } from './src/services/agentCategoryService';
import { kvSearchService } from './src/services/kvSearchService';
import { ModelItem, AgentItem, ProjectItem, CompanyItem, SubmissionItem, AnyItem } from './src/types';

dotenv.config();

const app = express();
app.use(express.json());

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
app.get('/api/agent-categories', (req: Request, res: Response) => {
  const categories = agentCategoryService.getAllCategories();
  res.json({ categories });
});

app.get('/api/agents/category', async (req: Request, res: Response) => {
  const slug = (req.query.slug as string || 'general-ai').toLowerCase();
  const q = (req.query.q as string || '').toLowerCase();

  try {
    const result = await agentCategoryService.getLiveAgentsByCategory(slug, q);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch live agent category data', details: err?.message });
  }
});

// Agents API
app.get('/api/agents', (req: Request, res: Response) => {
  const agents = dataSyncEngine.getItems().filter((i) => i.type === 'agent');
  res.json(agents);
});

app.get('/api/agents/:idOrSlug', (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  totalViewsCount++;
  const agents = dataSyncEngine.getItems().filter((i) => i.type === 'agent') as AgentItem[];
  const agent = agents.find(
    (a) => a.id === idOrSlug || a.slug === idOrSlug
  );
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  res.json(agent);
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
    submittedBy: submittedBy || 'user@opensourcehub.dev',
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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[OpenSourceHub Server] Running at http://localhost:${PORT}`);
  });
}

startServer();
