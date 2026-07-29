import { AnyItem, ModelItem, AgentItem, ProjectItem, CompanyItem, SubmissionItem, ReviewItem, CommentItem } from '../types';

export const apiClient = {
  async search(params: {
    q?: string;
    type?: string;
    category?: string;
    company?: string;
    isOpenSourceOnly?: boolean;
    sortBy?: string;
  }): Promise<{ total: number; items: AnyItem[]; isLiveData?: boolean; fromCache?: boolean; isRateLimited?: boolean; lastSyncedAt?: string }> {
    try {
      const query = new URLSearchParams();
      if (params.q) query.set('q', params.q);
      if (params.type) query.set('type', params.type);
      if (params.category) query.set('category', params.category);
      if (params.company) query.set('company', params.company);
      if (params.isOpenSourceOnly) query.set('isOpenSourceOnly', 'true');
      if (params.sortBy) query.set('sortBy', params.sortBy);

      const res = await fetch(`/api/search?${query.toString()}`);
      if (!res.ok) throw new Error('Failed to search');
      return await res.json();
    } catch (e) {
      console.warn('API fetch fallback to search', e);
      return { total: 0, items: [] };
    }
  },

  async getModel(idOrSlug: string): Promise<ModelItem> {
    const res = await fetch(`/api/models/${idOrSlug}`);
    if (!res.ok) throw new Error('Model not found');
    return await res.json();
  },

  async getAgent(idOrSlug: string): Promise<AgentItem> {
    const res = await fetch(`/api/agents/${idOrSlug}`);
    if (!res.ok) throw new Error('Agent not found');
    return await res.json();
  },

  async getProject(idOrSlug: string): Promise<ProjectItem> {
    const res = await fetch(`/api/projects/${idOrSlug}`);
    if (!res.ok) throw new Error('Project not found');
    return await res.json();
  },

  async getCompany(idOrSlug: string): Promise<{
    company: CompanyItem;
    models: ModelItem[];
    agents: AgentItem[];
    projects: ProjectItem[];
  }> {
    const res = await fetch(`/api/companies/${idOrSlug}`);
    if (!res.ok) throw new Error('Company not found');
    return await res.json();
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
    const res = await fetch('/api/agent-categories');
    if (!res.ok) throw new Error('Failed to fetch categories');
    return await res.json();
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

    const res = await fetch(`/api/agents/category?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch category agents');
    return await res.json();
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
    const res = await fetch(`/api/details/github?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`);
    if (!res.ok) throw new Error('Failed to load GitHub details');
    return await res.json();
  },

  async getHuggingFaceDetails(modelId: string) {
    const res = await fetch(`/api/details/huggingface?modelId=${encodeURIComponent(modelId)}`);
    if (!res.ok) throw new Error('Failed to load Hugging Face details');
    return await res.json();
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
  }
};
