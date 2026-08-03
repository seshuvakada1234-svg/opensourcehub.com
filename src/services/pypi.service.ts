/**
 * PyPI API Service
 * Fetches Python package information, latest version, release history, and dependencies.
 */

export interface PyPIPackageInfo {
  name: string;
  version: string;
  summary: string;
  license: string;
  author: string;
  homePage: string;
  projectUrls: Record<string, string>;
  requiresDist: string[];
  releaseHistory: { version: string; date: string }[];
  pypiUrl: string;
}

export class PyPIService {
  /**
   * Fetch package information from PyPI API
   */
  async getPackageInfo(packageName: string): Promise<PyPIPackageInfo | null> {
    try {
      const res = await fetch(`https://pypi.org/pypi/${encodeURIComponent(packageName)}/json`);
      if (!res.ok) return null;

      const data = await res.json();
      const info = data.info || {};
      const releases = data.releases || {};

      const releaseHistory = Object.keys(releases)
        .slice(-5)
        .map((ver) => {
          const files = releases[ver];
          const uploadTime = Array.isArray(files) && files.length > 0 ? files[0].upload_time : new Date().toISOString();
          return { version: ver, date: uploadTime };
        })
        .reverse();

      return {
        name: info.name || packageName,
        version: info.version || '0.0.0',
        summary: info.summary || '',
        license: info.license || 'Unknown',
        author: info.author || '',
        homePage: info.home_page || info.project_url || '',
        projectUrls: info.project_urls || {},
        requiresDist: info.requires_dist || [],
        releaseHistory,
        pypiUrl: `https://pypi.org/project/${packageName}/`
      };
    } catch (err) {
      console.warn(`[PyPI Service Warning] getPackageInfo (${packageName}):`, err);
      return null;
    }
  }
}

export const pypiService = new PyPIService();
