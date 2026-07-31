import { githubService } from './github.service';
import { huggingFaceService } from './huggingface.service';
import { ollamaService } from './ollama.service';
import { dockerService } from './docker.service';
import { pypiService } from './pypi.service';
import { npmService } from './npm.service';
import { classifyItem } from './classifier';
import { kvSearchService } from './kvSearchService';
import { AnyItem, ModelItem, AgentItem, ProjectItem, CompanyItem } from '../types';
import { parseAndExpandQuery, calculateRelevanceScore, ExpandedQuery } from '../lib/searchUtils';

import { SEED_COMPANIES, SEED_ITEMS } from '../data/seedData';

export class DataSyncEngine {
  private items: AnyItem[] = [...SEED_ITEMS];
  private companies: CompanyItem[] = [...SEED_COMPANIES];
  private lastSyncedAt: string = new Date().toISOString();
  private isSyncing: boolean = false;

  constructor() {
    this.initializeStore();
  }

  public getItems(): AnyItem[] {
    return this.items;
  }

  public getCompanies(): CompanyItem[] {
    return this.companies;
  }

  public getLastSyncedAt(): string {
    return this.lastSyncedAt;
  }

  public isSyncInProgress(): boolean {
    return this.isSyncing;
  }

  /**
   * Perform live search across GitHub API and Hugging Face API dynamically with 24h Cloudflare KV Cache
   */
  public async searchLive(q: string): Promise<AnyItem[]> {
    if (!q || !q.trim()) {
      return this.items;
    }

    try {
      const res = await kvSearchService.searchWithKVCache(q);
      return res.items || [];
    } catch (err) {
      console.error(`[DataSyncEngine] Live search error for query "${q}":`, err);
      return [];
    }
  }

