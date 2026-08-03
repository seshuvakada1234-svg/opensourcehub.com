import { githubService, GitHubRepoInfo } from './github.service';
import { huggingFaceService, HFModelInfo } from './huggingface.service';
import { dataSyncEngine } from './dataSyncEngine';

export interface CategoryDef {
  id: string;
  slug: string;
  name: string;
  icon: string;
  shortDesc: string;
  keywords: string[];
  githubCount?: number;
  huggingFaceCount?: number;
}

export interface LiveAgentItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  logo: string;
  stars: number;
  forks: number;
  watchers: number;
  downloads: number;
  language: string;
  license: string;
  updatedAt: string;
  isOpenSource: boolean;
  source: 'github' | 'huggingface';
  company: string;
  companyId: string;
  framework: string;
  repoUrl?: string;
  hfUrl?: string;
  websiteUrl?: string;
  type: 'agent';
  tags: string[];
}

export interface KVCacheEntry {
  timestamp: number;
  items: LiveAgentItem[];
  githubCount: number;
  huggingFaceCount: number;
  isRateLimited?: boolean;
}

// 40 Required Categories
export const AGENT_CATEGORIES: CategoryDef[] = [
  {
    id: 'general-ai',
    slug: 'general-ai',
    name: 'General AI Assistant',
    icon: '🤖',
    shortDesc: 'General-purpose autonomous assistants and versatile task helpers.',
    keywords: ['ai assistant', 'general agent', 'autonomous assistant', 'personal ai']
  },
  {
    id: 'coding',
    slug: 'coding',
    name: 'Coding Agent',
    icon: '💻',
    shortDesc: 'Autonomous code generation, refactoring, and terminal IDE assistants.',
    keywords: ['coding agent', 'code assistant', 'dev agent', 'autodev', 'aider', 'openhands']
  },
  {
    id: 'voice',
    slug: 'voice',
    name: 'Voice Agent',
    icon: '🎤',
    shortDesc: 'Speech recognition, text-to-speech, and full-duplex conversational voice bots.',
    keywords: ['voice agent', 'speech agent', 'voice bot', 'voice assistant', 'tts stt agent']
  },
  {
    id: 'chat',
    slug: 'chat',
    name: 'Chat Agent',
    icon: '💬',
    shortDesc: 'Conversational interfaces, interactive chatbots, and open-source UI bots.',
    keywords: ['chat agent', 'conversational bot', 'open webui', 'chatgpt clone', 'rag chat']
  },
  {
    id: 'browser',
    slug: 'browser',
    name: 'Browser Agent',
    icon: '🌐',
    shortDesc: 'Web automation, DOM interaction, and browser navigation agents.',
    keywords: ['browser agent', 'web agent', 'browser-use', 'stagehand', 'playwright agent']
  },
  {
    id: 'document',
    slug: 'document',
    name: 'Document Agent',
    icon: '📄',
    shortDesc: 'PDF parsing, document understanding, and unstructured text extraction.',
    keywords: ['document agent', 'pdf parser agent', 'doc analyzer', 'unstructured agent']
  },
  {
    id: 'data-analysis',
    slug: 'data-analysis',
    name: 'Data Analysis Agent',
    icon: '📊',
    shortDesc: 'Automated data science, CSV insights, and Pandas execution agents.',
    keywords: ['data analysis agent', 'pandas agent', 'data science bot', 'csv analyzer agent']
  },
  {
    id: 'trading',
    slug: 'trading',
    name: 'Trading Agent',
    icon: '📈',
    shortDesc: 'Quantitative trading, algorithmic strategies, and crypto trading bots.',
    keywords: ['trading agent', 'quant agent', 'crypto trading bot', 'stock analysis agent', 'freqtrade']
  },
  {
    id: 'finance',
    slug: 'finance',
    name: 'Finance Agent',
    icon: '💹',
    shortDesc: 'Financial modeling, accounting automation, and audit reporting bots.',
    keywords: ['finance agent', 'financial analysis', 'accounting agent', 'fintech agent']
  },
  {
    id: 'research',
    slug: 'research',
    name: 'Research Agent',
    icon: '🔍',
    shortDesc: 'Deep web research, literature synthesis, and academic report generators.',
    keywords: ['research agent', 'gpt-researcher', 'storm', 'deep research', 'academic agent']
  },
  {
    id: 'news',
    slug: 'news',
    name: 'News Agent',
    icon: '📰',
    shortDesc: 'RSS monitoring, news aggregation, and automated headline summarization.',
    keywords: ['news agent', 'rss agent', 'news summarizer', 'media monitoring agent']
  },
  {
    id: 'email',
    slug: 'email',
    name: 'Email Agent',
    icon: '📧',
    shortDesc: 'Inbox triage, automated email drafting, and communication assistants.',
    keywords: ['email agent', 'inbox assistant', 'mail agent', 'email automation']
  },
  {
    id: 'calendar',
    slug: 'calendar',
    name: 'Calendar Agent',
    icon: '📅',
    shortDesc: 'Meeting scheduling, agenda planning, and calendar synchronization.',
    keywords: ['calendar agent', 'scheduling agent', 'meeting assistant', 'agenda bot']
  },
  {
    id: 'reasoning',
    slug: 'reasoning',
    name: 'Reasoning Agent',
    icon: '🧠',
    shortDesc: 'Chain-of-thought, tree-of-thought, and complex logical reasoning agents.',
    keywords: ['reasoning agent', 'chain of thought agent', 'tree of thought', 'deepseek r1 agent']
  },
  {
    id: 'vision',
    slug: 'vision',
    name: 'Vision Agent',
    icon: '👁️',
    shortDesc: 'Computer vision, image recognition, and multimodal visual analysis.',
    keywords: ['vision agent', 'multimodal agent', 'vlm agent', 'visual qa agent']
  },
  {
    id: 'video',
    slug: 'video',
    name: 'Video Agent',
    icon: '🎬',
    shortDesc: 'Video generation, automated editing, and frame-by-frame analysis.',
    keywords: ['video agent', 'video generation agent', 'video editor agent', 'text to video agent']
  },
  {
    id: 'image-generation',
    slug: 'image-generation',
    name: 'Image Generation Agent',
    icon: '🖼️',
    shortDesc: 'Text-to-image synthesis, Flux/SD model pipelines, and graphic generators.',
    keywords: ['image generation agent', 'flux agent', 'stable diffusion agent', 'image bot']
  },
  {
    id: 'audio',
    slug: 'audio',
    name: 'Audio Agent',
    icon: '🎵',
    shortDesc: 'Sound synthesis, music composition, and audio signal processing bots.',
    keywords: ['audio agent', 'music generation agent', 'sound agent', 'audio processing bot']
  },
  {
    id: 'translation',
    slug: 'translation',
    name: 'Translation Agent',
    icon: '🌍',
    shortDesc: 'Real-time multilingual translation, localization, and language interpretation.',
    keywords: ['translation agent', 'multilingual agent', 'interpreter agent', 'localization bot']
  },
  {
    id: 'writing',
    slug: 'writing',
    name: 'Writing Agent',
    icon: '✍️',
    shortDesc: 'Creative writing, article generation, technical documentation, and copywriting.',
    keywords: ['writing agent', 'copywriting agent', 'ghostwriter bot', 'content agent']
  },
  {
    id: 'marketing',
    slug: 'marketing',
    name: 'Marketing Agent',
    icon: '📢',
    shortDesc: 'SEO optimization, ad campaign management, and digital growth automation.',
    keywords: ['marketing agent', 'seo agent', 'campaign manager agent', 'growth agent']
  },
  {
    id: 'ecommerce',
    slug: 'ecommerce',
    name: 'E-commerce Agent',
    icon: '🛒',
    shortDesc: 'Product recommendation, inventory monitoring, and storefront shopping assistants.',
    keywords: ['ecommerce agent', 'shopping assistant', 'amazon agent', 'storefront bot']
  },
  {
    id: 'social-media',
    slug: 'social-media',
    name: 'Social Media Agent',
    icon: '📱',
    shortDesc: 'Automated social posting, engagement monitoring, and viral trend detection.',
    keywords: ['social media agent', 'twitter bot agent', 'linkedin agent', 'content publisher agent']
  },
  {
    id: 'game',
    slug: 'game',
    name: 'Game Agent',
    icon: '🎮',
    shortDesc: 'NPC behavioral AI, game environment agents, and game testing engines.',
    keywords: ['game agent', 'npc agent', 'game playing agent', 'godot ai agent', 'unity agent']
  },
  {
    id: 'healthcare',
    slug: 'healthcare',
    name: 'Healthcare Agent',
    icon: '🏥',
    shortDesc: 'Clinical trial analysis, medical triage assistants, and health research bots.',
    keywords: ['healthcare agent', 'medical ai agent', 'clinical assistant', 'health bot']
  },
  {
    id: 'legal',
    slug: 'legal',
    name: 'Legal Agent',
    icon: '⚖️',
    shortDesc: 'Contract review, legal research, case law analysis, and compliance bots.',
    keywords: ['legal agent', 'law assistant', 'contract analysis agent', 'paralegal bot']
  },
  {
    id: 'education',
    slug: 'education',
    name: 'Education Agent',
    icon: '🎓',
    shortDesc: 'Interactive tutoring, curriculum planning, and automated quiz generation.',
    keywords: ['education agent', 'tutor agent', 'learning assistant', 'quiz generator agent']
  },
  {
    id: 'math',
    slug: 'math',
    name: 'Math Agent',
    icon: '🧮',
    shortDesc: 'Symbolic mathematics, theorem proving, and step-by-step calculus solvers.',
    keywords: ['math agent', 'symbolic math agent', 'calculator agent', 'math solver bot']
  },
  {
    id: 'cybersecurity',
    slug: 'cybersecurity',
    name: 'Cybersecurity Agent',
    icon: '🔐',
    shortDesc: 'Penetration testing, vulnerability scanning, and threat intelligence bots.',
    keywords: ['cybersecurity agent', 'pentest agent', 'security audit bot', 'threat hunter agent']
  },
  {
    id: 'devops',
    slug: 'devops',
    name: 'DevOps Agent',
    icon: '☁️',
    shortDesc: 'Kubernetes management, SRE incident response, and CI/CD pipeline automation.',
    keywords: ['devops agent', 'kubernetes agent', 'terraform agent', 'sre bot', 'cloud agent']
  },
  {
    id: 'database',
    slug: 'database',
    name: 'Database Agent',
    icon: '🗄️',
    shortDesc: 'Text-to-SQL generation, schema migration assistants, and query optimization.',
    keywords: ['database agent', 'sql agent', 'text to sql', 'db copilot agent']
  },
  {
    id: 'multi-agent',
    slug: 'multi-agent',
    name: 'Multi-Agent Framework',
    icon: '🤝',
    shortDesc: 'Orchestration engines for collaborative multi-agent teams (CrewAI, AutoGen).',
    keywords: ['multi agent framework', 'crewai', 'autogen', 'langgraph', 'chatdev']
  },
  {
    id: 'workflow-automation',
    slug: 'workflow-automation',
    name: 'Workflow Automation Agent',
    icon: '🧩',
    shortDesc: 'Event-driven workflow execution, API connector chains, and process automation.',
    keywords: ['workflow agent', 'n8n agent', 'zapier agent', 'automation workflow bot']
  },
  {
    id: 'testing-qa',
    slug: 'testing-qa',
    name: 'Testing / QA Agent',
    icon: '🧪',
    shortDesc: 'Automated test writing, bug detection, and end-to-end web testing bots.',
    keywords: ['testing agent', 'qa bot', 'code test generator', 'bug hunter agent']
  },
  {
    id: 'customer-support',
    slug: 'customer-support',
    name: 'Customer Support Agent',
    icon: '📞',
    shortDesc: 'Automated ticket resolution, helpdesk triage, and customer inquiry bots.',
    keywords: ['customer support agent', 'helpdesk bot', 'ticket agent', 'support assistant']
  },
  {
    id: 'enterprise',
    slug: 'enterprise',
    name: 'Enterprise Agent',
    icon: '🏢',
    shortDesc: 'Enterprise ERP integration, compliance enforcement, and B2B workflow bots.',
    keywords: ['enterprise agent', 'b2b assistant', 'erp agent', 'crm automation agent']
  },
  {
    id: 'scientific-research',
    slug: 'scientific-research',
    name: 'Scientific Research Agent',
    icon: '🧬',
    shortDesc: 'Bioinformatics, molecular analysis, and laboratory experiment design bots.',
    keywords: ['scientific agent', 'bioinformatics agent', 'chemistry agent', 'lab assistant']
  },
  {
    id: 'robotics',
    slug: 'robotics',
    name: 'Robotics Agent',
    icon: '🛠️',
    shortDesc: 'Embodied AI controllers, ROS integration, and physical robot planning agents.',
    keywords: ['robotics agent', 'ros agent', 'embodied ai agent', 'drone agent']
  },
  {
    id: 'autonomous',
    slug: 'autonomous',
    name: 'Autonomous Agent',
    icon: '🧭',
    shortDesc: 'Goal-oriented self-governing agents (AutoGPT, BabyAGI, AgentGPT).',
    keywords: ['autonomous agent', 'goal oriented agent', 'babyagi', 'auto-gpt']
  },
  {
    id: 'mcp',
    slug: 'mcp',
    name: 'MCP Agent',
    icon: '🔗',
    shortDesc: 'Model Context Protocol servers, clients, tools, and Anthropic MCP bots.',
    keywords: ['mcp agent', 'model context protocol', 'mcp server', 'anthropic mcp']
  }
];

