import { LeaderboardModel } from '../types/leaderboard';

export interface LeaderboardFetchParams {
  modality?: string;
  category?: string;
  search?: string;
  openSourceFilter?: 'all' | 'open' | 'proprietary';
  limit?: number;
  organization?: string;
}

export const leaderboardService = {
  async getModels(params: LeaderboardFetchParams = {}): Promise<{
    models: LeaderboardModel[];
    total: number;
    fromApi: boolean;
  }> {
    const {
      modality = 'llm',
      category = 'all',
      search = '',
      openSourceFilter = 'all',
      limit = 100,
      organization = ''
    } = params;

    try {
      const queryParts: string[] = [];
      if (modality) queryParts.push(`modality=${encodeURIComponent(modality)}`);
      if (category && category !== 'all') queryParts.push(`category=${encodeURIComponent(category)}`);
      if (search) queryParts.push(`search=${encodeURIComponent(search)}`);
      if (openSourceFilter !== 'all') queryParts.push(`openSource=${encodeURIComponent(openSourceFilter)}`);
      if (limit) queryParts.push(`limit=${limit}`);
      if (organization) queryParts.push(`organization=${encodeURIComponent(organization)}`);

      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await fetch(`/api/stats/v1/models${queryString}`);

      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data.models)) {
          return {
            models: data.models,
            total: data.total || data.models.length,
            fromApi: true
          };
        }
      }
    } catch (err) {
      console.error('[LeaderboardService] Live API fetch error:', err);
    }

    return {
      models: [],
      total: 0,
      fromApi: true
    };
  }
};