  /**
   * Initializes initial baseline state and triggers full sync
   */
  private initializeStore() {
    // Basic org metadata mapping
    this.companies = [
      {
        id: 'comp-google',
        type: 'company',
        name: 'Google',
        slug: 'google',
        logo: 'https://api.iconify.design/logos:google-icon.svg',
        description: 'Official Google repositories, Gemma models, Kubernetes, and Go.',
        websiteUrl: 'https://opensource.google',
        githubUrl: 'https://github.com/google',
        location: 'Mountain View, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Google', 'AI', 'Infrastructure']
      },
      {
        id: 'comp-meta',
        type: 'company',
        name: 'Meta',
        slug: 'meta',
        logo: 'https://api.iconify.design/logos:meta.svg',
        description: 'Official Meta repositories, Llama models, PyTorch, and React.',
        websiteUrl: 'https://opensource.fb.com',
        githubUrl: 'https://github.com/facebook',
        location: 'Menlo Park, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Meta', 'PyTorch', 'Llama', 'React']
      },
      {
        id: 'comp-microsoft',
        type: 'company',
        name: 'Microsoft',
        slug: 'microsoft',
        logo: 'https://api.iconify.design/logos:microsoft-icon.svg',
        description: 'Official Microsoft repositories, VS Code, TypeScript, Phi models, AutoGen.',
        websiteUrl: 'https://opensource.microsoft.com',
        githubUrl: 'https://github.com/microsoft',
        location: 'Redmond, WA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Microsoft', 'TypeScript', 'VS Code', 'Phi']
      },
      {
        id: 'comp-cloudflare',
        type: 'company',
        name: 'Cloudflare',
        slug: 'cloudflare',
        logo: 'https://api.iconify.design/logos:cloudflare.svg',
        description: 'Official Cloudflare repositories, Pingora, Workers, Wrangler.',
        websiteUrl: 'https://www.cloudflare.com',
        githubUrl: 'https://github.com/cloudflare',
        location: 'San Francisco, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Cloudflare', 'Rust', 'Networking', 'Edge']
      },
      {
        id: 'comp-nvidia',
        type: 'company',
        name: 'NVIDIA',
        slug: 'nvidia',
        logo: 'https://api.iconify.design/logos:nvidia.svg',
        description: 'Official NVIDIA repositories, TensorRT, CUDA, Megatron-LM.',
        websiteUrl: 'https://developer.nvidia.com',
        githubUrl: 'https://github.com/NVIDIA',
        location: 'Santa Clara, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['NVIDIA', 'CUDA', 'GPU', 'TensorRT']
      },
      {
        id: 'comp-apple',
        type: 'company',
        name: 'Apple',
        slug: 'apple',
        logo: 'https://api.iconify.design/logos:apple.svg',
        description: 'Official Apple repositories, MLX framework, Swift, FoundationDB.',
        websiteUrl: 'https://developer.apple.com',
        githubUrl: 'https://github.com/apple',
        location: 'Cupertino, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Apple', 'MLX', 'Swift']
      },
      {
        id: 'comp-openai',
        type: 'company',
        name: 'OpenAI',
        slug: 'openai',
        logo: 'https://api.iconify.design/logos:openai-icon.svg',
        description: 'Official OpenAI repositories, Whisper, Evals, Swarm, Triton.',
        websiteUrl: 'https://openai.com',
        githubUrl: 'https://github.com/openai',
        location: 'San Francisco, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['OpenAI', 'Whisper', 'Triton']
      },
      {
        id: 'comp-alibaba',
        type: 'company',
        name: 'Alibaba Cloud',
        slug: 'alibaba',
        logo: 'https://api.iconify.design/logos:alibaba.svg',
        description: 'Official Alibaba Cloud QwenLM repositories and Qwen 2.5 model series.',
        websiteUrl: 'https://github.com/QwenLM',
        githubUrl: 'https://github.com/QwenLM',
        location: 'Hangzhou, China',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Alibaba', 'Qwen', 'Multilingual']
      },
      {
        id: 'comp-deepseek',
        type: 'company',
        name: 'DeepSeek AI',
        slug: 'deepseek',
        logo: 'https://api.iconify.design/simple-icons:deepseek.svg',
        description: 'Official DeepSeek AI repositories, DeepSeek-R1, DeepSeek-V3.',
        websiteUrl: 'https://www.deepseek.com',
        githubUrl: 'https://github.com/deepseek-ai',
        location: 'Hangzhou, China',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['DeepSeek', 'Reasoning', 'MoE']
      },
      {
        id: 'comp-zhipu',
        type: 'company',
        name: 'Zhipu AI',
        slug: 'zhipu',
        logo: 'https://api.iconify.design/carbon:cognitive.svg',
        description: 'Official Zhipu AI THUDM repositories, GLM-4, CogVideoX.',
        websiteUrl: 'https://www.zhipuai.cn',
        githubUrl: 'https://github.com/THUDM',
        location: 'Beijing, China',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Zhipu', 'GLM-4', 'THUDM']
      },
      {
        id: 'comp-anthropic',
        type: 'company',
        name: 'Anthropic',
        slug: 'anthropic',
        logo: 'https://api.iconify.design/simple-icons:anthropic.svg',
        description: 'Official Anthropic repositories, Claude Code CLI, MCP, and Evals.',
        websiteUrl: 'https://www.anthropic.com',
        githubUrl: 'https://github.com/anthropics',
        location: 'San Francisco, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Anthropic', 'Claude', 'MCP']
      },
      {
        id: 'comp-mistral',
        type: 'company',
        name: 'Mistral AI',
        slug: 'mistral',
        logo: 'https://api.iconify.design/simple-icons:mistral.svg',
        description: 'Official Mistral AI repositories, Mistral Large, Mixtral MoE series.',
        websiteUrl: 'https://mistral.ai',
        githubUrl: 'https://github.com/mistralai',
        location: 'Paris, France',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['Mistral', 'Mixtral', 'MoE']
      },
      {
        id: 'comp-bytedance',
        type: 'company',
        name: 'ByteDance',
        slug: 'bytedance',
        logo: 'https://api.iconify.design/simple-icons:bytedance.svg',
        description: 'Official ByteDance repositories, MagicVideo, Doubao models, and audio tools.',
        websiteUrl: 'https://bytedance.com',
        githubUrl: 'https://github.com/bytedance',
        location: 'Beijing, China',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['ByteDance', 'Media', 'Video AI']
      },
      {
        id: 'comp-xai',
        type: 'company',
        name: 'xAI',
        slug: 'xai',
        logo: 'https://api.iconify.design/simple-icons:x.svg',
        description: 'Official xAI repositories, Grok open weights, and prompt evaluations.',
        websiteUrl: 'https://x.ai',
        githubUrl: 'https://github.com/xai-org',
        location: 'Palo Alto, CA',
        verified: true,
        featuredProjectsCount: 0,
        featuredModelsCount: 0,
        featuredAgentsCount: 0,
        totalStars: 0,
        tags: ['xAI', 'Grok', 'Open Weights']
      }
    ];

    // Trigger initial background sync
    this.syncAllData();
  }

  /**
   * Performs real synchronization with official external APIs
   */
  public async syncAllData(): Promise<{ success: boolean; itemCount: number; syncedAt: string }> {
    if (this.isSyncing) {
      return { success: true, itemCount: this.items.length, syncedAt: this.lastSyncedAt };
    }

    this.isSyncing = true;
    console.log('[DataSyncEngine] Starting full official API synchronization...');

    const newItems: AnyItem[] = [];

    try {
      // 1. Fetch GitHub Orgs & Repos
      const orgs = [
        { name: 'Google', org: 'google', compId: 'comp-google' },
        { name: 'Microsoft', org: 'microsoft', compId: 'comp-microsoft' },
        { name: 'Meta', org: 'facebook', compId: 'comp-meta' },
        { name: 'Cloudflare', org: 'cloudflare', compId: 'comp-cloudflare' },
        { name: 'NVIDIA', org: 'NVIDIA', compId: 'comp-nvidia' },
        { name: 'Apple', org: 'apple', compId: 'comp-apple' },
        { name: 'OpenAI', org: 'openai', compId: 'comp-openai' },
        { name: 'Alibaba Cloud', org: 'QwenLM', compId: 'comp-alibaba' },
        { name: 'DeepSeek AI', org: 'deepseek-ai', compId: 'comp-deepseek' },
        { name: 'Zhipu AI', org: 'THUDM', compId: 'comp-zhipu' },
        { name: 'Anthropic', org: 'anthropics', compId: 'comp-anthropic' },
        { name: 'Mistral AI', org: 'mistralai', compId: 'comp-mistral' }
      ];

      for (const targetOrg of orgs) {
        const repos = await githubService.getOrgRepositories(targetOrg.org, 6);
        let totalOrgStars = 0;

        for (const repo of repos) {
          totalOrgStars += repo.stargazers_count;
          const category = classifyItem(repo.name, repo.description || '', repo.topics, repo.topics);
          
          if (category === 'AI Models') {
            const modelItem: ModelItem = {
              id: `gh-${repo.id}`,
              type: 'model',
              name: repo.name,
              slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              logo: targetOrg.compId === 'comp-deepseek' ? 'https://api.iconify.design/simple-icons:deepseek.svg' : 'https://api.iconify.design/carbon:cube.svg',
              isOpenSource: true,
              company: targetOrg.name,
              companyId: targetOrg.compId,
              downloads: 0,
              likes: repo.stargazers_count,
              updatedAt: repo.updated_at || repo.pushed_at || new Date().toISOString(),
              category,
              description: repo.description || 'No official description available.',
              fullDescription: repo.description || 'No official description available.',
              contextLength: 'No official data available.',
              license: repo.license?.name || repo.license?.spdx_id || 'No official data available.',
              modelSizes: [],
              supportedLanguages: repo.language ? [repo.language] : [],
              supportsOllama: (repo.name || '').toLowerCase().includes('ollama') || (Array.isArray(repo.topics) && repo.topics.includes('ollama')),
              supportsLMStudio: false,
              supportsVLLM: Array.isArray(repo.topics) && repo.topics.includes('vllm'),
              supportsTransformers: Array.isArray(repo.topics) && repo.topics.includes('transformers'),
              benchmarks: {}, // No fake benchmark scores!
              installation: {
                python: repo.homepage || `git clone ${repo.html_url}`
              },
              repoUrl: repo.html_url,
              websiteUrl: repo.homepage || repo.html_url,
              reviews: [],
              comments: [],
              tags: repo.topics && repo.topics.length > 0 ? repo.topics : [category, targetOrg.name]
            };
            newItems.push(modelItem);
          } else if (category === 'AI Agents') {
            const agentItem: AgentItem = {
              id: `gh-${repo.id}`,
              type: 'agent',
              name: repo.name,
              slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              logo: 'https://api.iconify.design/carbon:bot.svg',
              isOpenSource: true,
              company: targetOrg.name,
              companyId: targetOrg.compId,
              stars: repo.stargazers_count,
              downloads: 0,
              updatedAt: repo.updated_at || repo.pushed_at || new Date().toISOString(),
              category,
              description: repo.description || 'No official description available.',
              fullDescription: repo.description || 'No official description available.',
              framework: repo.language || 'No official data available.',
              supportedModels: [],
              installation: `git clone ${repo.html_url}`,
              repoUrl: repo.html_url,
              websiteUrl: repo.homepage || repo.html_url,
              screenshots: [],
              features: repo.topics || [],
              reviews: [],
              comments: [],
              tags: repo.topics && repo.topics.length > 0 ? repo.topics : [category, targetOrg.name]
            };
            newItems.push(agentItem);
          } else {
            const projectItem: ProjectItem = {
              id: `gh-${repo.id}`,
              type: 'project',
              name: repo.name,
              slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              logo: 'https://api.iconify.design/carbon:code.svg',
              isOpenSource: true,
              company: targetOrg.name,
              companyId: targetOrg.compId,
              stars: repo.stargazers_count,
              forks: repo.forks_count,
              language: repo.language || 'No official data available.',
              license: repo.license?.name || repo.license?.spdx_id || 'No official data available.',
              updatedAt: repo.updated_at || repo.pushed_at || new Date().toISOString(),
              category,
              description: repo.description || 'No official description available.',
              fullDescription: repo.description || 'No official description available.',
              contributorsCount: 0,
              latestRelease: {
                version: 'No official release available.',
                date: repo.updated_at ? repo.updated_at.split('T')[0] : 'No official data available.'
              },
              installation: `git clone ${repo.html_url}`,
              repoUrl: repo.html_url,
              websiteUrl: repo.homepage || repo.html_url,
              reviews: [],
              comments: [],
              tags: repo.topics && repo.topics.length > 0 ? repo.topics : [category, targetOrg.name]
            };
            newItems.push(projectItem);
          }
        }

        // Update company stats with real metrics
        const comp = this.companies.find((c) => c.id === targetOrg.compId);
        if (comp) {
          comp.totalStars = totalOrgStars;
          comp.featuredProjectsCount = repos.length;
        }
      }

      // 2. Fetch Hugging Face Models
      const hfModels = await huggingFaceService.getTrendingModels(15);
      for (const hf of hfModels) {
        if (!hf.id) continue;
        const name = hf.id.split('/').pop() || hf.id;
        const author = hf.author || hf.id.split('/')[0] || 'Hugging Face Community';
        
        const modelItem: ModelItem = {
          id: `hf-${hf.id.replace(/[^a-zA-Z0-9]/g, '-')}`,
          type: 'model',
          name,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          logo: 'https://api.iconify.design/simple-icons:huggingface.svg',
          isOpenSource: !hf.private,
          company: author,
          companyId: `comp-${author.toLowerCase()}`,
          downloads: hf.downloads || 0,
          likes: hf.likes || 0,
          updatedAt: hf.lastModified || new Date().toISOString(),
          category: hf.pipeline_tag ? `HF: ${hf.pipeline_tag}` : 'AI Models',
          description: `Official Hugging Face model repository ${hf.id} with ${hf.downloads.toLocaleString()} downloads.`,
          fullDescription: `Official Hugging Face model repository ${hf.id}. Pipeline Tag: ${hf.pipeline_tag || 'N/A'}. Tags: ${hf.tags.join(', ')}.`,
          contextLength: 'No official data available.',
          license: hf.tags.find(t => t.startsWith('license:'))?.replace('license:', '') || 'No official data available.',
          modelSizes: [],
          supportedLanguages: [],
          supportsOllama: hf.tags.includes('ollama'),
          supportsLMStudio: false,
          supportsVLLM: false,
          supportsTransformers: true,
          benchmarks: {}, // No fake benchmark scores!
          installation: {
            python: `from transformers import AutoModelForCausalLM, AutoTokenizer\n\nmodel_id = "${hf.id}"\ntokenizer = AutoTokenizer.from_pretrained(model_id)\nmodel = AutoModelForCausalLM.from_pretrained(model_id)`
          },
          hfUrl: `https://huggingface.co/${hf.id}`,
          reviews: [],
          comments: [],
          tags: hf.tags || ['Hugging Face', 'AI Models']
        };

        // Avoid duplication if already added
        if (!newItems.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
          newItems.push(modelItem);
        }
      }

      // 3. Fetch Ollama Library Models
      const ollamaModels = await ollamaService.getAvailableModels();
      for (const ol of ollamaModels) {
        const modelItem: ModelItem = {
          id: `ollama-${ol.name}`,
          type: 'model',
          name: ol.name,
          slug: ol.name,
          logo: 'https://api.iconify.design/carbon:cube.svg',
          isOpenSource: true,
          company: 'Ollama Library',
          companyId: 'comp-ollama',
          downloads: 0,
          likes: 0,
          updatedAt: ol.updatedAt,
          category: 'AI Models',
          description: ol.description,
          fullDescription: `${ol.description} Available size tags: ${ol.sizes.join(', ')}.`,
          contextLength: 'No official data available.',
          license: 'No official data available.',
          modelSizes: ol.sizes,
          supportedLanguages: [],
          supportsOllama: true,
          supportsLMStudio: true,
          supportsVLLM: false,
          supportsTransformers: false,
          benchmarks: {},
          installation: {
            ollama: ol.installCommand
          },
          websiteUrl: ol.officialUrl,
          reviews: [],
          comments: [],
          tags: ['Ollama', 'Local Model', 'CLI']
        };

        if (!newItems.some((i) => i.name.toLowerCase() === ol.name.toLowerCase())) {
          newItems.push(modelItem);
        }
      }

      // 4. Fetch Docker Hub Images
      const dockerRepos = [
        { ns: 'vllm', repo: 'vllm-openai' },
        { ns: 'allhandsai', repo: 'openhands' },
        { ns: 'open-webui', repo: 'open-webui' },
        { ns: 'ollama', repo: 'ollama' }
      ];

      for (const dr of dockerRepos) {
        const dock = await dockerService.getImageDetails(dr.ns, dr.repo);
        if (dock) {
          const projectItem: ProjectItem = {
            id: `docker-${dock.name}`,
            type: 'project',
            name: dock.name,
            slug: dock.name.toLowerCase(),
            logo: 'https://api.iconify.design/logos:docker-icon.svg',
            isOpenSource: true,
            company: dock.namespace,
            companyId: `comp-${dock.namespace}`,
            stars: dock.starCount,
            forks: 0,
            language: 'Docker Container',
            license: 'Docker Hub Verified',
            updatedAt: dock.lastUpdated,
            category: 'Runtimes',
            description: dock.description || `Official Docker container image ${dr.ns}/${dr.repo}.`,
            fullDescription: `Official Docker container image ${dr.ns}/${dr.repo}. Total pulls: ${dock.pullCount.toLocaleString()}. Tags: ${dock.tags.join(', ')}.`,
            contributorsCount: 0,
            latestRelease: {
              version: dock.tags[0] || 'latest',
              date: dock.lastUpdated.split('T')[0]
            },
            installation: `docker pull ${dock.repository}`,
            websiteUrl: dock.hubUrl,
            reviews: [],
            comments: [],
            tags: ['Docker', 'Runtime', 'Container']
          };
          if (!newItems.some((i) => i.name.toLowerCase() === dock.name.toLowerCase())) {
            newItems.push(projectItem);
          }
        }
      }

      // 5. Fetch PyPI Packages
      const pypiPackages = ['torch', 'transformers', 'crewai', 'autogen-agentchat', 'vllm'];
      for (const pkgName of pypiPackages) {
        const py = await pypiService.getPackageInfo(pkgName);
        if (py) {
          const category = classifyItem(py.name, py.summary, [], []);
          const projectItem: ProjectItem = {
            id: `pypi-${py.name}`,
            type: 'project',
            name: py.name,
            slug: py.name.toLowerCase(),
            logo: 'https://api.iconify.design/logos:python.svg',
            isOpenSource: true,
            company: py.author || 'Python Ecosystem',
            companyId: 'comp-pypi',
            stars: 0,
            forks: 0,
            language: 'Python',
            license: py.license || 'No official data available.',
            updatedAt: py.releaseHistory[0]?.date || new Date().toISOString(),
            category,
            description: py.summary || `Official PyPI package ${py.name}`,
            fullDescription: py.summary,
            contributorsCount: 0,
            latestRelease: {
              version: py.version,
              date: py.releaseHistory[0]?.date?.split('T')[0] || new Date().toISOString().split('T')[0]
            },
            installation: `pip install ${py.name}`,
            websiteUrl: py.pypiUrl,
            reviews: [],
            comments: [],
            tags: ['PyPI', 'Python', category]
          };
          if (!newItems.some((i) => i.name.toLowerCase() === py.name.toLowerCase())) {
            newItems.push(projectItem);
          }
        }
      }

      // 6. Fetch npm Packages
      const npmPackages = ['react', '@anthropic-ai/claude-code', 'continue', 'typescript'];
      for (const pkgName of npmPackages) {
        const np = await npmService.getPackageInfo(pkgName);
        if (np) {
          const cleanName = np.name.split('/').pop() || np.name;
          const category = classifyItem(np.name, np.description, [], []);
          const projectItem: ProjectItem = {
            id: `npm-${cleanName}`,
            type: 'project',
            name: np.name,
            slug: cleanName.toLowerCase(),
            logo: 'https://api.iconify.design/logos:npm-icon.svg',
            isOpenSource: true,
            company: 'npm Registry',
            companyId: 'comp-npm',
            stars: 0,
            forks: 0,
            language: 'JavaScript / TypeScript',
            license: np.license || 'No official data available.',
            updatedAt: new Date().toISOString(),
            category,
            description: np.description || `Official npm package ${np.name}`,
            fullDescription: `${np.description}. Weekly downloads: ${np.weeklyDownloads.toLocaleString()}`,
            contributorsCount: 0,
            latestRelease: {
              version: np.version,
              date: new Date().toISOString().split('T')[0]
            },
            installation: `npm install ${np.name}`,
            websiteUrl: np.npmUrl,
            reviews: [],
            comments: [],
            tags: ['npm', 'JavaScript', 'TypeScript']
          };
          if (!newItems.some((i) => i.name.toLowerCase() === np.name.toLowerCase())) {
            newItems.push(projectItem);
          }
        }
      }

      // Update state with newly fetched official data
      if (newItems.length > 0) {
        this.items = newItems;
        this.lastSyncedAt = new Date().toISOString();
        console.log(`[DataSyncEngine] Successfully synchronized ${newItems.length} items from official APIs!`);
      } else {
        console.warn('[DataSyncEngine] Official API rate limit / offline fallback triggered: Keeping existing cache.');
      }
    } catch (err) {
      console.error('[DataSyncEngine] Sync error, using cached data:', err);
    } finally {
      this.isSyncing = false;
    }

    return { success: true, itemCount: this.items.length, syncedAt: this.lastSyncedAt };
  }
}

export const dataSyncEngine = new DataSyncEngine();
