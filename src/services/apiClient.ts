import { AnyItem, ModelItem, AgentItem, ProjectItem, CompanyItem, SubmissionItem, ReviewItem, CommentItem, LLMStatsModel, LLMStatsLeaderboardResponse, TrendingPeriod, TrendingCategory, TrendingSortBy } from '../types';
import { kvSearchService } from './kvSearchService';
import { agentCategoryService } from './agentCategoryService';
import { llmStatsService } from './llmStats.service';
import { TrendingResponse } from './trendingService';

export const apiClient = {
  async search(
    params: {
      q?: string;
      type?: string;
      category?: string;
      company?: string;
      isOpenSourceOnly?: boolean;
      sortBy?: string;
    },
    options?: { signal?: AbortSignal; requestId?: string; source?: string }
  ): Promise<{
    total: number;
    items: AnyItem[];
    isLiveData?: boolean;
    fromCache?: boolean;
    isRateLimited?: boolean;
    lastSyncedAt?: string;
    apiError?: string | null;
    errorType?: 'network' | 'server' | 'api' | null;
    isAborted?: boolean;
  }> {
    const startTime = Date.now();
    const requestIdStr = options?.requestId ? ` (Req ID: ${options.requestId})` : '';
    const sourceStr = options?.source ? ` | Initiated by: [${options.source}]` : '';

    console.log(`[apiClient.search] Initiating search request${requestIdStr}${sourceStr}:`, JSON.stringify(params));

    let capturedError: string | null = null;
    let errorType: 'network' | 'server' | 'api' | null = null;

    if (options?.signal?.aborted) {
      return {
        total: 0,
        items: [],
        isAborted: true,
        apiError: null,
        errorType: null
      };
    }

    // 1. Try local Express backend API (if running fullstack)
    try {
      const query = new URLSearchParams();
      if (params.q) query.set('q', params.q);
      if (params.type) query.set('type', params.type);
      if (params.category) query.set('category', params.category);
      if (params.company) query.set('company', params.company);
      if (params.isOpenSourceOnly) query.set('isOpenSourceOnly', 'true');
      if (params.sortBy) query.set('sortBy', params.sortBy);

      const res = await fetch(`/api/search?${query.toString()}`, { signal: options?.signal });
      const duration = Date.now() - startTime;
      console.log(`[apiClient.search] Local /api/search response status: ${res.status} (${duration}ms)`);

      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const json = await res.json();
          if (json && Array.isArray(json.items)) {
            console.log(`[apiClient.search] Local Express API returned ${json.items.length} items`);
            return {
              total: json.total ?? json.items.length,
              items: json.items,
              isLiveData: json.isLiveData ?? true,
              fromCache: json.fromCache ?? false,
              isRateLimited: json.isRateLimited ?? false,
              lastSyncedAt: json.lastSyncedAt || new Date().toISOString(),
              apiError: null,
              errorType: null
            };
          }
        }
      } else if (res.status >= 500) {
        capturedError = `Server Error HTTP ${res.status}: Failed to process search request on backend server.`;
        errorType = 'server';
      }
    } catch (e: any) {
      if (e?.name === 'AbortError' || options?.signal?.aborted) {
        return {
          total: 0,
          items: [],
          isAborted: true,
          apiError: null,
          errorType: null
        };
      }
      console.info('[apiClient.search] Backend server /api/search unavailable or using client search.');
    }

    // 2. Direct Client-Side Fallback via Cloudflare Worker API / KV Search
    try {
      const kvResult = await kvSearchService.searchWithKVCache(params.q || '', options);

      if (options?.signal?.aborted || kvResult.error === 'Aborted') {
        return {
          total: 0,
          items: [],
          isAborted: true,
          apiError: null,
          errorType: null
        };
      }

      let items = kvResult.items || [];

      // Only treat kvResult.error as an API error if zero items were returned and it's a real failure
      if (items.length === 0 && kvResult.error && kvResult.error !== 'Aborted') {
        capturedError = kvResult.error;
        errorType = kvResult.error.includes('HTTP Status') ? 'server' : 'network';
      }

      if (params.type && params.type !== 'all') {
        items = items.filter((i) => i.type === params.type);
      }
      if (params.category && params.category !== 'all') {
        items = items.filter((i) => 'category' in i && i.category === params.category);
      }
      if (params.company && params.company !== 'all') {
        items = items.filter((i) => ('companyId' in i && i.companyId === params.company) || ('company' in i && typeof (i as any).company === 'string' && (i as any).company.toLowerCase() === params.company.toLowerCase()));
      }
      if (params.isOpenSourceOnly) {
        items = items.filter((i) => i.type === 'company' || (i as any).isOpenSource);
      }

      console.log(`[apiClient.search] Search resolved with ${items.length} items in ${Date.now() - startTime}ms. LiveData: ${!kvResult.fromCache}`);

      return {
        total: items.length,
        items,
        isLiveData: !kvResult.fromCache,
        fromCache: kvResult.fromCache,
        lastSyncedAt: kvResult.cachedAt || new Date().toISOString(),
        apiError: capturedError,
        errorType
      };
    } catch (kvErr: any) {
      if (kvErr?.name === 'AbortError' || options?.signal?.aborted) {
        return {
          total: 0,
          items: [],
          isAborted: true,
          apiError: null,
          errorType: null
        };
      }
      console.error('[apiClient.search] Client KV search error:', kvErr);
      return {
        total: 0,
        items: [],
        apiError: `Network Error: ${kvErr?.message || 'Failed to connect to backend search worker.'}`,
        errorType: 'network'
      };
    }
  },

  async getModel(idOrSlug: string): Promise<ModelItem> {
    try {
      const res = await fetch(`/api/models/${idOrSlug}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return await res.json();
        }
      }
    } catch (e) {
      console.warn('Backend model endpoint offline or failed:', e);
    }
    const searchRes = await kvSearchService.searchWithKVCache(idOrSlug);
    const found = searchRes.items.find((m) => m.type === 'model' && (m.slug === idOrSlug || m.id === idOrSlug)) as ModelItem | undefined;
    if (found) return found;
    throw new Error(`Model "${idOrSlug}" not found in live registry.`);
  },

  async getAgent(idOrSlug: string): Promise<AgentItem> {
    try {
      const res = await fetch(`/api/agents/${idOrSlug}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return await res.json();
        }
      }
    } catch (e) {
      console.warn('Backend agent endpoint offline or failed:', e);
    }
    const searchRes = await kvSearchService.searchWithKVCache(idOrSlug);
    const found = searchRes.items.find((a) => a.type === 'agent' && (a.slug === idOrSlug || a.id === idOrSlug)) as AgentItem | undefined;
    if (found) return found;
    throw new Error(`Agent "${idOrSlug}" not found in live registry.`);
  },

  async getProject(idOrSlug: string): Promise<ProjectItem> {
    try {
      const res = await fetch(`/api/projects/${idOrSlug}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return await res.json();
        }
      }
    } catch (e) {
      console.warn('Backend project endpoint offline or failed:', e);
    }
    const searchRes = await kvSearchService.searchWithKVCache(idOrSlug);
    const found = searchRes.items.find((p) => p.type === 'project' && (p.slug === idOrSlug || p.id === idOrSlug)) as ProjectItem | undefined;
    if (found) return found;
    throw new Error(`Project "${idOrSlug}" not found in live registry.`);
  },

  async getCompany(idOrSlug: string): Promise<{
    company: CompanyItem;
    models: ModelItem[];
    agents: AgentItem[];
    projects: ProjectItem[];
  }> {
    try {
      const res = await fetch(`/api/companies/${idOrSlug}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          return await res.json();
        }
      }
    } catch (e) {
      console.warn('Backend company endpoint offline or failed:', e);
    }
    const searchRes = await kvSearchService.searchWithKVCache(idOrSlug);
    const companyItem = searchRes.items.find((c) => c.type === 'company' && (c.slug === idOrSlug || c.id === idOrSlug)) as CompanyItem | undefined;
    const companyName = companyItem ? companyItem.name : idOrSlug;
    const comp: CompanyItem = companyItem || {
      id: `comp-${idOrSlug}`,
      type: 'company',
      name: companyName,
      slug: idOrSlug,
      logo: `https://avatars.githubusercontent.com/${encodeURIComponent(idOrSlug)}`,
      description: `Official repositories and models for ${companyName}`,
      websiteUrl: `https://github.com/${idOrSlug}`,
      githubUrl: `https://github.com/${idOrSlug}`,
      location: 'Global',
      verified: true,
      featuredProjectsCount: 0,
      featuredModelsCount: 0,
      featuredAgentsCount: 0,
      totalStars: 0,
      tags: [companyName]
    };
    const models = searchRes.items.filter((m) => m.type === 'model' && (m.company?.toLowerCase() === companyName.toLowerCase() || m.companyId === idOrSlug)) as ModelItem[];
    const agents = searchRes.items.filter((a) => a.type === 'agent' && (a.company?.toLowerCase() === companyName.toLowerCase() || a.companyId === idOrSlug)) as AgentItem[];
    const projects = searchRes.items.filter((p) => p.type === 'project' && (p.company?.toLowerCase() === companyName.toLowerCase() || p.companyId === idOrSlug)) as ProjectItem[];

    return { company: comp, models, agents, projects };
  },

  async compareItems(ids: string[]): Promise<{ count: number; items: AnyItem[] }> {
    const res = await fetch('/api/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids })
    });
    if (!res.ok) throw new Error('Compare failed');
    return await res.json();
  },

  async addReview(id: string, rating: number, comment: string, userName?: string): Promise<ReviewItem> {
    const res = await fetch(`/api/items/${id}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment, userName })
    });
    if (!res.ok) throw new Error('Failed to submit review');
    return await res.json();
  },

  async addComment(id: string, text: string, userName?: string): Promise<CommentItem> {
    const res = await fetch(`/api/items/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, userName })
    });
    if (!res.ok) throw new Error('Failed to submit comment');
    return await res.json();
  },

  async submitProject(data: Partial<SubmissionItem>): Promise<SubmissionItem> {
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to submit project');
    return await res.json();
  },

  async triggerSync(): Promise<{ success: boolean; message: string; syncedAt: string }> {
    const res = await fetch('/api/sync', { method: 'POST' });
    if (!res.ok) throw new Error('Sync failed');
    return await res.json();
  },

  async getAgentCategories(): Promise<{ categories: any[] }> {
    try {
      const res = await fetch('/api/agent-categories');
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const json = await res.json();
          if (json && Array.isArray(json.categories)) {
            return json;
          }
        }
      }
    } catch (_) {}
    return { categories: agentCategoryService.getAllCategories() };
  },

  async getLiveCategoryAgents(slug: string, q?: string): Promise<{
    category: any;
    items: any[];
    githubCount: number;
    huggingFaceCount: number;
    fromCache: boolean;
    cachedAt?: string;
    isRateLimited?: boolean;
  }> {
    const query = new URLSearchParams();
    query.set('slug', slug);
    if (q) query.set('q', q);

    const requestUrl = `/api/agents/category?${query.toString()}`;
    try {
      const res = await fetch(requestUrl);
      const contentType = res.headers.get('content-type') || '';
      const clone = res.clone();
      const bodyText = await clone.text();

      // Temporary logging for General AI Assistant page fetch calls
      console.log(`[Fetch Log] Full request URL: ${res.url || requestUrl}`);
      console.log(`[Fetch Log] HTTP status: ${res.status}`);
      console.log(`[Fetch Log] Response Content-Type: ${contentType}`);
      console.log(`[Fetch Log] First 200 characters of response: ${bodyText.slice(0, 200)}`);

      if (res && res.ok) {
        if (contentType.includes('application/json')) {
          if (!bodyText.trim().startsWith('<!doctype html') && !bodyText.trim().startsWith('<html')) {
            const json = JSON.parse(bodyText);
            if (json && (Array.isArray(json.items) || json.category)) {
              return json;
            }
          }
        }
      }
    } catch (err) {
      console.warn('[apiClient] Backend API route unavailable or returned HTML, using client live fetch:', err);
    }

    // Direct client-side live search fallback via agentCategoryService
    try {
      return await agentCategoryService.getLiveAgentsByCategory(slug, q);
    } catch (fallbackErr: any) {
      console.error('[apiClient] Client-side live category fallback error:', fallbackErr);
      const allCats = agentCategoryService.getAllCategories();
      const matchedCat = allCats.find((c) => c.slug === slug || c.id === slug) || {
        id: slug,
        slug: slug,
        name: slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
        icon: 'Bot',
        shortDesc: 'Live Open Source Agents',
        keywords: [slug]
      };
      return {
        category: matchedCat,
        items: [],
        githubCount: 0,
        huggingFaceCount: 0,
        fromCache: false
      };
    }
  },

  async getAdminStats() {
    const res = await fetch('/api/admin/stats');
    if (!res.ok) throw new Error('Failed to load admin stats');
    return await res.json();
  },

  async getAdminSubmissions() {
    const res = await fetch('/api/admin/submissions');
    if (!res.ok) throw new Error('Failed to load submissions');
    return await res.json();
  },

  async approveSubmission(id: string) {
    const res = await fetch(`/api/admin/approve/${id}`, { method: 'POST' });
    if (!res.ok) throw new Error('Approval failed');
    return await res.json();
  },

  async rejectSubmission(id: string) {
    const res = await fetch(`/api/admin/reject/${id}`, { method: 'POST' });
    if (!res.ok) throw new Error('Rejection failed');
    return await res.json();
  },

  async getGitHubDetails(owner: string, repo: string) {
    try {
      const res = await fetch(`/api/details/github?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          return await res.json();
        }
      }
    } catch (e) {
      console.warn('[apiClient] Backend /api/details/github offline, using direct GitHub service:', e);
    }
    const { githubService } = await import('./github.service');
    const [repository, releases, commits, languages] = await Promise.all([
      githubService.getRepository(owner, repo),
      githubService.getReleases(owner, repo),
      githubService.getLatestCommits(owner, repo),
      githubService.getLanguages(owner, repo)
    ]);
    return {
      repository,
      releases,
      commits,
      languages,
      rateLimited: false
    };
  },

  async getHuggingFaceDetails(modelId: string) {
    try {
      const res = await fetch(`/api/details/huggingface?modelId=${encodeURIComponent(modelId)}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          return await res.json();
        }
      }
    } catch (e) {
      console.warn('[apiClient] Backend /api/details/huggingface offline, using direct Hugging Face service:', e);
    }
    const { huggingFaceService } = await import('./huggingface.service');
    const [details, card, tree] = await Promise.all([
      huggingFaceService.getModelDetails(modelId),
      huggingFaceService.getModelCard(modelId),
      huggingFaceService.getModelTree(modelId)
    ]);
    return {
      details,
      card: card || 'No official data available.',
      tree
    };
  },

  async askAiEnrich(prompt: string): Promise<string> {
    const res = await fetch('/api/ai/enrich', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    if (!res.ok) return 'Failed to generate AI insights.';
    const data = await res.json();
    return data.output || 'No insights returned.';
  },

  async getLeaderboard(forceRefresh = false): Promise<LLMStatsLeaderboardResponse> {
    try {
      const url = `/api/leaderboards${forceRefresh ? `?refresh=true&_t=${Date.now()}` : ''}`;
      const res = await fetch(url, {
        cache: 'no-cache',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (res.status === 304) {
        return await llmStatsService.getLeaderboard(false);
      }

      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const json = await res.json();
          if (json && Array.isArray(json.models) && json.models.length > 0) {
            return json;
          }
        }
      }
    } catch (e) {
      console.warn('[apiClient] Backend leaderboards endpoint error:', e);
    }

    // Fallback 1: Try static verified snapshot built from official ZeroEval API
    try {
      const snapRes = await fetch('/data/verifiedLeaderboard.json', {
        cache: 'no-cache',
        headers: { 'Accept': 'application/json' }
      });
      if (snapRes.ok) {
        const contentType = snapRes.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const snapJson = await snapRes.json();
          if (snapJson && Array.isArray(snapJson.models) && snapJson.models.length > 0) {
            return snapJson;
          }
        }
      }
    } catch (_) {}

    // Fallback 2: Direct fallback via llmStatsService with memory and localStorage cache
    return await llmStatsService.getLeaderboard(forceRefresh);
  },

  async getBenchmarks(forceRefresh = false): Promise<LLMStatsLeaderboardResponse> {
    return this.getLeaderboard(forceRefresh);
  },

  async getModelStats(modelNameOrSlug: string): Promise<LLMStatsModel | undefined> {
    try {
      const data = await this.getLeaderboard();
      return llmStatsService.matchModelStats(modelNameOrSlug, data.models);
    } catch (e) {
      console.warn('[apiClient] getModelStats error:', e);
      return undefined;
    }
  },

  async getBenchmarkForModel(modelNameOrSlug: string): Promise<LLMStatsModel | undefined> {
    return this.getModelStats(modelNameOrSlug);
  },

  async getTrending(params: {
    period?: TrendingPeriod;
    category?: TrendingCategory;
    query?: string;
    sortBy?: TrendingSortBy;
    forceRefresh?: boolean;
  }): Promise<TrendingResponse> {
    try {
      const searchParams = new URLSearchParams();
      if (params.period) searchParams.set('period', params.period);
      if (params.category) searchParams.set('category', params.category);
      if (params.query) searchParams.set('q', params.query);
      if (params.sortBy) searchParams.set('sortBy', params.sortBy);
      if (params.forceRefresh) searchParams.set('refresh', 'true');

      const res = await fetch(`/api/trending?${searchParams.toString()}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const json = await res.json();
          if (json && Array.isArray(json.items)) {
            return json;
          }
        }
      }
    } catch (e) {
      console.warn('[apiClient] Backend /api/trending offline, attempting direct trending fetch:', e);
    }

    // Direct fallback via trendingService
    const { trendingService } = await import('./trendingService');
    return await trendingService.getTrendingRepositories(params);
  }
};