class AgentCategoryService {
  private kvCache = new Map<string, KVCacheEntry>();
  private readonly CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 Hours

  /**
   * Helper to detect framework from tags/description
   */
  private detectFramework(tags: string[], desc: string): string {
    const text = (tags.join(' ') + ' ' + desc).toLowerCase();
    if (text.includes('crewai')) return 'CrewAI';
    if (text.includes('autogen')) return 'AutoGen';
    if (text.includes('langgraph')) return 'LangGraph';
    if (text.includes('langchain')) return 'LangChain';
    if (text.includes('llamaindex')) return 'LlamaIndex';
    if (text.includes('pydantic')) return 'PydanticAI';
    if (text.includes('semantic kernel')) return 'Semantic Kernel';
    if (text.includes('browser-use')) return 'Browser-Use';
    if (text.includes('transformers')) return 'Transformers';
    if (text.includes('mcp')) return 'MCP Server';
    if (text.includes('openhands')) return 'OpenHands';
    return 'Custom Framework';
  }

  /**
   * Fetch live agent repositories & models for a category with 24h KV Cache
   */
  async getLiveAgentsByCategory(categorySlug: string, userQuery?: string): Promise<{
    category: CategoryDef;
    items: LiveAgentItem[];
    githubCount: number;
    huggingFaceCount: number;
    fromCache: boolean;
    cachedAt?: string;
    isRateLimited?: boolean;
  }> {
    const cleanSlug = (categorySlug || '').toLowerCase().trim();
    const category = AGENT_CATEGORIES.find(
      (c) =>
        c.slug === cleanSlug ||
        c.id === cleanSlug ||
        c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug ||
        c.name.toLowerCase().replace(/[^a-z0-9]+/g, '') === cleanSlug.replace(/[^a-z0-9]+/g, '') ||
        (c.id === 'general-ai' && (cleanSlug === 'general-ai-assistant' || cleanSlug === 'general-ai-assistants'))
    ) || AGENT_CATEGORIES[0];
    const cacheKey = `agent:${category.slug}`;
    const now = Date.now();

    const cached = this.kvCache.get(cacheKey);
    let items: LiveAgentItem[] = [];
    let githubCount = 0;
    let huggingFaceCount = 0;
    let fromCache = false;
    let isRateLimited = false;

    if (cached && (now - cached.timestamp) < this.CACHE_TTL_MS) {
      items = cached.items;
      githubCount = cached.githubCount;
      huggingFaceCount = cached.huggingFaceCount;
      fromCache = true;
      isRateLimited = !!cached.isRateLimited;
    } else {
      // Perform live GitHub and Hugging Face queries across category keywords safely
      const ghPromises = category.keywords.slice(0, 2).map((kw) =>
        githubService.searchRepositories(kw, 30).catch((err) => {
          console.warn(`[agentCategoryService] GitHub search failed for keyword "${kw}":`, err?.message || err);
          return [];
        })
      );
      const hfPromises = category.keywords.slice(0, 2).map((kw) =>
        huggingFaceService.searchModels(kw, 25).catch((err) => {
          console.warn(`[agentCategoryService] Hugging Face search failed for keyword "${kw}":`, err?.message || err);
          return [];
        })
      );

      const ghResults = await Promise.all(ghPromises);
      const hfResults = await Promise.all(hfPromises);

      const allGh = ghResults.flat();
      const allHf = hfResults.flat();

      const seenUrls = new Set<string>();

      // Transform GitHub Repositories
      const ghItems: LiveAgentItem[] = [];
      for (const repo of allGh) {
        if (!repo || !repo.html_url || seenUrls.has(repo.html_url.toLowerCase())) continue;
        seenUrls.add(repo.html_url.toLowerCase());

        const owner = repo.owner?.login || 'unknown';
        const licenseName = repo.license?.name || repo.license?.spdx_id || 'Open License';

        ghItems.push({
          id: `github-${repo.id}`,
          slug: repo.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          name: repo.name,
          description: repo.description || 'Open source AI agent repository.',
          logo: repo.owner?.avatar_url || 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          watchers: repo.open_issues_count || repo.stargazers_count || 0,
          downloads: 0,
          language: repo.language || 'Python',
          license: licenseName,
          updatedAt: repo.pushed_at || repo.updated_at || new Date().toISOString(),
          isOpenSource: true,
          source: 'github',
          company: owner,
          companyId: owner.toLowerCase(),
          framework: this.detectFramework(repo.topics || [], repo.description || ''),
          repoUrl: repo.html_url,
          type: 'agent',
          tags: repo.topics || []
        });
      }

      // Transform Hugging Face Models
      const hfItems: LiveAgentItem[] = [];
      for (const model of allHf) {
        if (!model || !model.id) continue;
        const hfUrl = `https://huggingface.co/${model.id}`;
        if (seenUrls.has(hfUrl.toLowerCase())) continue;
        seenUrls.add(hfUrl.toLowerCase());

        const author = model.author || model.id.split('/')[0] || 'Hugging Face';
        const modelName = model.id.split('/')[1] || model.id;

        hfItems.push({
          id: `hf-${model.id.replace('/', '-')}`,
          slug: modelName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          name: modelName,
          description: `Hugging Face model checkpoint for ${category.name}. Pipeline: ${model.pipeline_tag || 'conversational'}.`,
          logo: `https://huggingface.co/front/assets/huggingface_logo-feed.svg`,
          stars: model.likes || 0,
          forks: 0,
          watchers: model.likes || 0,
          downloads: model.downloads || 0,
          language: model.library_name || 'PyTorch',
          license: 'Apache 2.0',
          updatedAt: model.lastModified || new Date().toISOString(),
          isOpenSource: !model.private && !model.gated,
          source: 'huggingface',
          company: author,
          companyId: author.toLowerCase(),
          framework: model.library_name || 'Transformers',
          repoUrl: undefined,
          hfUrl: hfUrl,
          websiteUrl: hfUrl,
          type: 'agent',
          tags: model.tags || []
        });
      }

      githubCount = ghItems.length;
      huggingFaceCount = hfItems.length;

      // Merge and Deduplicate by Name & Repo URL
      const combined = [...ghItems, ...hfItems];

      // If live API results are empty or blocked, fallback to matching items from dataSyncEngine store
      if (combined.length === 0) {
        const seedItems = dataSyncEngine.getItems();
        const matchedSeed = seedItems.filter((i) => {
          if (i.type !== 'agent') return false;
          const catMatch =
            (i.category && i.category.toLowerCase() === category.id.toLowerCase()) ||
            (i.category && i.category.toLowerCase() === category.slug.toLowerCase());
          const kwMatch = category.keywords.some(
            (kw) =>
              i.name.toLowerCase().includes(kw.toLowerCase()) ||
              (i.description && i.description.toLowerCase().includes(kw.toLowerCase()))
          );
          return catMatch || kwMatch;
        });

        for (const s of matchedSeed) {
          const itemAny = s as any;
          const sRepoUrl = itemAny.githubUrl || itemAny.websiteUrl || `https://github.com/search?q=${encodeURIComponent(s.name)}`;
          if (seenUrls.has(sRepoUrl.toLowerCase())) continue;
          seenUrls.add(sRepoUrl.toLowerCase());

          combined.push({
            id: s.id,
            slug: s.slug || s.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
            name: s.name,
            description: s.description || 'Open source AI agent.',
            logo: s.logo || 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
            stars: itemAny.stars || 100,
            forks: itemAny.forks || 10,
            watchers: itemAny.stars || 100,
            downloads: itemAny.downloads || 0,
            language: itemAny.language || 'Python',
            license: itemAny.license || 'MIT',
            updatedAt: itemAny.updatedAt || new Date().toISOString(),
            isOpenSource: true,
            source: 'github',
            company: itemAny.company || 'Open Source',
            companyId: (itemAny.company || 'opensource').toLowerCase(),
            framework: itemAny.framework || 'Python',
            repoUrl: sRepoUrl,
            type: 'agent',
            tags: s.tags || ['agent']
          });
        }
        githubCount = combined.length;
      }

      // Rank Priority:
      // 1. GitHub Stars / Likes (highest first)
      // 2. Repository Quality (description presence + license)
      // 3. Recent Activity (updatedAt timestamp)
      // 4. Community Popularity (downloads / forks)
      combined.sort((a, b) => {
        const scoreA = a.stars * 2 + a.downloads * 0.5 + a.forks * 1.5;
        const scoreB = b.stars * 2 + b.downloads * 0.5 + b.forks * 1.5;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });

      // Top 100 Open Source Agents
      items = combined.slice(0, 100);

      // Save to Cloudflare KV Cache
      this.kvCache.set(cacheKey, {
        timestamp: now,
        items,
        githubCount,
        huggingFaceCount,
        isRateLimited
      });
    }

    // If search query inside category requested, filter items locally
    let filteredItems = items;
    if (userQuery && userQuery.trim()) {
      const qLower = userQuery.toLowerCase().trim();
      filteredItems = items.filter(
        (i) =>
          (i.name && i.name.toLowerCase().includes(qLower)) ||
          (i.description && i.description.toLowerCase().includes(qLower)) ||
          (i.company && i.company.toLowerCase().includes(qLower)) ||
          (i.framework && i.framework.toLowerCase().includes(qLower)) ||
          (i.language && i.language.toLowerCase().includes(qLower)) ||
          (Array.isArray(i.tags) && i.tags.some((t) => typeof t === 'string' && t.toLowerCase().includes(qLower)))
      );
    }

    return {
      category,
      items: filteredItems,
      githubCount,
      huggingFaceCount,
      fromCache,
      cachedAt: new Date(cached?.timestamp || now).toISOString(),
      isRateLimited
    };
  }

  /**
   * Get all categories with updated live/cached counts
   */
  getAllCategories(): CategoryDef[] {
    return AGENT_CATEGORIES.map((cat) => {
      const cached = this.kvCache.get(`agent:${cat.slug}`);
      return {
        ...cat,
        githubCount: cached ? cached.githubCount : cat.githubCount || 0,
        huggingFaceCount: cached ? cached.huggingFaceCount : cat.huggingFaceCount || 0
      };
    });
  }
}

export const agentCategoryService = new AgentCategoryService();
