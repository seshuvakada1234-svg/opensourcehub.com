export type ItemType = 'model' | 'agent' | 'project' | 'company';

export interface ReviewItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export interface CommentItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
}

export interface ModelBenchmarks {
  mmlu?: number; // % score
  humanEval?: number; // % score
  gsm8k?: number; // % score
  math?: number; // % score
  arenaElo?: number; // Llama Arena Elo score
  speedTokensSec?: number; // avg tok/s
  reasoningScore?: number; // 0 - 100
  codingScore?: number; // 0 - 100
  visionScore?: number; // 0 - 100 or 0 for none
}

export interface LLMStatsModel {
  id: string;
  name: string;
  organization?: string;
  organizationId?: string;

  score?: number; // Normalized LLM Stats Score

  reasoning?: number;
  coding?: number;
  math?: number;
  research?: number;
  agent?: number;
  codeArena?: number;
  toolUse?: number;

  context?: number;
  parameters?: number;

  speed?: number; // Tokens / second (avg_throughput)
  latency?: number; // ms (avg_latency)
  ttft?: number; // ms (avg_ttft)
  failureRate?: number;

  inputPricePerMillion?: number;
  outputPricePerMillion?: number;

  license?: string;
  country?: string;
  tier?: 'pro' | 'lite' | string;
  isOpenWeight?: boolean;

  inputModalities?: string[];
  outputModalities?: string[];
  routingProviders?: string[];
  releaseDate?: string;
  description?: string;

  benchmarks?: Record<string, number | null>;

  source: 'LLM_STATS';
  sourceUrl?: string;
  retrievedAt: string;
}

export interface LLMStatsDebugInfo {
  apiStatus: 'connected' | 'cached' | 'error' | 'unauthorized' | 'rate_limited';
  httpStatus?: number;
  lastSyncTimestamp?: string;
  totalModelsReceived: number;
  modelsDisplayed: number;
  cacheStatus: 'fresh' | 'stale' | 'none';
  cacheTTLSeconds?: number;
  cachedAt?: string;
  responseFields: string[];
  error?: string | null;
  endpointUsed?: string;
}

export interface LLMStatsLeaderboardResponse {
  source: 'LLM_STATS';
  sourceUrl: string;
  retrievedAt: string;
  sourceUpdatedAt?: string;
  status: 'fresh' | 'cached' | 'stale' | 'error' | 'ok';
  totalModels: number;
  openModelsCount?: number;
  models: LLMStatsModel[];
  cached?: boolean;
  message?: string;
  error?: string | null;
  errorType?: 'auth' | 'forbidden' | 'rate_limit' | 'server' | 'network' | null;
  debug?: LLMStatsDebugInfo;
}

export interface ModelItem {
  id: string;
  type: 'model';
  name: string;
  slug: string;
  logo: string;
  isOpenSource: boolean;
  company: string;
  companyId: string;
  downloads: number;
  likes: number;
  stars?: number;
  forks?: number;
  source?: 'github' | 'huggingface';
  rank?: number;
  updatedAt: string;
  category: string; // e.g., 'LLM', 'Code Model', 'Vision LLM', 'Reasoning'
  description: string;
  fullDescription: string;
  contextLength: string; // e.g. '128k', '1M tokens', '32k'
  license: string; // e.g. 'Apache 2.0', 'MIT', 'Llama 3.3 Community', 'Proprietary'
  modelSizes: string[]; // e.g. ['1.5B', '7B', '14B', '32B', '70B', '671B']
  supportedLanguages: string[];
  supportsOllama: boolean;
  supportsLMStudio: boolean;
  supportsVLLM: boolean;
  supportsTransformers: boolean;
  benchmarks: ModelBenchmarks;
  llmStatsModel?: LLMStatsModel;
  installation: {
    python?: string;
    docker?: string;
    ollama?: string;
    vllm?: string;
  };
  repoUrl?: string;
  hfUrl?: string;
  websiteUrl?: string;
  alternatives?: string[]; // IDs or names of open source alternatives if closed source
  reviews: ReviewItem[];
  comments: CommentItem[];
  tags: string[];
  trendingRank?: number;
}

