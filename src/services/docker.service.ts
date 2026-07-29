/**
 * Docker Hub API Service
 * Fetches Docker images, pull count, star count, and latest tags.
 */

export interface DockerImageInfo {
  repository: string;
  namespace: string;
  name: string;
  pullCount: number;
  starCount: number;
  description: string;
  lastUpdated: string;
  isOfficial: boolean;
  hubUrl: string;
  tags: string[];
}

export class DockerService {
  /**
   * Fetch image details from Docker Hub API
   */
  async getImageDetails(namespace: string, repository: string): Promise<DockerImageInfo | null> {
    try {
      const res = await fetch(`https://hub.docker.com/v2/repositories/${encodeURIComponent(namespace)}/${encodeURIComponent(repository)}`);
      if (!res.ok) return null;

      const data = await res.json();
      
      // Fetch latest tags
      const tagsRes = await fetch(`https://hub.docker.com/v2/repositories/${encodeURIComponent(namespace)}/${encodeURIComponent(repository)}/tags?page_size=5`);
      let tags: string[] = [];
      if (tagsRes.ok) {
        const tagsData = await tagsRes.json();
        if (Array.isArray(tagsData.results)) {
          tags = tagsData.results.map((t: any) => t.name);
        }
      }

      return {
        repository: `${namespace}/${repository}`,
        namespace,
        name: repository,
        pullCount: data.pull_count || 0,
        starCount: data.star_count || 0,
        description: data.description || '',
        lastUpdated: data.last_updated || new Date().toISOString(),
        isOfficial: data.is_automated || namespace === 'library',
        hubUrl: `https://hub.docker.com/r/${namespace}/${repository}`,
        tags
      };
    } catch (err) {
      console.error(`[Docker Service Error] getImageDetails (${namespace}/${repository}):`, err);
      return null;
    }
  }
}

export const dockerService = new DockerService();
