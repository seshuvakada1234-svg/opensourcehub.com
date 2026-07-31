import { githubService } from './github.service';
import { huggingFaceService } from './huggingface.service';
import { AnyItem, ModelItem, AgentItem, ProjectItem } from '../types';
import { classifyItem } from './classifier';
import { isValidGithubUrl, isValidHfUrl, isValidWebUrl } from '../lib/utils';
import { parseAndExpandQuery, calculateRelevanceScore } from '../lib/searchUtils';

export interface KVCacheEntry {
  query: string;
  items: AnyItem[];
  githubCount: number;
  huggingFaceCount: number;
  timestamp: number;
  expiresAt: number;
}

export class KVSearchService {
  private kvStore = new Map<string, KVCacheEntry>();

  /**
   * Normalize search query according to Cloudflare KV specifications
   * e.g. "Text to Video" -> "text to video"
   * Cache key format: search:<normalized-query>
   */
  public getNormalizedKey(query: string): string {
    const normalized = (query || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ');
    return `search:${normalized}`;
  }

  /**
   * Search GitHub REST API & Hugging Face API dynamically with Cloudflare KV cache
   * TTL: 86400 seconds (24 hours)
   */
  public async searchWithKVCache(
    query: string,
    options?: { signal?: AbortSignal; requestId?: string }
  ): Promise<{
    items: AnyItem[];
    total: number;
    githubCount: number;
    huggingFaceCount: number;
    fromCache: boolean;
    cachedAt?: string;
    isRateLimited?: boolean;
    error?: string;
  }> {
    const cacheKey = this.getNormalizedKey(query);
    const now = Date.now();
    const TTL_MS = 86400 * 1000; // 24 hours (86400 seconds)

    let lastError: string | undefined;

    if (options?.signal?.aborted) {
      return {
        items: [],
        total: 0,
        githubCount: 0,
        huggingFaceCount: 0,
        fromCache: false,
        error: 'Aborted'
      };
    }

    // 1. Single production Cloudflare Worker Backend API endpoint (reads VITE_WORKER_URL or fallback)
    const DEFAULT_WORKER_URL = 'https://opensourcehub-api.living-spatula.workers.dev/search';
    const envWorkerUrl = typeof import.meta !== 'undefined' && (import.meta as any).env ? (import.meta as any).env.VITE_WORKER_URL : undefined;
    const WORKER_ENDPOINT = (envWorkerUrl && typeof envWorkerUrl === 'string' && envWorkerUrl.trim() !== '')
      ? (envWorkerUrl.trim().endsWith('/search') ? envWorkerUrl.trim() : `${envWorkerUrl.trim().replace(/\/+$/, '')}/search`)
      : DEFAULT_WORKER_URL;

// Helper function to rank search items based on priorities and keyword boosts
function rankSearchItems(items: AnyItem[], rawQuery: string): AnyItem[] {
  if (!items || items.length === 0) return [];
  const expanded = parseAndExpandQuery(rawQuery);
  const scored = items.map(item => ({ item, score: calculateRelevanceScore(item, expanded) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.map(s => s.item);
}

    try {
      const workerUrl = `${WORKER_ENDPOINT}?q=${encodeURIComponent(query)}`;
      console.log(`[kvSearchService] Fetching Cloudflare Worker: ${workerUrl} (Req ID: ${options?.requestId || 'N/A'})`);

      const workerRes = await fetch(workerUrl, { signal: options?.signal });

        if (workerRes.ok) {
          const data = await workerRes.json();
          console.log(`[Cloudflare Worker Backend Response] Query: "${query}" | Status: ${workerRes.status} | Count: ${data.count} | Cached: ${data.cached}`);
          
          if (data.success && Array.isArray(data.results)) {
            let mappedItems: AnyItem[] = data.results.map((r: any) => {
              const category = classifyItem(r.name, r.description || '', r.topics, r.topics);
              const owner = r.owner || 'OpenSource';
              if (r.type === 'huggingface' || category === 'AI Models') {
                const modelItem: ModelItem = {
                  id: r.id,
                  type: 'model',
                  name: r.name,
                  slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  logo: r.avatar || 'https://api.iconify.design/simple-icons:huggingface.svg',
                  isOpenSource: true,
                  company: owner,
                  companyId: `comp-${owner.toLowerCase()}`,
                  downloads: r.downloads || 0,
                  likes: r.likes || r.stars || 0,
                  stars: r.stars || 0,
                  forks: r.forks || 0,
                  updatedAt: r.updatedAt || new Date().toISOString(),
                  category,
                  description: r.description || 'No description available.',
                  fullDescription: r.description || 'No description available.',
                  contextLength: 'No official data available.',
                  license: r.license || 'MIT',
                  modelSizes: [],
                  supportedLanguages: [r.language || 'Python'],
                  supportsOllama: r.topics?.includes('ollama') || false,
                  supportsLMStudio: false,
                  supportsVLLM: r.topics?.includes('vllm') || false,
                  supportsTransformers: true,
                  benchmarks: {},
                  installation: { python: r.type === 'huggingface' ? `pip install transformers\nfrom transformers import AutoModel\nmodel = AutoModel.from_pretrained("${r.name}")` : `git clone ${r.githubUrl || r.homepage}` },
                  repoUrl: isValidGithubUrl(r.githubUrl) ? r.githubUrl : undefined,
                  hfUrl: isValidHfUrl(r.huggingfaceUrl) ? r.huggingfaceUrl : (r.type === 'huggingface' ? `https://huggingface.co/${r.name}` : undefined),
                  websiteUrl: isValidWebUrl(r.homepage) && !isValidGithubUrl(r.homepage) && !isValidHfUrl(r.homepage) ? r.homepage : undefined,
                  reviews: [],
                  comments: [],
                  tags: r.topics || [category, owner],
                  source: r.type === 'huggingface' ? 'huggingface' : 'github'
                };
                return modelItem;
              } else if (category === 'AI Agents') {
                const agentItem: AgentItem = {
                  id: r.id,
                  type: 'agent',
                  name: r.name,
                  slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  logo: r.avatar || 'https://api.iconify.design/carbon:bot.svg',
                  isOpenSource: true,
                  company: owner,
                  companyId: `comp-${owner.toLowerCase()}`,
                  stars: r.stars || 0,
                  forks: r.forks || 0,
                  downloads: r.downloads || 0,
                  license: r.license || 'MIT',
                  updatedAt: r.updatedAt || new Date().toISOString(),
                  category,
                  description: r.description || 'No description available.',
                  fullDescription: r.description || 'No description available.',
                  framework: r.language || 'Python',
                  supportedModels: [],
                  installation: `git clone ${r.githubUrl || r.homepage}`,
                  repoUrl: r.githubUrl || undefined,
                  websiteUrl: r.homepage || r.githubUrl,
                  screenshots: [],
                  features: r.topics || [],
                  reviews: [],
                  comments: [],
                  tags: r.topics || [category, owner],
                  source: 'github'
                };
                return agentItem;
              } else {
                const projectItem: ProjectItem = {
                  id: r.id,
                  type: 'project',
                  name: r.name,
                  slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  logo: r.avatar || 'https://api.iconify.design/carbon:code.svg',
                  isOpenSource: true,
                  company: owner,
                  companyId: `comp-${owner.toLowerCase()}`,
                  stars: r.stars || 0,
                  forks: r.forks || 0,
                  language: r.language || 'TypeScript',
                  license: r.license || 'MIT',
                  updatedAt: r.updatedAt || new Date().toISOString(),
                  category,
                  description: r.description || 'No description available.',
                  fullDescription: r.description || 'No description available.',
                  installation: `git clone ${r.githubUrl || r.homepage}`,
                  repoUrl: r.githubUrl || undefined,
                  websiteUrl: r.homepage || r.githubUrl,
                  reviews: [],
                  comments: [],
                  tags: r.topics || [category, owner],
                  source: 'github'
                };
                return projectItem;
              }
            });

            const githubCount = mappedItems.filter((i) => (i as any).source === 'github').length;
            const hfCount = mappedItems.filter((i) => (i as any).source === 'huggingface').length;

            console.log(`[Search Pipeline] GitHub Results Count: ${githubCount}`);
            console.log(`[Search Pipeline] Hugging Face Results Count: ${hfCount}`);
            console.log(`[Search Pipeline] Merged Results Count: ${mappedItems.length}`);

            mappedItems = rankSearchItems(mappedItems, query).map((item, idx) => ({
              ...item,
              rank: idx + 1
            }));

            console.log(`[Search Pipeline] Final Ranked Results Count: ${mappedItems.length}`);

            // Cache in local memory
            this.kvStore.set(cacheKey, {
              query,
              items: mappedItems,
              githubCount,
              huggingFaceCount: hfCount,
              timestamp: now,
              expiresAt: now + TTL_MS
            });

            return {
              items: mappedItems,
              total: mappedItems.length,
              githubCount,
              huggingFaceCount: hfCount,
              fromCache: Boolean(data.cached),
              cachedAt: new Date().toISOString()
            };
          } else if (data.error) {
            lastError = data.error;
          }
        } else {
          lastError = `Cloudflare Worker API returned HTTP Status ${workerRes.status} (${workerRes.statusText})`;
          console.info(`[kvSearchService] Cloudflare Worker status ${workerRes.status}, switching to live APIs / KV fallback.`);
        }
      } catch (workerErr: any) {
        if (workerErr?.name === 'AbortError' || options?.signal?.aborted) {
          console.log(`[kvSearchService] Worker request cancelled for query "${query}" (Req ID: ${options?.requestId || 'N/A'}) because a newer search request was launched.`);
          return {
            items: [],
            total: 0,
            githubCount: 0,
            huggingFaceCount: 0,
            fromCache: false,
            error: 'Aborted'
          };
        }
        lastError = 'Cloudflare Worker unavailable, falling back to live search.';
        console.log('[kvSearchService] Cloudflare Worker unavailable, falling back to live search.');
      }

    // 2. Local Fallback: Check local KV Cache
    const cached = this.kvStore.get(cacheKey);
    if (cached && now < cached.expiresAt) {
      console.log(`[Cloudflare KV Cache HIT] Key: "${cacheKey}" | Items: ${cached.items.length}`);
      return {
        items: cached.items,
        total: cached.items.length,
        githubCount: cached.githubCount,
        huggingFaceCount: cached.huggingFaceCount,
        fromCache: true,
        cachedAt: new Date(cached.timestamp).toISOString()
      };
    }

    console.log(`[Cloudflare KV Cache MISS] Key: "${cacheKey}". Fetching GitHub & Hugging Face live APIs in parallel...`);

    const rawQuery = cacheKey.replace(/^search:/, '') || 'ai';

    // 2. Fetch live data from GitHub & Hugging Face in parallel with Promise.allSettled
    const [ghResult, hfResult] = await Promise.allSettled([
      githubService.searchRepositories(rawQuery, 80),
      huggingFaceService.searchModels(rawQuery, 80)
    ]);

    const ghRepos = ghResult.status === 'fulfilled' ? ghResult.value : [];
    const hfModels = hfResult.status === 'fulfilled' ? hfResult.value : [];

    console.log(`[Search Pipeline] GitHub Results Count: ${ghRepos.length}`);
    console.log(`[Search Pipeline] Hugging Face Results Count: ${hfModels.length}`);

    const isRateLimited = (ghRepos.length === 0 && hfModels.length === 0);

    // Process GitHub repositories
    const ghItems: AnyItem[] = ghRepos.map((repo) => {
      const category = classifyItem(repo.name, repo.description || '', repo.topics, repo.topics);
      const owner = repo.owner?.login || 'GitHub';

      if (category === 'AI Models') {
        const item: ModelItem = {
          id: `gh-${repo.id}`,
          type: 'model',
          name: repo.name,
          slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          logo: repo.owner?.avatar_url || 'https://api.iconify.design/carbon:cube.svg',
          isOpenSource: true,
          company: owner,
          companyId: `comp-${owner.toLowerCase()}`,
          downloads: 0,
          likes: repo.stargazers_count,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          updatedAt: repo.updated_at || repo.pushed_at || new Date().toISOString(),
          category,
          description: repo.description || 'No official description available.',
          fullDescription: repo.description || 'No official description available.',
          contextLength: 'No official data available.',
          license: repo.license?.name || repo.license?.spdx_id || 'MIT',
          modelSizes: [],
          supportedLanguages: repo.language ? [repo.language] : [],
          supportsOllama: repo.name.toLowerCase().includes('ollama') || (repo.topics && repo.topics.includes('ollama')),
          supportsLMStudio: false,
          supportsVLLM: repo.topics && repo.topics.includes('vllm'),
          supportsTransformers: repo.topics && repo.topics.includes('transformers'),
          benchmarks: {},
          installation: { python: repo.homepage || `git clone ${repo.html_url}` },
          repoUrl: repo.html_url,
          websiteUrl: repo.homepage || repo.html_url,
          reviews: [],
          comments: [],
          tags: repo.topics && repo.topics.length > 0 ? repo.topics : [category, owner],
          source: 'github'
        };
        return item;
      } else if (category === 'AI Agents') {
        const item: AgentItem = {
          id: `gh-${repo.id}`,
          type: 'agent',
          name: repo.name,
          slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          logo: repo.owner?.avatar_url || 'https://api.iconify.design/carbon:bot.svg',
          isOpenSource: true,
          company: owner,
          companyId: `comp-${owner.toLowerCase()}`,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          downloads: 0,
          updatedAt: repo.updated_at || repo.pushed_at || new Date().toISOString(),
          category,
          description: repo.description || 'No official description available.',
          fullDescription: repo.description || 'No official description available.',
          framework: repo.language || 'Python',
          supportedModels: [],
          installation: `git clone ${repo.html_url}`,
          repoUrl: repo.html_url,
          websiteUrl: repo.homepage || repo.html_url,
          screenshots: [],
          features: repo.topics || [],
          reviews: [],
          comments: [],
          tags: repo.topics && repo.topics.length > 0 ? repo.topics : [category, owner],
          source: 'github',
          license: repo.license?.name || repo.license?.spdx_id || 'MIT'
        };
        return item;
      } else {
        const item: ProjectItem = {
          id: `gh-${repo.id}`,
          type: 'project',
          name: repo.name,
          slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          logo: repo.owner?.avatar_url || 'https://api.iconify.design/carbon:code.svg',
          isOpenSource: true,
          company: owner,
          companyId: `comp-${owner.toLowerCase()}`,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          language: repo.language || 'TypeScript',
          license: repo.license?.name || repo.license?.spdx_id || 'MIT',
          updatedAt: repo.updated_at || repo.pushed_at || new Date().toISOString(),
          category,
          description: repo.description || 'No official description available.',
          fullDescription: repo.description || 'No official description available.',
          installation: `git clone ${repo.html_url}`,
          repoUrl: repo.html_url,
          websiteUrl: repo.homepage || repo.html_url,
          reviews: [],
          comments: [],
          tags: repo.topics && repo.topics.length > 0 ? repo.topics : [category, owner],
          source: 'github'
        };
        return item;
      }
    });

    // Process Hugging Face models
    const hfItems: AnyItem[] = hfModels.map((model) => {
      const author = model.author || model.id.split('/')[0] || 'HuggingFace';
      const name = model.id.split('/')[1] || model.id;
      const category = model.pipeline_tag || 'AI Models';

      const item: ModelItem = {
        id: `hf-${model.id.replace('/', '-')}`,
        type: 'model',
        name,
        slug: model.id.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        logo: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(author)}`,
        isOpenSource: !model.private && !model.gated,
        company: author,
        companyId: `comp-${author.toLowerCase()}`,
        downloads: model.downloads || 0,
        likes: model.likes || 0,
        stars: model.likes || 0,
        forks: 0,
        updatedAt: model.lastModified || new Date().toISOString(),
        category,
        description: `Official Hugging Face model (${model.id}) with ${model.downloads?.toLocaleString() || 0} downloads and ${model.likes?.toLocaleString() || 0} likes.`,
        fullDescription: `Official Hugging Face model ${model.id}.`,
        contextLength: 'No official data available.',
        license: 'Open Source',
        modelSizes: [],
        supportedLanguages: [],
        supportsOllama: false,
        supportsLMStudio: false,
        supportsVLLM: true,
        supportsTransformers: true,
        benchmarks: {},
        installation: { python: `pip install transformers\nfrom transformers import AutoModel\nmodel = AutoModel.from_pretrained("${model.id}")` },
        repoUrl: undefined,
        hfUrl: `https://huggingface.co/${model.id}`,
        websiteUrl: `https://huggingface.co/${model.id}`,
        reviews: [],
        comments: [],
        tags: model.tags ? model.tags.slice(0, 5) : [category, author],
        source: 'huggingface'
      };
      return item;
    });

    // 3. Merge & Deduplicate by source + repository/model name
    const mergedMap = new Map<string, AnyItem>();
    [...ghItems, ...hfItems].forEach((item) => {
      const source = (item as any).source || 'unknown';
      const nameKey = item.name.trim().toLowerCase();
      const companyKey = ('company' in item ? item.company : '').trim().toLowerCase();
      const key = `${source}:${nameKey}:${companyKey}`;
      if (!mergedMap.has(key)) {
        mergedMap.set(key, item);
      }
    });

    const merged = Array.from(mergedMap.values());
    console.log(`[Search Pipeline] Merged Results Count: ${merged.length}`);

    // 4. Sort by Ranking Specification
    let ranked = rankSearchItems(merged, rawQuery);

    // Keep Top 100
    ranked = ranked.slice(0, 100);

    // Assign Rank 1 to N
    ranked = ranked.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));

    console.log(`[Search Pipeline] Final Ranked Results Count: ${ranked.length}`);

    // 5. Store in KV Cache with 24-hour TTL
    if (ranked.length > 0) {
      this.kvStore.set(cacheKey, {
        query,
        items: ranked,
        githubCount: ghItems.length,
        huggingFaceCount: hfItems.length,
        timestamp: now,
        expiresAt: now + TTL_MS
      });
    }

    return {
      items: ranked,
      total: ranked.length,
      githubCount: ghItems.length,
      huggingFaceCount: hfItems.length,
      fromCache: false,
      isRateLimited,
      error: ranked.length === 0 && isRateLimited ? (lastError || 'Rate limit reached on GitHub & Hugging Face APIs. Please try again in a few minutes.') : undefined
    };
  }
}

export const kvSearchService = new KVSearchService();
