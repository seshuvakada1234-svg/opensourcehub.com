import { githubService, GitHubRepoInfo } from './github.service';
import { huggingFaceService, HFModelInfo } from './huggingface.service';
import { AnyItem, ModelItem, AgentItem, ProjectItem } from '../types';
import { classifyItem } from './classifier';
import { isValidGithubUrl, isValidHfUrl, isValidWebUrl } from '../lib/utils';

export type HomepageTrendingPreset = 
  | 'homepage:trending:today'
  | 'homepage:trending:week'
  | 'homepage:most-starred'
  | 'homepage:fastest-growing'
  | 'homepage:new';

export interface HomepageKVCacheEntry {
  key: HomepageTrendingPreset;
  items: AnyItem[];
  timestamp: number;
  expiresAt: number;
}

export class HomepageKVService {
  private kvStore = new Map<string, HomepageKVCacheEntry>();
  private readonly TTL_MS = 86400 * 1000; // 24 hours (86400 seconds)

  constructor() {
    this.loadLocalStorageCache();
  }

  /**
   * Loads initial cache entries from localStorage if available
   */
  private loadLocalStorageCache() {
    if (typeof window === 'undefined') return;
    try {
      const keys: HomepageTrendingPreset[] = [
        'homepage:trending:today',
        'homepage:trending:week',
        'homepage:most-starred',
        'homepage:fastest-growing',
        'homepage:new'
      ];
      for (const k of keys) {
        const stored = localStorage.getItem(`kv_hp_${k}`);
        if (stored) {
          const parsed = JSON.parse(stored) as HomepageKVCacheEntry;
          if (parsed && parsed.expiresAt > Date.now()) {
            this.kvStore.set(k, parsed);
          }
        }
      }
    } catch (e) {
      console.warn('[HomepageKVService] Failed to load localStorage cache', e);
    }
  }

