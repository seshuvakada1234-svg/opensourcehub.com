/**
 * npm Registry API Service
 * Package version, weekly downloads, dependencies.
 */

export interface NpmPackageInfo {
  name: string;
  version: string;
  description: string;
  license: string;
  weeklyDownloads: number;
  dependencies: Record<string, string>;
  repositoryUrl: string;
  npmUrl: string;
}

export class NpmService {
  /**
   * Fetch npm package metadata & download count
   */
  async getPackageInfo(packageName: string): Promise<NpmPackageInfo | null> {
    try {
      // 1. Fetch package metadata
      const metaRes = await fetch(`https://registry.npmjs.org/${encodeURIComponent(packageName)}`);
      if (!metaRes.ok) return null;

      const meta = await metaRes.json();
      const latestVersion = meta['dist-tags']?.latest || '0.0.0';
      const versionObj = meta.versions?.[latestVersion] || {};

      // 2. Fetch weekly downloads
      let weeklyDownloads = 0;
      try {
        const dlRes = await fetch(`https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(packageName)}`);
        if (dlRes.ok) {
          const dlData = await dlRes.json();
          weeklyDownloads = dlData.downloads || 0;
        }
      } catch {
        // Ignore download fetch failure
      }

      const repoUrl = typeof versionObj.repository === 'string'
        ? versionObj.repository
        : versionObj.repository?.url || '';

      return {
        name: meta.name || packageName,
        version: latestVersion,
        description: meta.description || '',
        license: versionObj.license || meta.license || 'MIT',
        weeklyDownloads,
        dependencies: versionObj.dependencies || {},
        repositoryUrl: repoUrl.replace(/^git\+/, '').replace(/\.git$/, ''),
        npmUrl: `https://www.npmjs.com/package/${packageName}`
      };
    } catch (err) {
      console.warn(`[npm Service Warning] getPackageInfo (${packageName}):`, err);
      return null;
    }
  }
}

export const npmService = new NpmService();
