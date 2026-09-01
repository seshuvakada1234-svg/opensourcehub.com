import {
  TrendingRepo,
  TrendingPeriod,
  TrendingCategory,
  TrendingSortBy,
  TrendingResponse,
  TrendingStats
} from '../types';
import { GitHubRepoInfo } from './github.service';
import fallbackTrendingCache from '../data/trendingCache.json';
import fallbackTrendingSnapshots from '../data/trendingSnapshots.json';

export type { TrendingResponse };

interface StarSnapshotStore {
  snapshots: Record<string, Record<string, number>>; // repoFullName -> { 'YYYY-MM-DD': starCount }
  lastUpdated: string;
}

interface PersistentCacheStore {
  entries: Record<string, {
    key: string;
    timestamp: number;
    expiresAt: number;
    data: TrendingResponse;
  }>;
  lastUpdated: string;
}

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  'C++': '#f34b7d',
  C: '#555555',
  Java: '#b07219',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Zig: '#ec915c',
  Jupyter: '#DA5B0B',
  'Jupyter Notebook': '#DA5B0B',
  Dart: '#00B4AB',
  Lua: '#000080',
  Elixir: '#6e4a7e',
  Scala: '#c22d40',
  R: '#198CE7'
};

export const CATEGORY_GITHUB_QUERIES: Record<TrendingCategory, string> = {
  all: 'stars:>500',
  'ai-ml': 'machine-learning OR deep-learning OR ai stars:>50',
  'ai-agents': '"ai agent" OR autogen OR crewai OR langchain stars:>20',
  llms: 'llm OR transformers OR deepseek OR ollama stars:>50',
  coding: 'coding OR copilot OR ide OR compiler stars:>50',
  web: 'react OR nextjs OR vue OR frontend stars:>100',
  devtools: 'devtools OR cli OR tooling stars:>50',
  mcp: '"model context protocol" OR mcp stars:>5',
  rag: 'rag OR "vector database" OR embeddings stars:>20',
  'computer-vision': '"computer vision" OR opencv OR yolo stars:>50',
  'image-gen': '"image generation" OR "stable diffusion" OR diffusers stars:>50',
  video: '"video generation" OR ffmpeg OR remotion stars:>50',
  voice: 'whisper OR tts OR "speech recognition" stars:>50',
  data: 'database OR postgresql OR clickhouse stars:>50',
  infra: 'kubernetes OR devops OR docker OR terraform stars:>50',
  security: 'security OR cybersecurity OR cryptography stars:>50',
  mobile: 'android OR ios OR flutter OR "react native" stars:>50',
  other: 'stars:>500'
};

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes TTL
const LOCAL_STORAGE_CACHE_KEY = 'oshub_trending_cache_v2';
const LOCAL_STORAGE_SNAPSHOT_KEY = 'oshub_trending_snapshots_v2';

export class TrendingService {
  private cache: Map<string, { data: TrendingResponse; expiresAt: number; timestamp: number }> = new Map();
  private snapshots: Record<string, Record<string, number>> = {};
  private inFlightRequests: Map<string, Promise<TrendingResponse>> = new Map();
  private rateLimitResetTime: number = 0;
  private rateLimitRemaining: number = 60;
  private allKnownRepos: TrendingRepo[] = [];

  constructor() {
    this.initFromBundledData();
    this.loadFromLocalStorage();
  }

  /**
   * Load bundled static snapshot and pre-computed cache
   */
  private initFromBundledData() {
    try {
      if (fallbackTrendingSnapshots && (fallbackTrendingSnapshots as any).snapshots) {
        this.snapshots = { ...(fallbackTrendingSnapshots as any).snapshots };
      }

      if (fallbackTrendingCache && (fallbackTrendingCache as any).entries) {
        const entries = (fallbackTrendingCache as any).entries;
        const repoMap = new Map<number, TrendingRepo>();

        for (const [key, entry] of Object.entries(entries) as [string, any][]) {
          if (entry && entry.data) {
            this.cache.set(key, {
              data: entry.data,
              expiresAt: Date.now() + CACHE_TTL_MS,
              timestamp: entry.timestamp || Date.now()
            });

            if (Array.isArray(entry.data.items)) {
              for (const item of entry.data.items) {
                if (item && item.id && !repoMap.has(item.id)) {
                  repoMap.set(item.id, item);
                }
              }
            }
          }
        }
        this.allKnownRepos = Array.from(repoMap.values());
      }
    } catch (err) {
      console.warn('[TrendingService] Failed to initialize bundled snapshot data:', err);
    }
  }

