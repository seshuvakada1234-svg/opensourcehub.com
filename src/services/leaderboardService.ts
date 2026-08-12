import { LeaderboardModel } from '../types/leaderboard';

export interface LeaderboardFetchParams {
  modality?: string;
  category?: string;
  search?: string;
  openSourceFilter?: 'all' | 'open' | 'proprietary';
  limit?: number;
  organization?: string;
  refresh?: boolean;
}

export interface LeaderboardResponse {
  success: boolean;
  models: LeaderboardModel[];
  total: number;
  fromApi: boolean;
  error?: string;
}

export const leaderboardService = {
  async getModels(params: LeaderboardFetchParams = {}): Promise<LeaderboardResponse> {
    const {
      modality = 'llm',
      category = 'all',
      search = '',
      openSourceFilter = 'all',
      limit = 100,
      organization = '',
      refresh = false
    } = params;

    try {
      const queryParts: string[] = [];
      if (modality) queryParts.push(`modality=${encodeURIComponent(modality)}`);
      if (category && category !== 'all') queryParts.push(`category=${encodeURIComponent(category)}`);
      if (search) queryParts.push(`search=${encodeURIComponent(search)}`);
      if (openSourceFilter !== 'all') queryParts.push(`openSource=${encodeURIComponent(openSourceFilter)}`);
      if (limit) queryParts.push(`limit=${limit}`);
      if (organization) queryParts.push(`organization=${encodeURIComponent(organization)}`);
      if (refresh) queryParts.push(`refresh=true`);

      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      
      // Try /api/llm-leaderboard primary endpoint
      const response = await fetch(`/api/llm-leaderboard${queryString}`);

      if (response.ok) {
        const data = await response.json();
        if (data && data.success === true && Array.isArray(data.models)) {
          return {
            success: true,
            models: data.models,
            total: typeof data.total === 'number' ? data.total : data.models.length,
            fromApi: true
          };
        } else if (data && data.error) {
          return {
            success: false,
            models: [],
            total: 0,
            fromApi: false,
            error: data.error
          };
        }
      }
    } catch (err: any) {
      console.error('[LeaderboardService] ZeroEval API fetch error:', err);
    }

    // STRICT MANDATE: NO FALLBACK DATASET ALLOWED!
    return {
      success: false,
      models: [],
      total: 0,
      fromApi: false,
      error: 'Live LLM Stats data is temporarily unavailable'
    };
  }
};
