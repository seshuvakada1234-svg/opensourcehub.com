import { LeaderboardModel } from '../types/leaderboard';
import { LEADERBOARD_MODELS } from '../data/leaderboardData';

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
        if (data && Array.isArray(data.models) && data.models.length > 0) {
          return {
            models: data.models,
            total: data.total || data.models.length,
            fromApi: data.isLiveData === true
          };
        }
      }
    } catch (err) {
      console.error('[LeaderboardService] Live API fetch error:', err);
    }

    // Local filtering fallback on static LEADERBOARD_MODELS
    let filtered = [...LEADERBOARD_MODELS];

    if (modality && modality !== 'all') {
      filtered = filtered.filter(m => m.modality === modality);
    }

    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(s) ||
        m.provider.toLowerCase().includes(s) ||
        m.organization.name.toLowerCase().includes(s)
      );
    }

    if (openSourceFilter === 'open') {
      filtered = filtered.filter(m => m.isOpenSource);
    } else if (openSourceFilter === 'proprietary') {
      filtered = filtered.filter(m => !m.isOpenSource);
    }

    if (organization) {
      const o = organization.toLowerCase();
      filtered = filtered.filter(m =>
        m.organization.id.toLowerCase() === o ||
        m.organization.name.toLowerCase().includes(o)
      );
    }

    return {
      models: filtered.slice(0, limit),
      total: filtered.length,
      fromApi: false
    };
  }
};