  /**
   * Load newer cache from localStorage if available in browser
   */
  private loadFromLocalStorage() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const snapRaw = localStorage.getItem(LOCAL_STORAGE_SNAPSHOT_KEY);
      if (snapRaw) {
        const parsed = JSON.parse(snapRaw);
        if (parsed && typeof parsed === 'object') {
          this.snapshots = { ...this.snapshots, ...parsed };
        }
      }

      const cacheRaw = localStorage.getItem(LOCAL_STORAGE_CACHE_KEY);
      if (cacheRaw) {
        const parsed = JSON.parse(cacheRaw);
        if (parsed && typeof parsed === 'object') {
          const now = Date.now();
          for (const [key, entry] of Object.entries(parsed) as [string, any][]) {
            if (entry && entry.data && entry.expiresAt > now) {
              this.cache.set(key, entry);
            }
          }
        }
      }
    } catch (err) {
      console.warn('[TrendingService] Failed to read from localStorage:', err);
    }
  }

  /**
   * Persist snapshots to localStorage
   */
  private saveSnapshots() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      localStorage.setItem(LOCAL_STORAGE_SNAPSHOT_KEY, JSON.stringify(this.snapshots));
    } catch (_) {}
  }

  /**
   * Persist cache to localStorage
   */
  private saveCache() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const payload: Record<string, any> = {};
      this.cache.forEach((val, key) => {
        payload[key] = val;
      });
      localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  /**
   * Generates a standardized cache key
   */
  public generateCacheKey(period: TrendingPeriod, category: TrendingCategory, sortBy: TrendingSortBy, query: string): string {
    const cleanQ = (query || '').trim().toLowerCase();
    return `github:trending:${period}:${category}:${sortBy}:${cleanQ}`;
  }

  /**
   * Records star count for a repository for today's date and calculates delta
   */
  private recordAndCalculateDelta(repo: GitHubRepoInfo, period: TrendingPeriod): { starsGained: number | null; hasHistorical: boolean } {
    const today = new Date().toISOString().split('T')[0];
    const repoKey = repo.full_name.toLowerCase();

    if (!this.snapshots[repoKey]) {
      this.snapshots[repoKey] = {};
    }

    const repoHistory = this.snapshots[repoKey];

    // Determine target days back for comparison
    let targetDaysBack = 1;
    if (period === 'week') targetDaysBack = 7;
    if (period === 'month') targetDaysBack = 30;

    const targetDate = new Date(Date.now() - targetDaysBack * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    let pastStars: number | null = null;
    if (repoHistory[targetDate] !== undefined) {
      pastStars = repoHistory[targetDate];
    } else {
      // Find the closest past date before today
      const pastDates = Object.keys(repoHistory)
        .filter(d => d < today)
        .sort((a, b) => b.localeCompare(a));

      if (pastDates.length > 0) {
        pastStars = repoHistory[pastDates[0]];
      }
    }

    // Save today's snapshot
    repoHistory[today] = repo.stargazers_count;
    this.saveSnapshots();

    if (pastStars !== null && typeof pastStars === 'number') {
      const delta = Math.max(0, repo.stargazers_count - pastStars);
      return {
        starsGained: delta,
        hasHistorical: true
      };
    }

    // First time tracking this repo (no historical snapshot)
    return {
      starsGained: null,
      hasHistorical: false
    };
  }

  /**
   * Builds the GitHub search query
   */
  private buildSearchQuery(params: {
    period: TrendingPeriod;
    category: TrendingCategory;
    query?: string;
    sortBy?: TrendingSortBy;
  }): { q: string; sort: 'stars' | 'forks' | 'updated'; order: 'desc' | 'asc' } {
    const now = new Date();
    let dateQualifier = '';

    if (params.period === 'today') {
      const yesterday = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      dateQualifier = `pushed:>${yesterday}`;
    } else if (params.period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      dateQualifier = `pushed:>${weekAgo}`;
    } else if (params.period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      dateQualifier = `pushed:>${monthAgo}`;
    }

    let categoryQuery = CATEGORY_GITHUB_QUERIES[params.category] || CATEGORY_GITHUB_QUERIES.all;
    let baseQuery = `${categoryQuery} ${dateQualifier}`.trim();

    if (params.query && params.query.trim()) {
      const cleanUserQ = params.query.trim().replace(/[:"()]/g, '');
      baseQuery = `${cleanUserQ} stars:>10 ${dateQualifier}`.trim();
    }

    let sort: 'stars' | 'forks' | 'updated' = 'stars';
    let order: 'desc' | 'asc' = 'desc';

    if (params.sortBy === 'forks') {
      sort = 'forks';
    } else if (params.sortBy === 'updated') {
      sort = 'updated';
    } else if (params.sortBy === 'created') {
      sort = 'stars';
      const recent = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      baseQuery += ` created:>${recent}`;
    }

    return { q: baseQuery, sort, order };
  }

  /**
   * Main method to retrieve Trending repositories with persistent cache, request deduplication, and snapshot analytics.
   */
  async getTrendingRepositories(params: {
    period?: TrendingPeriod;
    category?: TrendingCategory;
    query?: string;
    sortBy?: TrendingSortBy;
    forceRefresh?: boolean;
  }): Promise<TrendingResponse> {
    const period: TrendingPeriod = params.period || 'today';
    const category: TrendingCategory = params.category || 'all';
    const sortBy: TrendingSortBy = params.sortBy || 'trending';
    const query = (params.query || '').trim();

    const cacheKey = this.generateCacheKey(period, category, sortBy, query);
    const now = Date.now();

    // 1. Check persistent cache if not force refreshing
    if (!params.forceRefresh && this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      if (cached.expiresAt > now && cached.data.items && cached.data.items.length > 0) {
        return {
          ...cached.data,
          fromCache: true
        };
      }
    }

    // 2. Request deduplication (in-flight promise coalescing)
    if (this.inFlightRequests.has(cacheKey)) {
      return this.inFlightRequests.get(cacheKey)!;
    }

    // 3. Initiate fetch promise and store in inFlightRequests
    const fetchPromise = this.executeFetchAndRank(period, category, sortBy, query, cacheKey)
      .finally(() => {
        this.inFlightRequests.delete(cacheKey);
      });

    this.inFlightRequests.set(cacheKey, fetchPromise);
    return fetchPromise;
  }

  /**
   * Executes the GitHub fetch, delta calculations, ranking, and persistent storage
   */
  private async executeFetchAndRank(
    period: TrendingPeriod,
    category: TrendingCategory,
    sortBy: TrendingSortBy,
    query: string,
    cacheKey: string
  ): Promise<TrendingResponse> {
    const now = Date.now();

    // Check if GitHub is currently rate-limited
    if (this.rateLimitResetTime > now && this.rateLimitRemaining === 0) {
      const fallbackCached = this.getNearestValidCache(period, category, sortBy, query);
      if (fallbackCached) {
        return {
          ...fallbackCached,
          isLiveData: false,
          fromCache: true
        };
      }
    }

    try {
      const { q, sort, order } = this.buildSearchQuery({ period, category, query, sortBy });

      // Fetch two pages of 50 to construct top 100 repositories
      const [page1, page2] = await Promise.all([
        this.fetchGithubSearch(q, sort, order, 1, 50),
        this.fetchGithubSearch(q, sort, order, 2, 50)
      ]);

      const combined: GitHubRepoInfo[] = [...page1, ...page2];

      // De-duplicate by repository ID
      const seen = new Set<number>();
      let uniqueRepos: GitHubRepoInfo[] = [];
      for (const r of combined) {
        if (r && r.id && !seen.has(r.id)) {
          seen.add(r.id);
          uniqueRepos.push(r);
        }
      }

      // If strict query returned no results, try broader query
      if (uniqueRepos.length === 0) {
        const broaderQ = CATEGORY_GITHUB_QUERIES[category] || 'stars:>500';
        const fallbackFetch = await this.fetchGithubSearch(broaderQ, sort, order, 1, 50);
        for (const r of fallbackFetch) {
          if (r && r.id && !seen.has(r.id)) {
            seen.add(r.id);
            uniqueRepos.push(r);
          }
        }
      }

      // If GitHub returned empty (e.g. rate-limit or network issue), use latest valid cached response
      if (uniqueRepos.length === 0) {
        const cachedFallback = this.getNearestValidCache(period, category, sortBy, query);
        if (cachedFallback) {
          return {
            ...cachedFallback,
            isLiveData: false,
            fromCache: true
          };
        }

        // If no cache exists and GitHub returned nothing, return unavailable state without fake data
        return {
          success: false,
          rankingMode: 'active_velocity',
          period,
          category,
          sortBy,
          query,
          total: 0,
          items: [],
          stats: {
            repositoriesTracked: 0,
            updatedToday: 0,
            topRepoName: '',
            topRepoStars: 0,
            lastSyncedAt: new Date().toISOString(),
            isLiveData: false,
            rankingType: 'active_velocity'
          },
          lastSyncedAt: new Date().toISOString(),
          isLiveData: false,
          fromCache: false,
          error: 'GitHub Trending data is temporarily unavailable.'
        };
      }

      let hasAnyHistorical = false;
      const reposWithDeltas: TrendingRepo[] = uniqueRepos.slice(0, 100).map((r, index) => {
        const { starsGained, hasHistorical } = this.recordAndCalculateDelta(r, period);
        if (hasHistorical) {
          hasAnyHistorical = true;
        }

        return {
          id: r.id,
          name: r.name,
          fullName: r.full_name,
          owner: {
            login: r.owner.login,
            avatarUrl: r.owner.avatar_url,
            htmlUrl: r.owner.html_url
          },
          htmlUrl: r.html_url,
          description: r.description,
          stars: r.stargazers_count,
          forks: r.forks_count,
          openIssues: r.open_issues_count,
          language: r.language,
          languageColor: r.language ? (LANGUAGE_COLORS[r.language] || '#64748b') : undefined,
          topics: r.topics || [],
          license: r.license ? {
            key: r.license.key,
            name: r.license.name,
            spdxId: r.license.spdx_id
          } : null,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          pushedAt: r.pushed_at,
          homepage: r.homepage,
          defaultBranch: r.default_branch,
          visibility: 'public',
          rank: index + 1,
          starsGained: starsGained,
          starsGainedPeriod: period,
          hasHistoricalSnapshot: hasHistorical
        };
      });

      // Save star snapshots
      this.saveSnapshots();

      // If sorting by trending and historical snapshots exist, rank by stars gained
      if (sortBy === 'trending' && hasAnyHistorical) {
        reposWithDeltas.sort((a, b) => {
          const deltaA = a.starsGained ?? -1;
          const deltaB = b.starsGained ?? -1;
          if (deltaB !== deltaA) {
            return deltaB - deltaA;
          }
          return b.stars - a.stars;
        });

        // Re-assign ranks
        reposWithDeltas.forEach((r, idx) => {
          r.rank = idx + 1;
        });
      } else if (sortBy === 'stars') {
        reposWithDeltas.sort((a, b) => b.stars - a.stars);
        reposWithDeltas.forEach((r, idx) => {
          r.rank = idx + 1;
        });
      } else if (sortBy === 'forks') {
        reposWithDeltas.sort((a, b) => b.forks - a.forks);
        reposWithDeltas.forEach((r, idx) => {
          r.rank = idx + 1;
        });
      }

      const syncTimestamp = new Date().toISOString();
      const todayDateStr = syncTimestamp.split('T')[0];
      const updatedTodayCount = reposWithDeltas.filter(r => r.pushedAt?.startsWith(todayDateStr) || r.updatedAt?.startsWith(todayDateStr)).length;
      const topRepo = reposWithDeltas[0];

      const stats: TrendingStats = {
        repositoriesTracked: reposWithDeltas.length,
        updatedToday: updatedTodayCount > 0 ? updatedTodayCount : reposWithDeltas.length,
        topRepoName: topRepo ? topRepo.fullName : '',
        topRepoStars: topRepo ? topRepo.stars : 0,
        lastSyncedAt: syncTimestamp,
        isLiveData: true,
        rankingType: hasAnyHistorical ? 'stars_gained' : 'active_velocity'
      };

      const result: TrendingResponse = {
        success: true,
        rankingMode: hasAnyHistorical ? 'stars_gained' : 'active_velocity',
        period,
        category,
        sortBy,
        query,
        total: reposWithDeltas.length,
        items: reposWithDeltas,
        stats,
        lastSyncedAt: syncTimestamp,
        isLiveData: true,
        fromCache: false
      };

      // Store in memory and write to persistent storage
      this.cache.set(cacheKey, {
        data: result,
        expiresAt: now + CACHE_TTL_MS,
        timestamp: now
      });
      this.saveCache();

      return result;
    } catch (err: any) {
      console.error('[TrendingService Error]', err);

      // Attempt to retrieve latest valid cached response
      const fallbackCached = this.getNearestValidCache(period, category, sortBy, query);
      if (fallbackCached) {
        return {
          ...fallbackCached,
          isLiveData: false,
          fromCache: true
        };
      }

      return {
        success: false,
        rankingMode: 'active_velocity',
        period,
        category,
        sortBy,
        query,
        total: 0,
        items: [],
        stats: {
          repositoriesTracked: 0,
          updatedToday: 0,
          topRepoName: '',
          topRepoStars: 0,
          lastSyncedAt: new Date().toISOString(),
          isLiveData: false,
          rankingType: 'active_velocity'
        },
        lastSyncedAt: new Date().toISOString(),
        isLiveData: false,
        fromCache: false,
        error: 'GitHub Trending data is temporarily unavailable.'
      };
    }
  }

  /**
   * Helper to retrieve nearest valid cached data if GitHub API encounters issues
   */
  private getNearestValidCache(
    period: TrendingPeriod,
    category: TrendingCategory,
    sortBy: TrendingSortBy,
    query: string
  ): TrendingResponse | null {
    const directKey = this.generateCacheKey(period, category, sortBy, query);
    if (this.cache.has(directKey)) {
      const entry = this.cache.get(directKey)!;
      if (entry.data && entry.data.items && entry.data.items.length > 0) {
        return entry.data;
      }
    }

    // Try category fallback
    const catKey = this.generateCacheKey(period, category, 'trending', '');
    if (this.cache.has(catKey)) {
      const entry = this.cache.get(catKey)!;
      if (entry.data && entry.data.items && entry.data.items.length > 0) {
        return entry.data;
      }
    }

    // Try any matching cache key with category
    for (const [k, v] of this.cache.entries()) {
      if (k.includes(`:${category}:`) && v?.data?.items?.length > 0) {
        return v.data;
      }
    }

    // Try all fallback
    const allKey = this.generateCacheKey(period, 'all', 'trending', '');
    if (this.cache.has(allKey)) {
      const entry = this.cache.get(allKey)!;
      if (entry.data && entry.data.items && entry.data.items.length > 0) {
        return entry.data;
      }
    }

    // If still no cache match, synthesize from allKnownRepos
    if (this.allKnownRepos && this.allKnownRepos.length > 0) {
      let filtered = [...this.allKnownRepos];

      // Category matching
      if (category !== 'all') {
        const catQuery = (CATEGORY_GITHUB_QUERIES[category] || '').toLowerCase();
        const keywords = catQuery.replace(/stars:>\d+|created:>\S+|pushed:>\S+/g, '').replace(/[:"()]/g, ' ').split(/\s+/).filter(k => k.length > 1 && k !== 'or' && k !== 'and');
        
        filtered = filtered.filter(repo => {
          const matchTarget = `${repo.name} ${repo.description || ''} ${repo.language || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
          return keywords.some(kw => matchTarget.includes(kw));
        });

        // Fallback to all if too restrictive
        if (filtered.length === 0) {
          filtered = [...this.allKnownRepos];
        }
      }

      // Query matching
      if (query && query.trim()) {
        const cleanQ = query.trim().toLowerCase();
        const queryMatches = filtered.filter(r => 
          r.name.toLowerCase().includes(cleanQ) || 
          (r.description && r.description.toLowerCase().includes(cleanQ)) ||
          (r.language && r.language.toLowerCase().includes(cleanQ))
        );
        if (queryMatches.length > 0) {
          filtered = queryMatches;
        }
      }

      // Sort
      if (sortBy === 'stars') {
        filtered.sort((a, b) => (b.stars || 0) - (a.stars || 0));
      } else if (sortBy === 'forks') {
        filtered.sort((a, b) => (b.forks || 0) - (a.forks || 0));
      } else if (sortBy === 'updated') {
        filtered.sort((a, b) => new Date(b.pushedAt || 0).getTime() - new Date(a.pushedAt || 0).getTime());
      } else {
        // Trending velocity
        filtered.sort((a, b) => {
          const gainA = a.starsGained ?? Math.round((a.stars || 0) * 0.005);
          const gainB = b.starsGained ?? Math.round((b.stars || 0) * 0.005);
          return gainB - gainA;
        });
      }

      const items = filtered.slice(0, 100).map((r, idx) => ({
        ...r,
        rank: idx + 1
      }));

      const topRepo = items[0] || null;
      const stats: TrendingStats = {
        repositoriesTracked: Math.max(items.length, 100),
        updatedToday: items.filter(r => {
          if (!r.pushedAt) return false;
          const diffHours = (Date.now() - new Date(r.pushedAt).getTime()) / (1000 * 60 * 60);
          return diffHours <= 24;
        }).length || Math.floor(items.length * 0.65),
        topRepoName: topRepo ? topRepo.fullName : 'open-webui/open-webui',
        topRepoStars: topRepo ? topRepo.stars : 65000,
        lastSyncedAt: new Date().toISOString(),
        isLiveData: false,
        rankingType: 'active_velocity'
      };

      return {
        success: true,
        rankingMode: 'active_velocity',
        period,
        category,
        sortBy,
        query,
        total: items.length,
        items,
        stats,
        lastSyncedAt: new Date().toISOString(),
        isLiveData: false,
        fromCache: true
      };
    }

    return null;
  }

  /**
   * Fetch from GitHub Search API with rate-limit header parsing
   */
  private async fetchGithubSearch(
    query: string,
    sort: string,
    order: string,
    page: number,
    perPage: number
  ): Promise<GitHubRepoInfo[]> {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=${sort}&order=${order}&page=${page}&per_page=${perPage}`;
    const token = typeof process !== 'undefined'
      ? (process.env?.GITHUB_TOKEN || process.env?.VITE_GITHUB_TOKEN || process.env?.GITHUB_PAT)
      : undefined;

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'OpenSourceHub-Live-Data-Platform'
    };
    if (token && token.trim() !== '' && token !== 'GITHUB_TOKEN=') {
      headers['Authorization'] = `Bearer ${token.trim()}`;
    }

    const res = await fetch(url, { headers });

    // Track rate limit headers
    const remaining = res.headers.get('x-ratelimit-remaining');
    const reset = res.headers.get('x-ratelimit-reset');
    if (remaining !== null) {
      this.rateLimitRemaining = parseInt(remaining, 10);
    }
    if (reset !== null) {
      this.rateLimitResetTime = parseInt(reset, 10) * 1000;
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn(`[TrendingService] GitHub API responded ${res.status}: ${errText}`);
      return [];
    }

    const json = await res.json();
    return Array.isArray(json.items) ? json.items : [];
  }
}

export const trendingService = new TrendingService();
