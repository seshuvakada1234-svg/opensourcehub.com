import React, { useState, useMemo, useEffect } from 'react';
import {
  FolderGit2,
  Star,
  GitFork,
  AlertCircle,
  ExternalLink,
  Globe,
  ArrowLeft,
  Bookmark,
  Sparkles,
  Terminal,
  Copy,
  Check,
  Download,
  ChevronDown,
  ChevronUp,
  Cpu,
  Zap,
  Box,
  Code2,
  Calendar,
  Clock,
  Shield,
  ArrowUpRight,
  GitCommit,
  Tag,
  Users,
  Eye,
  Layers
} from 'lucide-react';
import { formatNumber, formatDate, isValidGithubUrl, isValidWebUrl } from '../lib/utils';
import { MarkdownRenderer } from './MarkdownRenderer';
import { apiClient } from '../services/apiClient';

export interface RepoDetailData {
  id: string;
  name: string;
  company?: string;
  companyId?: string;
  description: string;
  fullDescription?: string;
  category: string;
  tags?: string[];
  stars: number;
  forks?: number;
  downloads?: number;
  language?: string;
  framework?: string;
  license?: string;
  repoUrl?: string;
  websiteUrl?: string;
  docsUrl?: string;
  demoUrl?: string;
  installation?: string;
  installationOptions?: {
    ollama?: string;
    vllm?: string;
    python?: string;
    docker?: string;
    [key: string]: string | undefined;
  };
  features?: string[];
  supportedModels?: string[];
  logo?: string;
  isOpenSource?: boolean;
  createdAt?: string;
  updatedAt?: string;
  readmeMarkdown?: string;
  reviews?: any[];
  comments?: any[];
  slug?: string;
  type?: 'project' | 'agent' | 'model';
}

interface RepoIntelligenceDetailProps {
  item: RepoDetailData;
  onBack: () => void;
  onBookmark: (id: string) => void;
  isBookmarked: boolean;
  onSelectTab: (tab: string, param?: string) => void;
  allProjects?: any[];
  onSelectItem?: (item: any) => void;
}