export interface AgentItem {
  id: string;
  type: 'agent';
  name: string;
  slug: string;
  logo: string;
  isOpenSource: boolean;
  company: string;
  companyId: string;
  stars: number;
  forks?: number;
  downloads: number;
  source?: 'github' | 'huggingface';
  rank?: number;
  license?: string;
  updatedAt: string;
  category: string; // e.g., 'Autonomous Coder', 'Multi-Agent', 'IDE Assistant', 'Browser Agent'
  description: string;
  fullDescription: string;
  framework: string; // e.g., 'Python / TypeScript', 'Rust', 'Go'
  supportedModels: string[]; // e.g., ['Claude 3.5 Sonnet', 'DeepSeek R1', 'GPT-4o', 'Ollama Local']
  installation: string;
  repoUrl?: string;
  websiteUrl?: string;
  docsUrl?: string;
  demoUrl?: string;
  screenshots: string[];
  videoUrl?: string;
  features: string[];
  alternatives?: string[];
  reviews: ReviewItem[];
  comments: CommentItem[];
  tags: string[];
  trendingRank?: number;
}

export interface ProjectItem {
  id: string;
  type: 'project';
  name: string;
  slug: string;
  logo: string;
  isOpenSource: boolean; // false for proprietary tools like Lovable
  company: string;
  companyId: string;
  stars: number;
  forks: number;
  source?: 'github' | 'huggingface';
  rank?: number;
  language: string;
  license: string;
  updatedAt: string;
  category: string; // e.g., 'Web Framework', 'AI Engine', 'Cloud & Infra', 'Dev Tools'
  description: string;
  fullDescription: string;
  contributorsCount?: number;
  latestRelease?: {
    version: string;
    date: string;
  };
  installation: string;
  repoUrl?: string;
  websiteUrl?: string;
  docsUrl?: string;
  readmeMarkdown?: string;
  alternatives?: string[];
  reviews: ReviewItem[];
  comments: CommentItem[];
  tags: string[];
  trendingRank?: number;
}

export interface CompanyItem {
  id: string;
  type: 'company';
  name: string;
  slug: string;
  logo: string;
  description: string;
  websiteUrl: string;
  githubUrl: string;
  location: string;
  verified: boolean;
  featuredProjectsCount: number;
  featuredModelsCount: number;
  featuredAgentsCount: number;
  totalStars: number;
  tags: string[];
}

export type AnyItem = ModelItem | AgentItem | ProjectItem | CompanyItem;

export interface UserUser {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: 'user' | 'admin';
  favorites: string[]; // Item IDs
  submittedProjectIds: string[];
}

export interface SubmissionItem {
  id: string;
  type: 'model' | 'agent' | 'project';
  name: string;
  description: string;
  category: string;
  company: string;
  repoUrl?: string;
  websiteUrl?: string;
  isOpenSource: boolean;
  submittedBy: string; // User email or ID
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface SearchFilterState {
  query: string;
  type: 'all' | 'model' | 'agent' | 'project' | 'company';
  category: string;
  company: string;
  isOpenSourceOnly: boolean;
  sortBy: 'trending' | 'stars' | 'downloads' | 'updated';
}

export interface AdminAnalytics {
  totalModels: number;
  totalAgents: number;
  totalProjects: number;
  totalCompanies: number;
  totalViews: number;
  pendingSubmissionsCount: number;
  lastSyncedAt: string;
}

export type TrendingPeriod = 'today' | 'week' | 'month';

export type TrendingCategory =
  | 'all'
  | 'ai-ml'
  | 'ai-agents'
  | 'llms'
  | 'coding'
  | 'web'
  | 'devtools'
  | 'mcp'
  | 'rag'
  | 'computer-vision'
  | 'image-gen'
  | 'video'
  | 'voice'
  | 'data'
  | 'infra'
  | 'security'
  | 'mobile'
  | 'other';

export type TrendingSortBy = 'trending' | 'stars' | 'forks' | 'updated' | 'created';

export interface TrendingRepo {
  id: number;
  name: string;
  fullName: string;
  owner: {
    login: string;
    avatarUrl: string;
    htmlUrl: string;
  };
  htmlUrl: string;
  description: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  language: string | null;
  languageColor?: string;
  topics: string[];
  license: {
    key: string;
    name: string;
    spdxId?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  homepage: string | null;
  defaultBranch: string;
  visibility: string;
  rank: number;
  starsGained?: number | null;
  starsGainedPeriod?: TrendingPeriod;
  hasHistoricalSnapshot?: boolean;
}

export interface TrendingStats {
  repositoriesTracked: number;
  updatedToday: number;
  topRepoName: string;
  topRepoStars: number;
  lastSyncedAt: string;
  isLiveData: boolean;
  rankingType: 'stars_gained' | 'active_velocity';
}

export interface TrendingResponse {
  success: boolean;
  rankingMode: 'stars_gained' | 'active_velocity';
  period: TrendingPeriod;
  category: TrendingCategory;
  sortBy: TrendingSortBy;
  query: string;
  total: number;
  items: TrendingRepo[];
  stats: TrendingStats;
  lastSyncedAt: string;
  isLiveData: boolean;
  fromCache: boolean;
  error?: string | null;
}
