/**
 * GitHub API Service
 * Fetches repository information, stars, forks, contributors, releases, latest commits, languages, license, topics, and organization repos.
 */

export interface GitHubRepoInfo {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  license: {
    key: string;
    name: string;
    spdx_id: string;
  } | null;
  topics: string[];
  updated_at: string;
  pushed_at: string;
  homepage: string | null;
  default_branch: string;
}

export interface GitHubRelease {
  tag_name: string;
  name: string;
  published_at: string;
  body: string | null;
  html_url: string;
}

export interface GitHubCommit {
  sha: string;
  commit: {
    author: {
      name: string;
      date: string;
    };
    message: string;
  };
  html_url: string;
}

export class GitHubService {
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'OpenSourceHub-Live-Data-Platform'
    };

    const token = typeof process !== 'undefined' ? process.env?.GITHUB_TOKEN : ((import.meta as any).env?.VITE_GITHUB_TOKEN || (import.meta as any).env?.GITHUB_TOKEN);
    if (token && typeof token === 'string' && token.trim() !== '' && token !== 'GITHUB_TOKEN=') {
      headers['Authorization'] = `Bearer ${token.trim()}`;
    }

    return headers;
  }

  /**
   * Fetch repositories for an organization (e.g., google, microsoft, facebook, etc.)
   */
  async getOrgRepositories(org: string, limit = 15): Promise<GitHubRepoInfo[]> {
    try {
      const res = await fetch(`https://api.github.com/orgs/${encodeURIComponent(org)}/repos?sort=updated&per_page=${limit}`, {
        headers: this.getHeaders()
      });

      if (!res.ok) {
        if (res.status === 403 || res.status === 429) {
          console.warn(`[GitHub API Rate Limited] for org: ${org}`);
        }
        return [];
      }

      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error(`[GitHub Service Error] getOrgRepositories (${org}):`, err);
      return [];
    }
  }

  /**
   * Fetch details for a specific repository
   */
  async getRepository(owner: string, repo: string): Promise<GitHubRepoInfo | null> {
    try {
      const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.error(`[GitHub Service Error] getRepository (${owner}/${repo}):`, err);
      return null;
    }
  }

  /**
   * Fetch release history and latest version
   */
  async getReleases(owner: string, repo: string): Promise<GitHubRelease[]> {
    try {
      const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases?per_page=5`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error(`[GitHub Service Error] getReleases (${owner}/${repo}):`, err);
      return [];
    }
  }

  /**
   * Fetch latest commits
   */
  async getLatestCommits(owner: string, repo: string, limit = 5): Promise<GitHubCommit[]> {
    try {
      const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=${limit}`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error(`[GitHub Service Error] getLatestCommits (${owner}/${repo}):`, err);
      return [];
    }
  }

  /**
   * Fetch repository languages
   */
  async getLanguages(owner: string, repo: string): Promise<Record<string, number>> {
    try {
      const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return {};
      return await res.json();
    } catch (err) {
      console.error(`[GitHub Service Error] getLanguages (${owner}/${repo}):`, err);
      return {};
    }
  }

  /**
   * Search GitHub Repositories live
   */
  async searchRepositories(query: string, limit = 20): Promise<GitHubRepoInfo[]> {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${limit}`;
    try {
      const res = await fetch(url, {
        headers: this.getHeaders()
      });

      console.log(`[GitHub API Request] URL: ${url} | Status: ${res.status} ${res.statusText}`);

      if (!res.ok) {
        const errorText = await res.text().catch(() => '');
        console.error(`[GitHub API Error] Status: ${res.status} ${res.statusText} | URL: ${url} | Details: ${errorText}`);
        return [];
      }

      const data = await res.json();
      const items = Array.isArray(data.items) ? data.items : [];
      console.log(`[GitHub API] Returned ${items.length} repositories for query "${query}"`);

      if (items.length === 0) {
        console.log(`[GitHub API Zero Results] Request URL for manual testing: ${url}`);
      }

      return items;
    } catch (err) {
      console.error(`[GitHub API Exception] Error searching GitHub for URL ${url}:`, err);
      return [];
    }
  }

  /**
   * Fetch README content for a repository
   */
  async getReadme(owner: string, repo: string): Promise<string | null> {
    try {
      const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`, {
        headers: {
          ...this.getHeaders(),
          'Accept': 'application/vnd.github.v3.raw'
        }
      });

      if (!res.ok) return null;
      return await res.text();
    } catch (err) {
      console.error(`[GitHub Service Error] getReadme (${owner}/${repo}):`, err);
      return null;
    }
  }

  /**
   * Fetch contributors count
   */
  async getContributorsCount(owner: string, repo: string): Promise<number> {
    try {
      const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contributors?per_page=1&anon=true`, {
        headers: this.getHeaders()
      });

      if (!res.ok) return 0;
      const linkHeader = res.headers.get('link');
      if (linkHeader) {
        const match = linkHeader.match(/page=(\d+)>; rel="last"/);
        if (match && match[1]) {
          return parseInt(match[1], 10);
        }
      }
      const data = await res.json();
      return Array.isArray(data) ? data.length : 0;
    } catch (err) {
      console.error(`[GitHub Service Error] getContributorsCount (${owner}/${repo}):`, err);
      return 0;
    }
  }
}

export const githubService = new GitHubService();