export const RepoIntelligenceDetail: React.FC<RepoIntelligenceDetailProps> = ({
  item,
  onBack,
  onBookmark,
  isBookmarked,
  onSelectTab,
  allProjects = [],
  onSelectItem
}) => {
  const [isReadmeExpanded, setIsReadmeExpanded] = useState(false);
  const [selectedOs, setSelectedOs] = useState<'linux' | 'macos' | 'windows'>('linux');
  const [selectedInstallTab, setSelectedInstallTab] = useState<string>('');
  const [copiedInstall, setCopiedInstall] = useState(false);

  // Available installation options
  const installOptionsList = useMemo(() => {
    if (!item.installationOptions) return [];
    return Object.entries(item.installationOptions)
      .filter(([_, cmd]) => Boolean(cmd && typeof cmd === 'string' && cmd.trim().length > 0))
      .map(([key, cmd]) => ({ key, cmd: cmd as string }));
  }, [item.installationOptions]);

  // Set initial selected tab if available
  useEffect(() => {
    if (installOptionsList.length > 0) {
      setSelectedInstallTab(installOptionsList[0].key);
    }
  }, [installOptionsList]);

  // Live GitHub Data state
  const [githubData, setGithubData] = useState<{
    info?: any;
    releases?: any[];
    commits?: any[];
    languages?: Record<string, number>;
    contributorsCount?: number;
    readme?: string;
  } | null>(null);
  const [isLoadingLive, setIsLoadingLive] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setGithubData(null);
    setIsLoadingLive(true);

    let owner = '';
    let repo = '';
    if (item.repoUrl && item.repoUrl.includes('github.com')) {
      const parts = item.repoUrl.replace('https://github.com/', '').split('/');
      if (parts.length >= 2) {
        owner = parts[0];
        repo = parts[1].replace('.git', '');
      }
    } else if (item.company && item.name) {
      owner = item.company.toLowerCase().replace(/\s+/g, '-');
      repo = item.name.toLowerCase().replace(/\s+/g, '-');
    }

    if (owner && repo) {
      apiClient.getGitHubDetails(owner, repo)
        .then((res) => {
          if (isMounted) setGithubData(res);
        })
        .catch(() => {
          // Gracefully fallback to item metadata
        })
        .finally(() => {
          if (isMounted) setIsLoadingLive(false);
        });
    } else {
      setIsLoadingLive(false);
    }

    return () => {
      isMounted = false;
    };
  }, [item.repoUrl, item.company, item.name, item.id]);

  // Derived repo values from genuine data
  const authorName = useMemo(() => {
    if (item.repoUrl && item.repoUrl.includes('github.com')) {
      const parts = item.repoUrl.replace('https://github.com/', '').split('/');
      if (parts.length >= 1 && parts[0]) return parts[0];
    }
    return item.company || 'community';
  }, [item.repoUrl, item.company]);

  const repoTitle = item.name;
  const starsCount = githubData?.info?.stargazers_count ?? item.stars ?? 0;
  const forksCount = githubData?.info?.forks_count ?? item.forks ?? 0;
  const openIssuesCount = githubData?.info?.open_issues_count;
  const watchersCount = githubData?.info?.subscribers_count ?? githubData?.info?.watchers_count;
  const language = githubData?.info?.language || item.language || item.framework || 'Source Code';
  const licenseName = githubData?.info?.license?.name || item.license || 'Open Source';
  const branchName = githubData?.info?.default_branch || 'main';

  // Real Tags / Topics
  const tagsList = useMemo(() => {
    const ghTopics = githubData?.info?.topics;
    if (Array.isArray(ghTopics) && ghTopics.length > 0) {
      return ghTopics;
    }
    if (item.tags && item.tags.length > 0) {
      return item.tags;
    }
    return [];
  }, [githubData?.info?.topics, item.tags]);

  // Real Languages Breakdown from GitHub API
  const languageBreakdown = useMemo(() => {
    if (!githubData?.languages) return [];
    const entries = Object.entries(githubData.languages) as [string, number][];
    const totalBytes = entries.reduce((sum, [_, bytes]) => sum + (typeof bytes === 'number' ? bytes : 0), 0);
    if (totalBytes === 0) return [];

    return entries.map(([lang, bytes]) => ({
      name: lang,
      bytes: Number(bytes),
      percentage: ((Number(bytes) / totalBytes) * 100).toFixed(1)
    })).sort((a, b) => b.bytes - a.bytes);
  }, [githubData?.languages]);

  // Real Installation commands
  const terminalCommands = useMemo(() => {
    if (installOptionsList.length > 0 && selectedInstallTab) {
      const matched = installOptionsList.find((opt) => opt.key === selectedInstallTab);
      if (matched?.cmd) return matched.cmd;
    }
    if (item.installation) {
      return item.installation;
    }
    if (item.repoUrl && isValidGithubUrl(item.repoUrl)) {
      const cleanUrl = item.repoUrl.replace(/\.git$/, '');
      const repoFolderName = item.slug || item.name.toLowerCase().replace(/\s+/g, '-');
      if (selectedOs === 'windows') {
        return `git clone ${cleanUrl}.git\ncd ${repoFolderName}\n# Inspect repository and build instructions`;
      }
      return `git clone ${cleanUrl}.git\ncd ${repoFolderName}\n# Inspect repository and build instructions`;
    }
    return `# No explicit installation script provided\n# Visit ${item.websiteUrl || 'official repository'} for setup instructions`;
  }, [installOptionsList, selectedInstallTab, item.installation, item.repoUrl, item.slug, item.name, item.websiteUrl, selectedOs]);

  // Genuine Similar Repositories from allProjects
  const similarReposList = useMemo(() => {
    if (!allProjects || allProjects.length === 0) return [];
    
    return allProjects
      .filter((p) => p.id !== item.id && (p.category === item.category || p.language === item.language))
      .slice(0, 6);
  }, [allProjects, item.id, item.category, item.language]);

  const handleCopyInstallText = () => {
    navigator.clipboard.writeText(terminalCommands);
    setCopiedInstall(true);
    setTimeout(() => setCopiedInstall(false), 2000);
  };

  // Real README Content
  const rawReadme = githubData?.readme || item.readmeMarkdown;

  // Real dates
  const createdAtFormatted = useMemo(() => {
    const rawDate = githubData?.info?.created_at || item.createdAt;
    if (!rawDate) return null;
    return formatDate(rawDate);
  }, [githubData?.info?.created_at, item.createdAt]);

  const updatedAtFormatted = useMemo(() => {
    const rawDate = githubData?.info?.pushed_at || githubData?.info?.updated_at || item.updatedAt;
    if (!rawDate) return null;
    return formatDate(rawDate);
  }, [githubData?.info?.pushed_at, githubData?.info?.updated_at, item.updatedAt]);

  const descriptionText = githubData?.info?.description || item.fullDescription || item.description || '';

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-900 pb-20 font-sans selection:bg-amber-100">
      {/* Top Breadcrumb & Navigation */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-5 pb-3">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium overflow-x-auto whitespace-nowrap">
          <button
            onClick={onBack}
            className="hover:text-slate-900 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <span>/</span>
          {item.category && (
            <>
              <button
                onClick={() => onSelectTab('search', `category=${encodeURIComponent(item.category)}`)}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                {item.category}
              </button>
              <span>/</span>
            </>
          )}
          <span className="text-slate-800 font-semibold">{authorName}/{item.name}</span>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-5">
        {/* 1. Header Card (Black border-2 rounded-2xl) */}
        <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0">
                {item.logo ? (
                  <img
                    src={item.logo}
                    alt={item.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <FolderGit2 className="w-8 h-8 text-slate-800" />
                )}
              </div>

              <div className="space-y-1.5 min-w-0">
                <p className="text-xs font-semibold text-slate-500">{authorName} /</p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight break-words">
                  {item.name}
                </h1>
                {descriptionText && (
                  <p className="text-sm text-slate-700 leading-relaxed font-normal pt-1 max-w-2xl">
                    {descriptionText}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons Top Right */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start">
              {((isValidGithubUrl(item.repoUrl) ? item.repoUrl : (githubData?.info?.html_url && isValidGithubUrl(githubData.info.html_url) ? githubData.info.html_url : undefined))) && (
                <a
                  href={isValidGithubUrl(item.repoUrl) ? item.repoUrl : githubData?.info?.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View on GitHub</span>
                </a>
              )}

              {isValidWebUrl(item.websiteUrl) && !item.websiteUrl?.includes('github.com') && (
                <a
                  href={item.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-slate-600" />
                  <span>{item.websiteUrl.includes('huggingface.co') ? 'Hugging Face' : 'Website'}</span>
                </a>
              )}

              <button
                onClick={() => onBookmark(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
                title="Bookmark repository"
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-600 text-amber-600' : ''}`} />
                <span>{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Tags row */}
          <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-slate-100">
            {language && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <span>{language}</span>
              </span>
            )}

            {item.category && (
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
                {item.category}
              </span>
            )}

            {tagsList.slice(0, 5).map((tg) => (
              <span key={tg} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
                {tg}
              </span>
            ))}

            {licenseName && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
                <Shield className="w-3 h-3 text-slate-600" />
                <span>{licenseName}</span>
              </span>
            )}
          </div>

          {/* Stat counters strip */}
          <div className="flex flex-wrap items-center gap-6 mt-4 text-xs font-bold text-slate-800">
            {starsCount > 0 && (
              <div className="flex items-center gap-1.5" title={githubData?.info ? "Live verified GitHub stars" : "Total Stars"}>
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{formatNumber(starsCount)}</span>
                <span className="text-slate-400 font-semibold text-[11px]">STARS</span>
              </div>
            )}

            {forksCount > 0 && (
              <div className="flex items-center gap-1.5" title="Live verified GitHub forks">
                <GitFork className="w-4 h-4 text-slate-600" />
                <span>{formatNumber(forksCount)}</span>
                <span className="text-slate-400 font-semibold text-[11px]">FORKS</span>
              </div>
            )}

            {typeof item.downloads === 'number' && item.downloads > 0 && (
              <div className="flex items-center gap-1.5" title="Verified model downloads">
                <Download className="w-4 h-4 text-slate-500" />
                <span>{formatNumber(item.downloads)}</span>
                <span className="text-slate-400 font-semibold text-[11px]">DOWNLOADS</span>
              </div>
            )}

            {typeof openIssuesCount === 'number' && (
              <div className="flex items-center gap-1.5" title="Open repository issues on GitHub">
                <AlertCircle className="w-4 h-4 text-slate-500" />
                <span>{openIssuesCount}</span>
                <span className="text-slate-400 font-semibold text-[11px]">ISSUES</span>
              </div>
            )}

            {typeof watchersCount === 'number' && watchersCount > 0 && (
              <div className="flex items-center gap-1.5" title="Repository watchers on GitHub">
                <Eye className="w-4 h-4 text-slate-500" />
                <span>{formatNumber(watchersCount)}</span>
                <span className="text-slate-400 font-semibold text-[11px]">WATCHERS</span>
              </div>
            )}

            {typeof githubData?.contributorsCount === 'number' && githubData.contributorsCount > 0 && (
              <div className="flex items-center gap-1.5" title="Verified GitHub contributors">
                <Users className="w-4 h-4 text-slate-500" />
                <span>{githubData.contributorsCount}</span>
                <span className="text-slate-400 font-semibold text-[11px]">CONTRIBUTORS</span>
              </div>
            )}
          </div>
        </div>

        {/* 2. README Card (if README or description exists) */}
        {rawReadme ? (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-slate-800" />
                    <h2 className="text-base font-bold text-slate-950">README</h2>
                  </div>

                  {isValidGithubUrl(item.repoUrl) && (
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <span>View on GitHub</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <p className="text-xs text-slate-500">
                  Official README from <span className="font-semibold text-slate-700">{authorName}/{item.name}</span>.
                </p>

                {/* Collapsible Content */}
                <div className="relative">
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isReadmeExpanded ? 'max-h-none' : 'max-h-[420px]'
                    }`}
                  >
                    <MarkdownRenderer content={rawReadme} />
                  </div>

                  {!isReadmeExpanded && (
                    <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none" />
                  )}
                </div>

                <div className="pt-2 flex justify-center">
                  <button
                    onClick={() => setIsReadmeExpanded(!isReadmeExpanded)}
                    className="px-6 py-2 rounded-xl border-2 border-slate-900 bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
                  >
                    <span>{isReadmeExpanded ? 'Show less' : 'Read more'}</span>
                    {isReadmeExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ) : descriptionText ? (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-3">
                <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Overview</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  {descriptionText}
                </p>
              </div>
            ) : null}

            {/* 3. Real Features List (ONLY if provided in item) */}
            {item.features && item.features.length > 0 && (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-4">
                <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span>Key Features</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {item.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-200">
                      <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-slate-800 font-medium leading-tight pt-0.5">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Live Languages Breakdown (ONLY if returned from GitHub API) */}
            {languageBreakdown.length > 0 && (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-4">
                <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>Languages Breakdown</span>
                </h2>

                {/* Progress Bar */}
                <div className="h-3 rounded-full overflow-hidden flex bg-slate-100 border border-slate-200">
                  {languageBreakdown.map((lang, idx) => {
                    const colors = ['bg-blue-600', 'bg-amber-500', 'bg-emerald-500', 'bg-purple-500', 'bg-rose-500', 'bg-cyan-500', 'bg-slate-400'];
                    const color = colors[idx % colors.length];
                    return (
                      <div
                        key={lang.name}
                        className={`${color}`}
                        style={{ width: `${lang.percentage}%` }}
                        title={`${lang.name}: ${lang.percentage}%`}
                      />
                    );
                  })}
                </div>

                {/* Language percentage badges */}
                <div className="flex flex-wrap gap-4 pt-1 text-xs">
                  {languageBreakdown.map((lang, idx) => {
                    const colors = ['bg-blue-600', 'bg-amber-500', 'bg-emerald-500', 'bg-purple-500', 'bg-rose-500', 'bg-cyan-500', 'bg-slate-400'];
                    const color = colors[idx % colors.length];
                    return (
                      <div key={lang.name} className="flex items-center gap-1.5 font-medium">
                        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                        <span className="font-bold text-slate-900">{lang.name}</span>
                        <span className="text-slate-500 text-[11px]">{lang.percentage}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Live Latest Commits (ONLY if returned from GitHub API) */}
            {githubData?.commits && githubData.commits.length > 0 && (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                    <GitCommit className="w-4 h-4 text-emerald-600" />
                    <span>Recent Commits</span>
                  </h2>
                  <span className="text-xs text-slate-400 font-medium">Live from GitHub</span>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {githubData.commits.slice(0, 5).map((commit: any, idx: number) => {
                    const message = commit.commit?.message || commit.message || 'Update repository';
                    const author = commit.commit?.author?.name || commit.author?.login || 'Maintainer';
                    const date = commit.commit?.author?.date ? formatDate(commit.commit.author.date) : '';
                    const sha = commit.sha ? commit.sha.substring(0, 7) : `c${idx}`;
                    const url = commit.html_url || (item.repoUrl ? `${item.repoUrl}/commit/${commit.sha}` : '#');

                    return (
                      <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <p className="font-semibold text-slate-900 line-clamp-1 leading-snug">{message}</p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-medium text-slate-700">{author}</span>
                            {date && <span>• {date}</span>}
                          </div>
                        </div>

                        {commit.sha && (
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-mono text-[11px] shrink-0 transition-colors"
                          >
                            {sha}
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. Live Releases (ONLY if returned from GitHub API) */}
            {githubData?.releases && githubData.releases.length > 0 && (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-purple-600" />
                    <span>Releases</span>
                  </h2>
                  <span className="text-xs text-slate-400 font-medium">Official Releases</span>
                </div>

                <div className="space-y-2 text-xs">
                  {githubData.releases.slice(0, 4).map((rel: any, idx: number) => {
                    const tagName = rel.tag_name || rel.name || `v${idx + 1}`;
                    const publishedDate = rel.published_at ? formatDate(rel.published_at) : '';
                    return (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold text-[11px]">
                            {tagName}
                          </span>
                          {rel.name && <span className="font-medium text-slate-800 truncate">{rel.name}</span>}
                        </div>

                        <div className="flex items-center gap-3 shrink-0 text-slate-500 text-[11px]">
                          {publishedDate && <span>{publishedDate}</span>}
                          {rel.html_url && (
                            <a
                              href={rel.html_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline font-semibold"
                            >
                              Notes
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. Installation / Terminal Card */}
            <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-slate-800" />
                  <span>Installation & Usage</span>
                </h2>

                {installOptionsList.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                    {installOptionsList.map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => setSelectedInstallTab(opt.key)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                          selectedInstallTab === opt.key
                            ? 'bg-white text-slate-950 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.key}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Terminal Window */}
              <div className="bg-[#0f172a] rounded-xl overflow-hidden border border-slate-800 shadow-sm text-xs font-mono text-slate-200">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                    <span className="text-[11px] font-sans text-slate-400 font-medium ml-2">terminal</span>
                  </div>

                  <button
                    onClick={handleCopyInstallText}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-sans transition-colors cursor-pointer"
                  >
                    {copiedInstall ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedInstall ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="p-4 overflow-x-auto">
                  <pre className="text-slate-300 leading-relaxed whitespace-pre-wrap">{terminalCommands}</pre>
                </div>
              </div>
            </div>

            {/* 8. Similar Repositories (ONLY if genuine items in allProjects exist) */}
            {similarReposList.length > 0 && (
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-7 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-950">Similar Repositories</h2>
                  <p className="text-xs text-slate-400">in {item.category || 'same category'}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  {similarReposList.map((repo, idx) => {
                    const repoName = repo.name || 'Repository';
                    const repoStars = repo.stars || 0;
                    const repoLang = repo.language || repo.framework || 'Code';
                    const letter = repoName.charAt(0).toUpperCase();

                    return (
                      <div
                        key={repo.id || idx}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-400 transition-all flex items-start gap-3.5 cursor-pointer"
                        onClick={() => {
                          if (onSelectItem) {
                            onSelectItem(repo);
                          }
                        }}
                      >
                        <div className="w-9 h-9 rounded-lg bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                          {letter}
                        </div>

                        <div className="space-y-1 min-w-0">
                          <div className="font-bold text-slate-900 truncate">{repoName}</div>
                          <p className="text-slate-600 text-[11px] line-clamp-2 leading-relaxed">
                            {repo.description || repo.fullDescription || 'Open source project.'}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            {repoStars > 0 && (
                              <span className="flex items-center gap-0.5 text-amber-600 font-bold text-[11px]">
                                <Star className="w-3 h-3 fill-amber-500" />
                                <span>{formatNumber(repoStars)}</span>
                              </span>
                            )}
                            <span className="text-slate-400 text-[10px]">•</span>
                            <span className="text-slate-600 font-semibold text-[10px]">{repoLang}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 9. DETAILS & TOPICS Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* DETAILS */}
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">DETAILS</h3>

                <div className="divide-y divide-slate-100 text-xs font-medium">
                  {language && (
                    <div className="flex items-center justify-between py-2 first:pt-0">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>Language</span>
                      </span>
                      <span className="font-bold text-slate-900 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                        <span>{language}</span>
                      </span>
                    </div>
                  )}

                  {licenseName && (
                    <div className="flex items-center justify-between py-2">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-slate-400" />
                        <span>License</span>
                      </span>
                      <span className="font-bold text-slate-900">{licenseName}</span>
                    </div>
                  )}

                  {branchName && (
                    <div className="flex items-center justify-between py-2">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <GitFork className="w-3.5 h-3.5 text-slate-400" />
                        <span>Default Branch</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-800">
                        {branchName}
                      </span>
                    </div>
                  )}

                  {createdAtFormatted && (
                    <div className="flex items-center justify-between py-2">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Created</span>
                      </span>
                      <span className="font-bold text-slate-900">{createdAtFormatted}</span>
                    </div>
                  )}

                  {updatedAtFormatted && (
                    <div className="flex items-center justify-between py-2">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Last Push</span>
                      </span>
                      <span className="font-bold text-slate-900">{updatedAtFormatted}</span>
                    </div>
                  )}

                  {isValidWebUrl(item.websiteUrl) && (
                    <div className="flex items-center justify-between py-2 last:pb-0">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-slate-400" />
                        <span>Website</span>
                      </span>
                      <a
                        href={item.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-blue-600 hover:underline truncate max-w-[180px]"
                      >
                        {item.websiteUrl.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* TOPICS */}
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">TOPICS</h3>

                {tagsList.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {tagsList.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                        onClick={() => onSelectTab('search', tag)}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 pt-1">No topics tagged.</p>
                )}
              </div>
            </div>
      </div>
    </div>
  );
};
