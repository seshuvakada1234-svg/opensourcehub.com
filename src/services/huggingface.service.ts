/**
 * Hugging Face API Service
 * Fetches models, downloads, likes, tags, pipeline type, license, and last modified timestamps.
 */

export interface HFModelInfo {
  id: string;
  author?: string;
  downloads: number;
  likes: number;
  tags: string[];
  pipeline_tag?: string;
  lastModified?: string;
  private?: boolean;
  gated?: boolean;
  library_name?: string;
  config?: any;
}

export class HuggingFaceService {
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'User-Agent': 'OpenSourceHub-Live-Data-Platform'
    };

    const token = typeof process !== 'undefined' ? process.env?.HUGGINGFACE_TOKEN : ((import.meta as any).env?.VITE_HUGGINGFACE_TOKEN || (import.meta as any).env?.HUGGINGFACE_TOKEN);
    if (token && typeof token === 'string' && token.trim() !== '' && token !== 'HUGGINGFACE_TOKEN=') {
      headers['Authorization'] = `Bearer ${token.trim()}`;
    }

    return headers;
  }

  /**
   * Search or fetch top models by downloads or query
   */
  async getTrendingModels(limit = 30): Promise<HFModelInfo[]> {
    try {
      const res = await fetch(`https://huggingface.co/api/models?sort=downloads&direction=-1&limit=${limit}&full=true`, {
        headers: this.getHeaders()
      });

      if (!res.ok) {
        if (res.status === 403 || res.status === 429) {
          console.warn('[HuggingFace API Rate Limited]');
        }
        return [];
      }

      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error('[HuggingFace Service Error] getTrendingModels:', err);
      return [];
    }
  }

  /**
   * Search Hugging Face models by keyword/query
   */
  async searchModels(query: string, limit = 20): Promise<HFModelInfo[]> {
    const url = `https://huggingface.co/api/models?search=${encodeURIComponent(query)}&sort=downloads&direction=-1&limit=${limit}&full=true`;
    try {
      const res = await fetch(url, {
        headers: this.getHeaders()
      });

      console.log(`[HuggingFace API Request] URL: ${url} | Status: ${res.status} ${res.statusText}`);

      if (!res.ok) {
        const errorText = await res.text().catch(() => '');
        console.error(`[HuggingFace API Error] Status: ${res.status} ${res.statusText} | URL: ${url} | Details: ${errorText}`);
        return [];
      }

      const data = await res.json();
      const models = Array.isArray(data) ? data : [];
      console.log(`[HuggingFace API] Returned ${models.length} models for query "${query}"`);

      if (models.length === 0) {
        console.log(`[HuggingFace API Zero Results] Request URL for manual testing: ${url}`);
      }

      return models;
    } catch (err) {
      console.error(`[HuggingFace API Exception] Error searching Hugging Face for URL ${url}:`, err);
      return [];
    }
  }

  /**
   * Fetch README / Model Card content for a Hugging Face model
   */
  async getModelCard(modelId: string): Promise<string | null> {
    try {
      const res = await fetch(`https://huggingface.co/${modelId}/raw/main/README.md`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return null;
      return await res.text();
    } catch (err) {
      console.error(`[HuggingFace Service Error] getModelCard (${modelId}):`, err);
      return null;
    }
  }

  /**
   * Fetch file list tree for a Hugging Face model
   */
  async getModelTree(modelId: string): Promise<any[]> {
    try {
      const res = await fetch(`https://huggingface.co/api/models/${modelId}/tree/main`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error(`[HuggingFace Service Error] getModelTree (${modelId}):`, err);
      return [];
    }
  }

  /**
   * Fetch specific model details by model ID (e.g. "deepseek-ai/DeepSeek-R1", "meta-llama/Llama-3.3-70B-Instruct")
   */
  async getModelDetails(modelId: string): Promise<HFModelInfo | null> {
    try {
      const res = await fetch(`https://huggingface.co/api/models/${modelId}`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.error(`[HuggingFace Service Error] getModelDetails (${modelId}):`, err);
      return null;
    }
  }
}

export const huggingFaceService = new HuggingFaceService();
