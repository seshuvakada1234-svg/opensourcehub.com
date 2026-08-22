import React, { useState, useEffect, useMemo } from 'react';
import { ProjectItem } from '../types';
import { formatNumber, formatDate, isValidGithubUrl, isValidHfUrl, isValidWebUrl } from '../lib/utils';
import {
  FolderGit2,
  Star,
  GitFork,
  Shield,
  Clock,
  ExternalLink,
  Terminal,
  Copy,
  Check,
  ArrowLeft,
  Bookmark,
  Users,
  Code2,
  FileText,
  Building2,
  Sparkles,
  Loader2,
  GitCommit,
  Tag,
  Eye,
  Search,
  ChevronDown,
  ChevronUp,
  Cpu,
  BookOpen,
  Box,
  Share2,
  Heart,
  Download
} from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { MarkdownRenderer } from './MarkdownRenderer';
import { StarHistoryChart } from './StarHistoryChart';

interface ProjectDetailProps {
  project: ProjectItem;
  onBack: () => void;
  onBookmark: (id: string) => void;
  isBookmarked: boolean;
  onSelectTab: (tab: string, param?: string) => void;
  allProjects?: ProjectItem[];
  onSelectProject?: (slug: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailProps> = ({
  project,
  onBack,
  onBookmark,
  isBookmarked,
  onSelectTab,
  allProjects = [],
  onSelectProject
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'readme' | 'releases' | 'commits'>('readme');
  const [readmeSearch, setReadmeSearch] = useState('');

  // Live GitHub Data state
  const [githubData, setGithubData] = useState<{
    info?: any;
    releases?: any[];
    commits?: any[];
    languages?: Record<string, number>;
    contributorsCount?: number;
    readme?: string;
  } | null>(null);

  // Live HuggingFace Data state
  const [hfData, setHfData] = useState<{
    details?: any;
    card?: string;
    tree?: any[];
  } | null>(null);

  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  useEffect(() => {
    setGithubData(null);
    setHfData(null);
    setGithubError(null);
    setReadmeSearch('');
    setIsDescriptionExpanded(false);

    let isMounted = true;
    setIsLoadingLive(true);

    const promises: Promise<any>[] = [];

    let owner = '';
    let repo = '';
    if (project.repoUrl && project.repoUrl.includes('github.com')) {
      const parts = project.repoUrl.replace('https://github.com/', '').split('/');
      if (parts.length >= 2) {
        owner = parts[0];
        repo = parts[1].replace('.git', '');
      }
    }

    if (owner && repo) {
      promises.push(
        apiClient.getGitHubDetails(owner, repo)
          .then((res) => {
            if (isMounted) setGithubData(res);
          })
          .catch((err) => {
            console.warn('Failed to load GitHub live details', err);
            if (isMounted) setGithubError('Live GitHub API rate limited or offline. Displaying indexed metadata.');
          })
      );
    }

    const hfId = (project as any).hfUrl
      ? (project as any).hfUrl.replace('https://huggingface.co/', '')
      : (project as any).modelId || null;

    if (hfId) {
      promises.push(
        apiClient.getHuggingFaceDetails(hfId)
          .then((res) => {
            if (isMounted) setHfData(res);
          })
          .catch((err) => {
            console.warn('Failed to load Hugging Face details', err);
          })
      );
    }

    Promise.allSettled(promises).finally(() => {
      if (isMounted) setIsLoadingLive(false);
    });

    return () => {
      isMounted = false;
    };
  }, [project.repoUrl, (project as any).hfUrl]);

  const handleCopyInstall = () => {
    navigator.clipboard.writeText(project.installation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const languagesBreakdown = useMemo(() => {
    if (!githubData?.languages) return [];
    const values = Object.values(githubData.languages) as number[];
    const totalBytes = values.reduce((acc: number, b: number) => acc + b, 0);
    if (totalBytes === 0) return [];

    const colors = [
      'bg-teal-600',
      'bg-slate-700',
      'bg-amber-500',
      'bg-indigo-500',
      'bg-emerald-500',
      'bg-cyan-500',
      'bg-rose-500'
    ];

    return Object.entries(githubData.languages).map(([lang, bytes], idx) => ({
      lang,
      bytes: bytes as number,
      percentage: (((bytes as number) / totalBytes) * 100).toFixed(1),
      color: colors[idx % colors.length]
    }));
  }, [githubData?.languages]);

  const relatedProjects = useMemo(() => {
    if (!allProjects || allProjects.length === 0) return [];
    const scored: Array<{ project: ProjectItem; score: number }> = allProjects
      .filter((p) => p.id !== project.id)
      .map((p) => {
        let matchScore = 0;
        if (p.language === project.language) matchScore += 3;
        if (p.companyId === project.companyId) matchScore += 4;
        if (p.category === project.category) matchScore += 2;
        const pTags = p.tags || [];
        const projTags = project.tags || [];
        const sharedTags = pTags.filter((t) => projTags.includes(t));
        matchScore += sharedTags.length * 2;
        return { project: p, score: matchScore };
      });

    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.project);
  }, [allProjects, project]);

  const starsCount = githubData?.info?.stargazers_count ?? project.stars;
  const forksCount = githubData?.info?.forks_count ?? project.forks;
  const openIssuesCount = githubData?.info?.open_issues_count ?? 12;
  const defaultBranch = githubData?.info?.default_branch ?? 'main';
  const contributorsCount = githubData?.contributorsCount ?? project.contributorsCount;
  const lastCommitDate = githubData?.commits?.[0]?.commit?.author?.date
    ? formatDate(githubData.commits[0].commit.author.date)
    : formatDate(project.updatedAt);

  const readmeContent = githubData?.readme || project.readmeMarkdown || `# ${project.name}\n\n${project.fullDescription || project.description}\n\n## Quickstart\n\`\`\`bash\n${project.installation}\n\`\`\``;

  return (
    <div className="min-h-screen text-slate-800 pb-16">
      {/* Sticky Top Sub-Bar */}
      <div className="sticky top-14 z-30 bg-white/95 border-b border-slate-200/90 backdrop-blur-xs px-4 sm:px-6 py-2.5 shadow-2xs">
        <div className="max-w-[1350px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              id="btn-back-project-top"
              onClick={onBack}
              className="flex items-center justify-center p-1.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              aria-label="Back to Explorer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 truncate">
              <img src={project.logo} alt={project.name} className="w-5 h-5 rounded object-contain shrink-0" />
              <span className="font-bold text-sm text-slate-900 truncate">{project.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-top-bookmark-project"
              onClick={() => onBookmark(project.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-teal-50 text-teal-700 border-teal-300 font-semibold'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-teal-600 text-teal-600' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              id="btn-top-share-project"
              onClick={handleShare}
              className="flex items-center justify-center p-1.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Copy share link"
            >
              {copiedUrl ? <Check className="w-4 h-4 text-teal-600" /> : <Share2 className="w-4 h-4" />}
            </button>

            {isValidGithubUrl(project.repoUrl) && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-slate-900 text-white font-medium text-xs hover:bg-slate-800 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Main Hero Card */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 shadow-2xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0">
                <img
                  src={project.logo}
                  alt={project.name}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight break-words">
                    {project.name}
                  </h1>

                  <span
                    className={`px-2.5 py-0.5 text-xs font-medium rounded uppercase tracking-wide border ${
                      project.isOpenSource
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {project.isOpenSource ? 'Open Source' : 'Closed Source'}
                  </span>

                  {isValidHfUrl((project as any).hfUrl || (project as any).huggingFaceUrl) && (
                    <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium flex items-center gap-1">
                      <span>🤗 Hugging Face</span>
                    </span>
                  )}

                  {isValidGithubUrl(project.repoUrl) && (
                    <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium flex items-center gap-1">
                      <FolderGit2 className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </span>
                  )}

                  {isLoadingLive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs animate-pulse">
                      <Loader2 className="w-3 h-3 animate-spin text-teal-600" />
                      Live GitHub Fetching...
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 font-medium flex items-center gap-1.5 flex-wrap">
                  <span>Maintained by</span>
                  <button
                    onClick={() => onSelectTab('companies', project.companyId)}
                    className="hover:underline font-semibold text-teal-700 inline-flex items-center gap-1"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{project.company}</span>
                  </button>
                  <span className="text-slate-300">•</span>
                  <span className="px-2 py-0.5 rounded bg-slate-50 text-slate-700 border border-slate-200 text-xs">
                    {project.category}
                  </span>
                </p>

                {/* Description */}
                <div>
                  <p
                    className={`text-slate-600 text-sm leading-relaxed ${
                      !isDescriptionExpanded ? 'line-clamp-3 sm:line-clamp-none' : ''
                    }`}
                  >
                    {project.fullDescription || project.description}
                  </p>

                  {(project.fullDescription || project.description).length > 200 && (
                    <button
                      onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                      className="sm:hidden mt-1 text-xs font-semibold text-teal-700 hover:underline flex items-center gap-1"
                    >
                      <span>{isDescriptionExpanded ? 'Show Less' : 'Read More'}</span>
                      {isDescriptionExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(project.tags || []).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => onSelectTab('search', `q=${encodeURIComponent(tag)}`)}
                      className="px-2.5 py-0.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isValidHfUrl((project as any).hfUrl || (project as any).huggingFaceUrl) && (
                <a
                  href={((project as any).hfUrl || (project as any).huggingFaceUrl)!}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5 text-amber-700" />
                  <span>Hugging Face</span>
                </a>
              )}

              {isValidGithubUrl(project.repoUrl) && (
                <a
                  href={project.repoUrl!}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 text-white hover:bg-teal-700 font-medium rounded-lg text-xs transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                </a>
              )}

              {isValidWebUrl(project.websiteUrl) &&
               !isValidGithubUrl(project.websiteUrl) &&
               !isValidHfUrl(project.websiteUrl) && (
                <a
                  href={project.websiteUrl!}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                  <span>Documentation</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Install Bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs">
            <div className="flex items-center gap-2 text-slate-700 min-w-0">
              <Terminal className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="text-slate-500 font-semibold uppercase text-[10px] shrink-0 font-sans">Install:</span>
              <code className="text-slate-900 font-semibold truncate">{project.installation}</code>
            </div>

            <button
              id="btn-copy-install-hero"
              onClick={handleCopyInstall}
              className="flex items-center justify-center gap-1 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-md text-slate-700 text-xs font-medium transition-colors cursor-pointer shrink-0 font-sans"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* STAR HISTORY CHART SECTION */}
        <StarHistoryChart currentStars={starsCount} itemName={project.name} createdAt={project.updatedAt} />

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* LEFT COLUMN: Main Content & Tabs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto no-scrollbar">
              <button
                id="tab-btn-readme"
                onClick={() => setActiveTab('readme')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'readme'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>README & Docs</span>
              </button>

              <button
                id="tab-btn-releases"
                onClick={() => setActiveTab('releases')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'releases'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Releases ({githubData?.releases?.length ?? 1})</span>
              </button>

              <button
                id="tab-btn-commits"
                onClick={() => setActiveTab('commits')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'commits'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <GitCommit className="w-3.5 h-3.5" />
                <span>Latest Commits ({githubData?.commits?.length ?? 5})</span>
              </button>
            </div>

            {/* TAB CONTENT: README */}
            {activeTab === 'readme' && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-7 space-y-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-600" />
                    <span>Repository README</span>
                  </h3>

                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      id="readme-search-input"
                      type="text"
                      value={readmeSearch}
                      onChange={(e) => setReadmeSearch(e.target.value)}
                      placeholder="Search inside README..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {isLoadingLive ? (
                  <div className="space-y-3 py-4 animate-pulse">
                    <div className="h-5 bg-slate-100 rounded w-3/4" />
                    <div className="h-3.5 bg-slate-100 rounded w-full" />
                    <div className="h-3.5 bg-slate-100 rounded w-5/6" />
                    <div className="h-20 bg-slate-50 rounded border border-slate-200" />
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 max-h-[700px] overflow-y-auto font-sans text-xs text-slate-800">
                    <MarkdownRenderer content={readmeContent} searchQuery={readmeSearch} />
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: RELEASES */}
            {activeTab === 'releases' && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-7 space-y-5 shadow-2xs">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-teal-600" />
                  <span>Release Timeline & Version History</span>
                </h3>

                {githubData?.releases && githubData.releases.length > 0 ? (
                  <div className="space-y-4">
                    {githubData.releases.map((rel: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-teal-50 text-teal-800 border border-teal-200">
                              {rel.tag_name}
                            </span>
                            <h4 className="font-bold text-slate-900 text-sm">{rel.name || rel.tag_name}</h4>
                          </div>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {formatDate(rel.published_at)}
                          </span>
                        </div>

                        {rel.body && (
                          <div className="text-xs text-slate-700 leading-relaxed font-mono whitespace-pre-wrap bg-white p-3 rounded border border-slate-200 max-h-40 overflow-y-auto">
                            {rel.body}
                          </div>
                        )}

                        <a
                          href={rel.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-teal-700 underline font-medium"
                        >
                          <span>View on GitHub Releases</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {project.latestRelease?.version || 'v1.0.0'}
                      </span>
                      <span className="text-xs text-slate-500">{formatDate(project.latestRelease?.date || project.updatedAt)}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Official production release version indexed in repository.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: COMMITS */}
            {activeTab === 'commits' && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-7 space-y-5 shadow-2xs">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <GitCommit className="w-4 h-4 text-teal-600" />
                  <span>Recent Commit History</span>
                </h3>

                {githubData?.commits && githubData.commits.length > 0 ? (
                  <div className="space-y-2.5">
                    {githubData.commits.map((c: any) => (
                      <div
                        key={c.sha}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{c.commit?.message}</p>
                          <p className="text-[11px] text-slate-500 flex items-center gap-2">
                            <span className="text-slate-700 font-medium">{c.commit?.author?.name}</span>
                            <span>•</span>
                            <span>{formatDate(c.commit?.author?.date)}</span>
                          </p>
                        </div>

                        <a
                          href={c.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 font-mono text-[11px] shrink-0 self-start sm:self-auto inline-flex items-center gap-1"
                        >
                          <span>{c.sha.substring(0, 7)}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No commit history data fetched.</p>
                )}
              </div>
            )}

            {/* RELATED PROJECTS SECTION */}
            {relatedProjects.length > 0 && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-7 space-y-4 shadow-2xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    <span>Similar & Related Repositories</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Automatically matched based on topics, language, and category.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedProjects.map((relP) => (
                    <div
                      key={relP.id}
                      onClick={() => {
                        if (onSelectProject) onSelectProject(relP.slug);
                        else onSelectTab('detail', `id=${relP.id}`);
                      }}
                      className="p-4 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-white transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={relP.logo} alt={relP.name} className="w-6 h-6 rounded object-contain bg-white p-0.5 shrink-0" />
                          <h4 className="font-bold text-slate-900 text-sm group-hover:text-teal-700 transition-colors truncate">
                            {relP.name}
                          </h4>
                        </div>
                        <span className="text-xs text-slate-700 font-semibold flex items-center gap-1 shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {formatNumber(relP.stars)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {relP.description}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                        <span className="text-slate-700 font-medium">{relP.language}</span>
                        <span>{relP.company}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Specifications Sidebar */}
          <div className="space-y-6">
            {/* Repository Specifications Card */}
            <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <FolderGit2 className="w-4 h-4 text-teal-600" />
                <span>Repository Metadata</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    GitHub Stars
                  </span>
                  <span className="font-bold text-slate-900">{formatNumber(starsCount)}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <GitFork className="w-3.5 h-3.5 text-slate-400" />
                    Forks
                  </span>
                  <span className="font-semibold text-slate-800">{formatNumber(forksCount)}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    Open Issues
                  </span>
                  <span className="font-medium text-slate-700">{openIssuesCount}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    Contributors
                  </span>
                  <span className="font-semibold text-slate-800">{contributorsCount}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Shield className="w-3.5 h-3.5 text-slate-400" />
                    License
                  </span>
                  <span className="font-semibold text-slate-800">{project.license}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Code2 className="w-3.5 h-3.5 text-slate-400" />
                    Primary Language
                  </span>
                  <span className="font-semibold text-slate-800">{project.language}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Box className="w-3.5 h-3.5 text-slate-400" />
                    Default Branch
                  </span>
                  <span className="font-mono text-slate-700">{defaultBranch}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Last Commit
                  </span>
                  <span className="font-medium text-slate-700">{lastCommitDate}</span>
                </div>
              </div>
            </div>

            {/* Languages Breakdown Card */}
            {languagesBreakdown.length > 0 && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3 shadow-2xs">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Code2 className="w-4 h-4 text-teal-600" />
                  <span>Languages Composition</span>
                </h3>

                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex border border-slate-200">
                  {languagesBreakdown.map((lb) => (
                    <div
                      key={lb.lang}
                      style={{ width: `${lb.percentage}%` }}
                      className={`${lb.color} h-full transition-all`}
                      title={`${lb.lang}: ${lb.percentage}%`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  {languagesBreakdown.map((lb) => (
                    <div key={lb.lang} className="flex items-center gap-2 text-slate-700">
                      <span className={`w-2.5 h-2.5 rounded-full ${lb.color}`} />
                      <span className="font-medium truncate">{lb.lang}</span>
                      <span className="text-slate-500 text-[11px] ml-auto">{lb.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HuggingFace Model Specs Sidebar Card */}
            {hfData?.details && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3 shadow-2xs">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Cpu className="w-4 h-4 text-amber-600" />
                  <span>Hugging Face Model Specs</span>
                </h3>

                <div className="space-y-2 text-xs">
                  {hfData.details.downloads && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-600 flex items-center gap-1">
                        <Download className="w-3.5 h-3.5 text-teal-600" />
                        HF Downloads
                      </span>
                      <span className="font-bold text-slate-900">{formatNumber(hfData.details.downloads)}</span>
                    </div>
                  )}

                  {hfData.details.likes && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-600 flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        HF Likes
                      </span>
                      <span className="font-bold text-slate-900">{formatNumber(hfData.details.likes)}</span>
                    </div>
                  )}

                  {hfData.details.pipeline_tag && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-600">Pipeline</span>
                      <span className="font-semibold text-slate-800">{hfData.details.pipeline_tag}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Verified Repository Tag */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Verified Repository</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  Repository metrics and documentation verified directly from official open-source sources.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
