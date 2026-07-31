import { githubService } from './github.service';
import { huggingFaceService } from './huggingface.service';
import { AnyItem, ModelItem, AgentItem, ProjectItem } from '../types';
import { classifyItem } from './classifier';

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

    // 1. First, attempt to call the production deployed Cloudflare Worker Backend API endpoints
    const WORKER_ENDPOINTS = [
      'https://opensourcehub-api.living-spatula.workers.dev/search',
      'https://opensourcehub-api.coconut-engineer.workers.dev/search'
    ];

    for (const WORKER_ENDPOINT of WORKER_ENDPOINTS) {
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
      try {
        const workerUrl = `${WORKER_ENDPOINT}?q=${encodeURIComponent(query)}`;
        console.log(`[kvSearchService] Fetching production Cloudflare Worker: ${workerUrl}`);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);

        const onParentAbort = () => controller.abort();
        if (options?.signal) {
          options.signal.addEventListener('abort', onParentAbort, { once: true });
        }

        const workerRes = await fetch(workerUrl, { signal: controller.signal });
        clearTimeout(timer);
        if (options?.signal) {
          options.signal.removeEventListener('abort', onParentAbort);
        }

        if (workerRes.ok) {
          const data = await workerRes.json();
          console.log(`[Cloudflare Worker Backend Response] Query: "${query}" | Status: ${workerRes.status} | Count: ${data.count} | Cached: ${data.cached}`);
          
          if (data.success && Array.isArray(data.results)) {
            const mappedItems: AnyItem[] = data.results.map((r: any) => {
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
                  installation: { python: `git clone ${r.githubUrl || r.homepage}` },
                  repoUrl: r.githubUrl || undefined,
                  hfUrl: r.huggingfaceUrl || undefined,
                  websiteUrl: r.homepage || r.githubUrl || r.huggingfaceUrl,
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
          console.error(`[kvSearchService Error] ${lastError}`);
        }
      } catch (workerErr: any) {
        if (workerErr?.name === 'AbortError' || options?.signal?.aborted) {
          console.log(`[kvSearchService] Worker request cancelled for query "${query}"`);
          return {
            items: [],
            total: 0,
            githubCount: 0,
            huggingFaceCount: 0,
            fromCache: false,
            error: 'Aborted'
          };
        }
        lastError = `Cloudflare Worker fetch failed: ${workerErr?.message || 'Network / CORS Error'}`;
        console.warn(`[kvSearchService Exception] ${lastError}`);
      }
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

    console.log(`[Cloudflare KV Cache MISS] Key: "${cacheKey}". Fetching GitHub & Hugging Face live APIs...`);

    const rawQuery = cacheKey.replace(/^search:/, '') || 'ai';

    // 2. Fetch live data from GitHub & Hugging Face
    const [ghRepos, hfModels] = await Promise.all([
      githubService.searchRepositories(rawQuery, 80).catch(() => []),
      huggingFaceService.searchModels(rawQuery, 80).catch(() => [])
    ]);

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
        repoUrl: `https://huggingface.co/${model.id}`,
        websiteUrl: `https://huggingface.co/${model.id}`,
        reviews: [],
        comments: [],
        tags: model.tags ? model.tags.slice(0, 5) : [category, author],
        source: 'huggingface'
      };
      return item;
    });

    // 3. Merge & Deduplicate
    const mergedMap = new Map<string, AnyItem>();
    [...ghItems, ...hfItems].forEach((item) => {
      const key = `${item.name.toLowerCase()}-${('company' in item ? item.company : '').toLowerCase()}`;
      if (!mergedMap.has(key)) {
        mergedMap.set(key, item);
      }
    });

    let merged = Array.from(mergedMap.values());

    // 4. Sort by Ranking Specification:
    // 1. GitHub Stars (Highest -> Lowest)
    // 2. Repository Quality (description presence + license)
    // 3. Recent Activity (updatedAt timestamp)
    // 4. Hugging Face Downloads (Models only)
    merged.sort((a, b) => {
      const starsA = 'stars' in a ? (a.stars || 0) : ('likes' in a ? (a.likes || 0) : 0);
      const starsB = 'stars' in b ? (b.stars || 0) : ('likes' in b ? (b.likes || 0) : 0);

      if (starsB !== starsA) {
        return starsB - starsA;
      }

      // Quality score check
      const qualA = (a.description && a.description.length > 20 ? 2 : 0) + ('license' in a && a.license ? 1 : 0);
      const qualB = (b.description && b.description.length > 20 ? 2 : 0) + ('license' in b && b.license ? 1 : 0);
      if (qualB !== qualA) {
        return qualB - qualA;
      }

      // Recent Activity
      const timeA = 'updatedAt' in a ? new Date(a.updatedAt).getTime() : 0;
      const timeB = 'updatedAt' in b ? new Date(b.updatedAt).getTime() : 0;
      if (timeB !== timeA) {
        return timeB - timeA;
      }

      // Downloads
      const dlA = 'downloads' in a ? (a.downloads || 0) : 0;
      const dlB = 'downloads' in b ? (b.downloads || 0) : 0;
      return dlB - dlA;
    });

    // 5. Keep Top 100
    merged = merged.slice(0, 100);

    // 6. Assign Rank 1 to 100
    merged = merged.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));

    // 7. Store in KV Cache with 24-hour TTL
    if (merged.length > 0) {
      this.kvStore.set(cacheKey, {
        query,
        items: merged,
        githubCount: ghItems.length,
        huggingFaceCount: hfItems.length,
        timestamp: now,
        expiresAt: now + TTL_MS
      });
    }

    return {
      items: merged,
      total: merged.length,
      githubCount: ghItems.length,
      huggingFaceCount: hfItems.length,
      fromCache: false,
      isRateLimited,
      error: lastError
    };
  }
}

export const kvSearchService = new KVSearchService();
