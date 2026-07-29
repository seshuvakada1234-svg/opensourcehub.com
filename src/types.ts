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