  /**
   * Saves cache entry to localStorage
   */
  private saveLocalStorageCache(entry: HomepageKVCacheEntry) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(`kv_hp_${entry.key}`, JSON.stringify(entry));
    } catch (e) {
      console.warn('[HomepageKVService] Failed to write localStorage cache', e);
    }
  }

  /**
   * Main method: Request homepage trending items for a given Cloudflare KV key.
   * Logic:
   * 1. Check Cloudflare KV (memory map + localStorage).
   * 2. If valid & unexpired (<24h), return immediately.
   * 3. Otherwise fetch fresh data from GitHub and Hugging Face.
   * 4. Merge, deduplicate, rank, save to KV, and return.
   */
  public async getHomepageTrending(
    key: HomepageTrendingPreset,
    options?: { forceRefresh?: boolean; baseItems?: AnyItem[] }
  ): Promise<{
    key: HomepageTrendingPreset;
    items: AnyItem[];
    fromCache: boolean;
    cachedAt: string;
    expiresAt: string;
  }> {
    const now = Date.now();
    const existing = this.kvStore.get(key);

    // 1. Return from KV Cache if valid and not forcing refresh
    if (!options?.forceRefresh && existing && existing.expiresAt > now && existing.items.length > 0) {
      console.log(`[Cloudflare KV Cache HIT] Key: "${key}" | Items: ${existing.items.length} | TTL remaining: ${Math.round((existing.expiresAt - now) / 1000)}s`);
      return {
        key,
        items: existing.items,
        fromCache: true,
        cachedAt: new Date(existing.timestamp).toISOString(),
        expiresAt: new Date(existing.expiresAt).toISOString()
      };
    }

    console.log(`[Cloudflare KV Cache MISS/EXPIRED] Key: "${key}". Fetching fresh GitHub & Hugging Face data...`);

    // 2. Fetch fresh data from GitHub + Hugging Face
    let rawItems: AnyItem[] = [];

    if (options?.baseItems && options.baseItems.length > 0) {
      rawItems = [...options.baseItems];
    }

    try {
      const [ghRepos, hfModels] = await Promise.all([
        githubService.searchRepositories('ai OR llm OR agent OR model OR transformer', 30).catch(() => []),
        huggingFaceService.getTrendingModels(30).catch(() => [])
      ]);

      const mappedGh: AnyItem[] = ghRepos.map((r: GitHubRepoInfo) => {
        const category = classifyItem(r.name, r.description || '', r.topics, r.topics);
        const owner = r.owner?.login || 'OpenSource';
        if (category === 'AI Models') {
          const item: ModelItem = {
            id: `gh-${r.id}`,
            type: 'model',
            name: r.name,
            slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            logo: r.owner?.avatar_url || 'https://api.iconify.design/carbon:machine-learning-model.svg',
            isOpenSource: true,
            company: owner,
            companyId: `comp-${owner.toLowerCase()}`,
            downloads: 0,
            likes: r.stargazers_count,
            stars: r.stargazers_count,
            forks: r.forks_count,
            updatedAt: r.updated_at || new Date().toISOString(),
            category,
            description: r.description || 'No description provided.',
            fullDescription: r.description || 'No description provided.',
            contextLength: 'N/A',
            license: r.license?.spdx_id || r.license?.name || 'MIT',
            modelSizes: [],
            supportedLanguages: [r.language || 'Python'],
            supportsOllama: false,
            supportsLMStudio: false,
            supportsVLLM: false,
            supportsTransformers: true,
            benchmarks: {},
            installation: { python: `git clone ${r.html_url}` },
            repoUrl: r.html_url,
            websiteUrl: r.homepage && isValidWebUrl(r.homepage) ? r.homepage : undefined,
            reviews: [],
            comments: [],
            tags: r.topics || [category, owner],
            source: 'github'
          };
          return item;
        } else if (category === 'AI Agents') {
          const item: AgentItem = {
            id: `gh-${r.id}`,
            type: 'agent',
            name: r.name,
            slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            logo: r.owner?.avatar_url || 'https://api.iconify.design/carbon:bot.svg',
            isOpenSource: true,
            company: owner,
            companyId: `comp-${owner.toLowerCase()}`,
            stars: r.stargazers_count,
            forks: r.forks_count,
            downloads: 0,
            license: r.license?.spdx_id || r.license?.name || 'MIT',
            updatedAt: r.updated_at || new Date().toISOString(),
            category,
            description: r.description || 'No description provided.',
            fullDescription: r.description || 'No description provided.',
            framework: r.language || 'Python',
            supportedModels: [],
            installation: `git clone ${r.html_url}`,
            repoUrl: r.html_url,
            websiteUrl: r.homepage && isValidWebUrl(r.homepage) ? r.homepage : r.html_url,
            screenshots: [],
            features: r.topics || [],
            reviews: [],
            comments: [],
            tags: r.topics || [category, owner],
            source: 'github'
          };
          return item;
        } else {
          const item: ProjectItem = {
            id: `gh-${r.id}`,
            type: 'project',
            name: r.name,
            slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            logo: r.owner?.avatar_url || 'https://api.iconify.design/carbon:code.svg',
            isOpenSource: true,
            company: owner,
            companyId: `comp-${owner.toLowerCase()}`,
            stars: r.stargazers_count,
            forks: r.forks_count,
            language: r.language || 'TypeScript',
            license: r.license?.spdx_id || r.license?.name || 'MIT',
            updatedAt: r.updated_at || new Date().toISOString(),
            category,
            description: r.description || 'No description provided.',
            fullDescription: r.description || 'No description provided.',
            installation: `git clone ${r.html_url}`,
            repoUrl: r.html_url,
            websiteUrl: r.homepage && isValidWebUrl(r.homepage) ? r.homepage : r.html_url,
            reviews: [],
            comments: [],
            tags: r.topics || [category, owner],
            source: 'github'
          };
          return item;
        }
      });

      const mappedHf: AnyItem[] = hfModels.map((m: HFModelInfo) => {
        const namePart = m.id.includes('/') ? m.id.split('/')[1] : m.id;
        const authorPart = m.author || (m.id.includes('/') ? m.id.split('/')[0] : 'HuggingFace');
        const item: ModelItem = {
          id: `hf-${m.id.replace(/[^a-zA-Z0-9-]/g, '-')}`,
          type: 'model',
          name: namePart,
          slug: m.id.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          logo: 'https://api.iconify.design/simple-icons:huggingface.svg',
          isOpenSource: true,
          company: authorPart,
          companyId: `comp-${authorPart.toLowerCase()}`,
          downloads: m.downloads || 0,
          likes: m.likes || 0,
          stars: m.likes || 0,
          forks: 0,
          updatedAt: m.lastModified || new Date().toISOString(),
          category: 'AI Models',
          description: `Official Hugging Face model repository for ${m.id} (${m.pipeline_tag || 'transformer'}).`,
          fullDescription: `Official Hugging Face model repository for ${m.id}.`,
          contextLength: 'N/A',
          license: 'Apache-2.0',
          modelSizes: [],
          supportedLanguages: ['Python'],
          supportsOllama: false,
          supportsLMStudio: false,
          supportsVLLM: true,
          supportsTransformers: true,
          benchmarks: {},
          installation: { python: `from transformers import AutoModel\nmodel = AutoModel.from_pretrained("${m.id}")` },
          hfUrl: `https://huggingface.co/${m.id}`,
          reviews: [],
          comments: [],
          tags: m.tags || ['AI Models', authorPart],
          source: 'huggingface'
        };
        return item;
      });

      if (mappedGh.length > 0) {
        rawItems = [...rawItems, ...mappedGh];
      }
      if (mappedHf.length > 0) {
        rawItems = [...rawItems, ...mappedHf];
      }
    } catch (err) {
      console.warn('[HomepageKVService] Error fetching live data, falling back to existing base items', err);
    }

    // 3. Deduplicate items by ID/slug
    const itemMap = new Map<string, AnyItem>();
    for (const item of rawItems) {
      if (item && item.id && !itemMap.has(item.id)) {
        itemMap.set(item.id, item);
      }
    }
    const deduplicated = Array.from(itemMap.values());

    // 4. Filter and rank items based on the specific KV key preset
    const rankedItems = this.rankAndTagItems(deduplicated, key);

    // 5. Store in KV Cache (Memory + LocalStorage)
    const newEntry: HomepageKVCacheEntry = {
      key,
      items: rankedItems,
      timestamp: now,
      expiresAt: now + this.TTL_MS
    };

    this.kvStore.set(key, newEntry);
    this.saveLocalStorageCache(newEntry);

    console.log(`[Cloudflare KV Cache STORED] Key: "${key}" | Saved ${rankedItems.length} ranked items for 24 hours.`);

    return {
      key,
      items: rankedItems,
      fromCache: false,
      cachedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + this.TTL_MS).toISOString()
    };
  }

  /**
   * Helper function to rank and tag items specifically for a Homepage Trending key
   */
  private rankAndTagItems(items: AnyItem[], key: HomepageTrendingPreset): AnyItem[] {
    const list = [...items];

    switch (key) {
      case 'homepage:trending:today':
        list.sort((a, b) => {
          const starsA = 'stars' in a ? (a.stars || 0) : 'likes' in a ? (a.likes || 0) : 0;
          const starsB = 'stars' in b ? (b.stars || 0) : 'likes' in b ? (b.likes || 0) : 0;
          const updatedA = new Date((a as any).updatedAt || 0).getTime();
          const updatedB = new Date((b as any).updatedAt || 0).getTime();
          // Rank by combination of high stars and recent update activity
          const scoreA = starsA * 0.7 + (updatedA > Date.now() - 86400000 * 7 ? 10000 : 0);
          const scoreB = starsB * 0.7 + (updatedB > Date.now() - 86400000 * 7 ? 10000 : 0);
          return scoreB - scoreA;
        });
        return list.map((item, idx) => ({
          ...item,
          trendingRank: idx + 1,
          trendingPeriod: 'today',
          badgePreset: 'homepage:trending:today'
        }));

      case 'homepage:trending:week':
        list.sort((a, b) => {
          const starsA = 'stars' in a ? (a.stars || 0) : 'likes' in a ? (a.likes || 0) : 0;
          const starsB = 'stars' in b ? (b.stars || 0) : 'likes' in b ? (b.likes || 0) : 0;
          const dlA = 'downloads' in a ? (a.downloads || 0) : 0;
          const dlB = 'downloads' in b ? (b.downloads || 0) : 0;
          return (starsB + dlB * 0.2) - (starsA + dlA * 0.2);
        });
        return list.map((item, idx) => ({
          ...item,
          trendingRank: idx + 1,
          trendingPeriod: 'week',
          badgePreset: 'homepage:trending:week'
        }));

      case 'homepage:most-starred':
        list.sort((a, b) => {
          const starsA = 'stars' in a ? (a.stars || 0) : 'likes' in a ? (a.likes || 0) : 0;
          const starsB = 'stars' in b ? (b.stars || 0) : 'likes' in b ? (b.likes || 0) : 0;
          return starsB - starsA;
        });
        return list.map((item, idx) => ({
          ...item,
          trendingRank: idx + 1,
          badgePreset: 'homepage:most-starred'
        }));

      case 'homepage:fastest-growing':
        list.sort((a, b) => {
          const starsA = 'stars' in a ? (a.stars || 0) : 'likes' in a ? (a.likes || 0) : 0;
          const starsB = 'stars' in b ? (b.stars || 0) : 'likes' in b ? (b.likes || 0) : 0;
          const forksA = 'forks' in a ? (a.forks || 0) : 0;
          const forksB = 'forks' in b ? (b.forks || 0) : 0;
          const growthA = starsA + forksA * 3;
          const growthB = starsB + forksB * 3;
          return growthB - growthA;
        });
        return list.map((item, idx) => ({
          ...item,
          trendingRank: idx + 1,
          badgePreset: 'homepage:fastest-growing'
        }));

      case 'homepage:new':
        list.sort((a, b) => {
          const timeA = new Date((a as any).updatedAt || 0).getTime();
          const timeB = new Date((b as any).updatedAt || 0).getTime();
          return timeB - timeA;
        });
        return list.map((item, idx) => ({
          ...item,
          isNew: true,
          badgePreset: 'homepage:new'
        }));

      default:
        return list;
    }
  }

  /**
   * Clears or invalidates homepage KV cache entries
   */
  public clearCache() {
    this.kvStore.clear();
    if (typeof window !== 'undefined') {
      const keys = ['today', 'week', 'most-starred', 'fastest-growing', 'new'];
      keys.forEach((k) => localStorage.removeItem(`kv_hp_homepage:${k}`));
    }
  }
}

export const homepageKvService = new HomepageKVService();
