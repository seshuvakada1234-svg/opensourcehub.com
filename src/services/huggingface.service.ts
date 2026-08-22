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

  private async fetchHF(url: string): Promise<Response> {
    const headers = this.getHeaders();
    const hasToken = Boolean(headers['Authorization']);
    
    try {
      const res = await fetch(url, { headers });
      
      if (!res.ok) {
        // Gated, restricted, or not found are normal Hugging Face API conditions
        if (res.status === 401 || res.status === 403) {
          console.warn(`[HuggingFace Gated Model] Access restricted for ${url} (Status: ${res.status}). TokenAttached: ${hasToken}`);
        } else if (res.status === 404) {
          console.log(`[HuggingFace Not Found] URL: ${url} (Status: 404)`);
        } else {
          const errorText = await res.text().catch(() => '');
          console.warn(`[HuggingFace API Response] Status: ${res.status} ${res.statusText} | URL: ${url} | Details: ${errorText.slice(0, 150)}`);
        }
      }
      return res;
    } catch (err: any) {
      console.warn(`[HuggingFace Network Warning] URL: ${url} | Error: ${err?.message || err}`);
      throw err;
    }
  }

  /**
   * Search or fetch top models by downloads or query
   */
  async getTrendingModels(limit = 30): Promise<HFModelInfo[]> {
    try {
      const res = await this.fetchHF(`https://huggingface.co/api/models?sort=downloads&direction=-1&limit=${limit}&full=true`);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error('[HuggingFace Service Error] getTrendingModels:', err);
      return [];
    }
  }

  /**
   * Search Hugging Face models by keyword/query with multi-endpoint fallback
   */
  async searchModels(query: string, limit = 40): Promise<HFModelInfo[]> {
    const rawQ = query.trim();
    if (!rawQ) return [];

    const normQ = rawQ.toLowerCase();
    const isVideoQuery = normQ.includes('video') || normQ.includes('t2v') || normQ.includes('text to video') || normQ.includes('text-to-video');
    const cleanTag = normQ.replace(/\s+/g, '-');

    // Build list of target search URLs
    const urls: string[] = [
      `https://huggingface.co/api/models?search=${encodeURIComponent(rawQ)}&sort=downloads&direction=-1&limit=${limit}&full=true`
    ];

    if (cleanTag !== normQ && cleanTag.length > 0) {
      urls.push(`https://huggingface.co/api/models?search=${encodeURIComponent(cleanTag)}&sort=downloads&direction=-1&limit=${limit}&full=true`);
      urls.push(`https://huggingface.co/api/models?filter=${encodeURIComponent(cleanTag)}&sort=downloads&direction=-1&limit=${limit}&full=true`);
    }

    if (isVideoQuery) {
      urls.push(`https://huggingface.co/api/models?filter=text-to-video&sort=downloads&direction=-1&limit=${limit}&full=true`);
      
      // Boosted target model queries for text to video
      const boostedKeywords = [
        'LTX-Video',
        'CogVideoX',
        'Wan2.1',
        'HunyuanVideo',
        'Open-Sora',
        'stable-video-diffusion',
        'AnimateDiff',
        'mochi-1',
        'VideoCrafter',
        'Gen-L-Video'
      ];

      for (const kw of boostedKeywords) {
        urls.push(`https://huggingface.co/api/models?search=${encodeURIComponent(kw)}&sort=downloads&direction=-1&limit=10&full=true`);
      }
    }

    // Execute parallel searches with Promise.allSettled
    const results = await Promise.allSettled(urls.map((u) => this.fetchHF(u)));
    const modelMap = new Map<string, HFModelInfo>();

    for (const res of results) {
      if (res.status === 'fulfilled' && res.value.ok) {
        try {
          const data = await res.value.json();
          if (Array.isArray(data)) {
            for (const item of data) {
              if (item && item.id && !modelMap.has(item.id)) {
                modelMap.set(item.id, item);
              }
            }
          }
        } catch (e) {
          // JSON parse failure
        }
      }
    }

    const models = Array.from(modelMap.values());
    console.log(`[HuggingFace API] Total unique Hugging Face models fetched for query "${query}": ${models.length}`);

    if (models.length === 0) {
      console.log(`[HuggingFace API Zero Results] Query: "${query}"`);
    }

    return models;
  }

  /**
   * Fetch README / Model Card content for a Hugging Face model
   */
  async getModelCard(modelId: string): Promise<string | null> {
    try {
      const res = await this.fetchHF(`https://huggingface.co/${modelId}/raw/main/README.md`);
      if (res.status === 401 || res.status === 403) {
        return `## Gated / Restricted Hugging Face Model\n\n> **Notice:** Access to \`${modelId}\` is restricted on Hugging Face and requires signing an author agreement.\n\nTo review the full model card, licensing terms, and request access, please visit the official Hugging Face repository:\n\n[👉 View **${modelId}** on Hugging Face](https://huggingface.co/${modelId})`;
      }
      if (!res.ok) return null;
      return await res.text();
    } catch (err) {
      console.warn(`[HuggingFace Service Notice] getModelCard (${modelId}):`, err);
      return null;
    }
  }

  /**
   * Fetch file list tree for a Hugging Face model
   */
  async getModelTree(modelId: string): Promise<any[]> {
    try {
      const res = await this.fetchHF(`https://huggingface.co/api/models/${modelId}/tree/main`);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.warn(`[HuggingFace Service Notice] getModelTree (${modelId}):`, err);
      return [];
    }
  }

  /**
   * Fetch specific model details by model ID (e.g. "deepseek-ai/DeepSeek-R1", "meta-llama/Llama-3.3-70B-Instruct")
   */
  async getModelDetails(modelId: string): Promise<HFModelInfo | null> {
    try {
      const res = await this.fetchHF(`https://huggingface.co/api/models/${modelId}`);
      if (res.status === 401 || res.status === 403) {
        return {
          id: modelId,
          downloads: 0,
          likes: 0,
          tags: ['gated', 'restricted-access'],
          gated: true
        };
      }
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.warn(`[HuggingFace Service Notice] getModelDetails (${modelId}):`, err);
      return null;
    }
  }
}

export const huggingFaceService = new HuggingFaceService();
