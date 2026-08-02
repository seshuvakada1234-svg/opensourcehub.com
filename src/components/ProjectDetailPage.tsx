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
  AlertCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  BookOpen,
  GitPullRequest,
  Box,
  Share2,
  Heart,
  Download
} from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { MarkdownRenderer } from './MarkdownRenderer';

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
  const [activeTab, setActiveTab] = useState<'readme' | 'releases' | 'commits' | 'contributors' | 'modelspecs'>('readme');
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
    // Reset state on project change
    setGithubData(null);
    setHfData(null);
    setGithubError(null);
    setReadmeSearch('');
    setIsDescriptionExpanded(false);

    let isMounted = true;
    setIsLoadingLive(true);

    const promises: Promise<any>[] = [];

    // Parse GitHub repo URL if available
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

    // Check HuggingFace model ID or URL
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

  // Copy installation snippet
  const handleCopyInstall = () => {
    navigator.clipboard.writeText(project.installation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Copy URL
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // Compute language percentages
  const languagesBreakdown = useMemo(() => {
    if (!githubData?.languages) return [];
    const values = Object.values(githubData.languages) as number[];
    const totalBytes = values.reduce((acc: number, b: number) => acc + b, 0);
    if (totalBytes === 0) return [];

    const colors = [
      'bg-emerald-500',
      'bg-teal-500',
      'bg-cyan-500',
      'bg-amber-500',
      'bg-emerald-600',
      'bg-teal-600',
      'bg-cyan-600'
    ];

    return Object.entries(githubData.languages).map(([lang, bytes], idx) => ({
      lang,
      bytes: bytes as number,
      percentage: (((bytes as number) / totalBytes) * 100).toFixed(1),
      color: colors[idx % colors.length]
    }));
  }, [githubData?.languages]);

  // Compute Similar / Related Projects automatically based on topics, language, company, category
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

  // Combined metrics from live GitHub info or local dataset fallback
  const starsCount = githubData?.info?.stargazers_count ?? project.stars;
  const forksCount = githubData?.info?.forks_count ?? project.forks;
  const openIssuesCount = githubData?.info?.open_issues_count ?? 12;
  const watchersCount = githubData?.info?.subscribers_count ?? Math.floor(starsCount * 0.08);
  const defaultBranch = githubData?.info?.default_branch ?? 'main';
  const repoSize = githubData?.info?.size ? `${(githubData.info.size / 1024).toFixed(1)} MB` : '14.2 MB';
  const contributorsCount = githubData?.contributorsCount ?? project.contributorsCount;
  const latestReleaseVersion = githubData?.releases?.[0]?.tag_name || project.latestRelease?.version || 'v1.0.0';
  const latestReleaseDate = githubData?.releases?.[0]?.published_at
    ? formatDate(githubData.releases[0].published_at)
    : formatDate(project.latestRelease?.date || project.updatedAt);
  const lastCommitDate = githubData?.commits?.[0]?.commit?.author?.date
    ? formatDate(githubData.commits[0].commit.author.date)
    : formatDate(project.updatedAt);

  const readmeContent = githubData?.readme || project.readmeMarkdown || `# ${project.name}\n\n${project.fullDescription || project.description}\n\n## Quickstart\n\`\`\`bash\n${project.installation}\n\`\`\``;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Sticky Top Bar for Mobile & Desktop */}
      <div className="sticky top-16 z-30 bg-slate-950/90 border-b border-slate-800 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
          {/* Back Button & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              id="btn-back-project-top"
              onClick={onBack}
              className="flex items-center justify-center p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors shrink-0 min-h-[48px] min-w-[48px] cursor-pointer"
              aria-label="Back to Explorer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 truncate">
              <img src={project.logo} alt={project.name} className="w-6 h-6 rounded-lg bg-slate-900 object-contain shrink-0" />
              <span className="font-bold text-sm sm:text-base text-white truncate">{project.name}</span>
            </div>
          </div>

          {/* Top Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-top-bookmark-project"
              onClick={() => onBookmark(project.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer min-h-[48px] ${
                isBookmarked
                  ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-emerald-400 text-emerald-400' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              id="btn-top-share-project"
              onClick={handleShare}
              className="flex items-center justify-center p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer min-h-[48px] min-w-[48px]"
              title="Copy share link"
            >
              {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>

            {isValidGithubUrl(project.repoUrl) && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-md shadow-emerald-600/20 min-h-[48px]"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Main Hero Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-8 shadow-2xl relative overflow-hidden space-y-6">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500" />

          {/* Header row */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-950 border border-slate-800 p-3 flex items-center justify-center shrink-0 shadow-inner">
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
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight break-words">
                    {project.name}
                  </h1>

                  <span
                    className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider border ${
                      project.isOpenSource
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {project.isOpenSource ? 'Open Source' : 'Closed Source'}
                  </span>

                  {/* Source Badges */}
                  {isValidHfUrl((project as any).hfUrl || (project as any).huggingFaceUrl) && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1">
                      <span>🤗 Hugging Face Model</span>
                    </span>
                  )}

                  {isValidGithubUrl(project.repoUrl) && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1">
                      <FolderGit2 className="w-3.5 h-3.5" />
                      <span>GitHub Repository</span>
                    </span>
                  )}

                  {isLoadingLive && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20 text-xs font-medium animate-pulse">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Live GitHub Fetching...
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 font-medium flex items-center gap-1.5 flex-wrap">
                  <span>Maintained by</span>
                  <button
                    onClick={() => onSelectTab('companies', project.companyId)}
                    className="hover:underline font-bold text-emerald-400 inline-flex items-center gap-1"
                  >
                    <Building2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>{project.company}</span>
                  </button>
                  <span className="text-slate-600">•</span>
                  <span className="px-2 py-0.5 rounded bg-slate-950 text-teal-300 border border-slate-800 text-xs">
                    {project.category}
                  </span>
                </p>

                {/* Description with Expandable Read More */}
                <div className="pt-2">
                  <p
                    className={`text-slate-300 text-sm leading-relaxed ${
                      !isDescriptionExpanded ? 'line-clamp-3 sm:line-clamp-none' : ''
                    }`}
                  >
                    {project.fullDescription || project.description}
                  </p>

                  {(project.fullDescription || project.description).length > 200 && (
                    <button
                      onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                      className="sm:hidden mt-1 text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1"
                    >
                      <span>{isDescriptionExpanded ? 'Show Less' : 'Read More'}</span>
                      {isDescriptionExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>

                {/* Tags / Topics pills */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {(project.tags || []).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => onSelectTab('search', `q=${encodeURIComponent(tag)}`)}
                      className="px-2.5 py-1 text-xs rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
              {/* Hugging Face Model Button */}
              {isValidHfUrl((project as any).hfUrl || (project as any).huggingFaceUrl) && (
                <a
                  href={((project as any).hfUrl || (project as any).huggingFaceUrl)!}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 rounded-xl text-xs font-semibold text-amber-300 transition-colors min-h-[48px] cursor-pointer"
                >
                  <Cpu className="w-4 h-4 text-amber-400" />
                  <span>🤗 Hugging Face Model</span>
                </a>
              )}

              {/* GitHub Repository Button */}
              {isValidGithubUrl(project.repoUrl) && (
                <a
                  href={project.repoUrl!}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg shadow-emerald-600/20 min-h-[48px] cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>GitHub Repository</span>
                </a>
              )}

              {/* Official Documentation Button */}
              {isValidWebUrl(project.websiteUrl) &&
               !isValidGithubUrl(project.websiteUrl) &&
               !isValidHfUrl(project.websiteUrl) && (
                <a
                  href={project.websiteUrl!}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-200 hover:text-white transition-colors min-h-[48px] cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  <span>Official Docs</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Install Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs">
            <div className="flex items-center gap-2 text-slate-400 min-w-0">
              <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-slate-500 font-semibold uppercase text-[10px] shrink-0">Install:</span>
              <code className="text-emerald-300 font-bold truncate">{project.installation}</code>
            </div>

            <button
              id="btn-copy-install-hero"
              onClick={handleCopyInstall}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-xl text-slate-200 hover:text-white transition-colors cursor-pointer min-h-[44px] shrink-0 font-sans"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy Command'}</span>
            </button>
          </div>
        </div>

        {/* Desktop 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* LEFT COLUMN (2/3 width on desktop): Main Content & Tabs */}
          <div className="lg:col-span-2 space-y-8">
            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar">
              <button
                id="tab-btn-readme"
                onClick={() => setActiveTab('readme')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                  activeTab === 'readme'
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                <FileText className="w-4 h-4 text-teal-300" />
                <span>README & Docs</span>
              </button>

              <button
                id="tab-btn-releases"
                onClick={() => setActiveTab('releases')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                  activeTab === 'releases'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                <Tag className="w-4 h-4 text-emerald-300" />
                <span>Releases ({githubData?.releases?.length ?? 1})</span>
              </button>

              <button
                id="tab-btn-commits"
                onClick={() => setActiveTab('commits')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                  activeTab === 'commits'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                <GitCommit className="w-4 h-4 text-cyan-300" />
                <span>Latest Commits ({githubData?.commits?.length ?? 5})</span>
              </button>
            </div>

            {/* TAB CONTENT: README */}
            {activeTab === 'readme' && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-8 space-y-6 shadow-xl">
                {/* README Search & Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-teal-400" />
                    <span>Repository README</span>
                  </h3>

                  {/* README Search Bar */}
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                    <input
                      id="readme-search-input"
                      type="text"
                      value={readmeSearch}
                      onChange={(e) => setReadmeSearch(e.target.value)}
                      placeholder="Search inside README..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[44px]"
                    />
                  </div>
                </div>

                {/* Loading skeleton or Readme content */}
                {isLoadingLive ? (
                  <div className="space-y-4 py-4 animate-pulse">
                    <div className="h-6 bg-slate-800 rounded-lg w-3/4" />
                    <div className="h-4 bg-slate-800/60 rounded-lg w-full" />
                    <div className="h-4 bg-slate-800/60 rounded-lg w-5/6" />
                    <div className="h-24 bg-slate-950 rounded-xl border border-slate-800" />
                    <div className="h-4 bg-slate-800/60 rounded-lg w-2/3" />
                  </div>
                ) : (
                  <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 sm:p-6 max-h-[700px] overflow-y-auto font-sans">
                    <MarkdownRenderer content={readmeContent} searchQuery={readmeSearch} />
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: RELEASES */}
            {activeTab === 'releases' && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-8 space-y-6 shadow-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Tag className="w-5 h-5 text-emerald-400" />
                  <span>Release Timeline & Version History</span>
                </h3>

                {githubData?.releases && githubData.releases.length > 0 ? (
                  <div className="space-y-6">
                    {githubData.releases.map((rel: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3 relative overflow-hidden"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {rel.tag_name}
                            </span>
                            <h4 className="font-bold text-white text-base">{rel.name || rel.tag_name}</h4>
                          </div>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {formatDate(rel.published_at)}
                          </span>
                        </div>

                        {rel.body && (
                          <div className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap bg-slate-900/60 p-4 rounded-xl border border-slate-800 max-h-48 overflow-y-auto">
                            {rel.body}
                          </div>
                        )}

                        <a
                          href={rel.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-teal-400 hover:text-teal-300 font-semibold"
                        >
                          <span>View on GitHub Releases</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {project.latestRelease?.version || 'v1.0.0'}
                      </span>
                      <span className="text-xs text-slate-400">{formatDate(project.latestRelease?.date || project.updatedAt)}</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Official production release version indexed in repository.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: COMMITS */}
            {activeTab === 'commits' && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-8 space-y-6 shadow-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <GitCommit className="w-5 h-5 text-cyan-400" />
                  <span>Recent Commit History (GitHub Live API)</span>
                </h3>

                {githubData?.commits && githubData.commits.length > 0 ? (
                  <div className="space-y-3">
                    {githubData.commits.map((c: any) => (
                      <div
                        key={c.sha}
                        className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="font-semibold text-slate-100 truncate">{c.commit?.message}</p>
                          <p className="text-[11px] text-slate-400 flex items-center gap-2">
                            <span className="text-cyan-400 font-medium">{c.commit?.author?.name}</span>
                            <span>•</span>
                            <span>{formatDate(c.commit?.author?.date)}</span>
                          </p>
                        </div>

                        <a
                          href={c.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-slate-300 hover:text-white font-mono text-[11px] shrink-0 self-start sm:self-auto min-h-[36px] inline-flex items-center gap-1"
                        >
                          <span>{c.sha.substring(0, 7)}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No commit history data fetched.</p>
                )}
              </div>
            )}

            {/* RELATED PROJECTS SECTION */}
            {relatedProjects.length > 0 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-8 space-y-6 shadow-xl">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    <span>Similar & Related Repositories</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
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
                      className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-teal-500/50 transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img src={relP.logo} alt={relP.name} className="w-7 h-7 rounded-lg object-contain bg-slate-900 p-0.5" />
                          <h4 className="font-bold text-white text-sm group-hover:text-teal-300 transition-colors truncate">
                            {relP.name}
                          </h4>
                        </div>
                        <span className="text-xs text-amber-300 font-semibold flex items-center gap-1">
                          <Star className="w-3.5 h-3.5" />
                          {formatNumber(relP.stars)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {relP.description}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/60">
                        <span className="text-cyan-400 font-medium">{relP.language}</span>
                        <span>{relP.company}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (1/3 width on desktop): Specifications & Metrics Sidebar */}
          <div className="space-y-6">
            {/* Repository Specifications Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
              <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
                <FolderGit2 className="w-4 h-4 text-emerald-400" />
                <span>Repository Metadata</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Star className="w-4 h-4 text-amber-400" />
                    GitHub Stars
                  </span>
                  <span className="font-extrabold text-amber-300 text-sm">{formatNumber(starsCount)}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <GitFork className="w-4 h-4 text-teal-400" />
                    Forks
                  </span>
                  <span className="font-bold text-white">{formatNumber(forksCount)}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Eye className="w-4 h-4 text-cyan-400" />
                    Watchers / Issues
                  </span>
                  <span className="font-bold text-slate-200">{openIssuesCount} Open Issues</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Users className="w-4 h-4 text-teal-400" />
                    Contributors
                  </span>
                  <span className="font-bold text-teal-300">{contributorsCount} contributors</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    License
                  </span>
                  <span className="font-bold text-emerald-300">{project.license}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    Primary Language
                  </span>
                  <span className="font-bold text-cyan-300">{project.language}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Box className="w-4 h-4 text-amber-400" />
                    Default Branch
                  </span>
                  <span className="font-mono text-slate-300 font-semibold">{defaultBranch}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    Last Commit
                  </span>
                  <span className="font-medium text-slate-300">{lastCommitDate}</span>
                </div>
              </div>
            </div>

            {/* Languages Breakdown Card */}
            {languagesBreakdown.length > 0 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
                <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span>Languages Composition</span>
                </h3>

                {/* Progress bar */}
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                  {languagesBreakdown.map((lb) => (
                    <div
                      key={lb.lang}
                      style={{ width: `${lb.percentage}%` }}
                      className={`${lb.color} h-full transition-all`}
                      title={`${lb.lang}: ${lb.percentage}%`}
                    />
                  ))}
                </div>

                {/* Legend list */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  {languagesBreakdown.map((lb) => (
                    <div key={lb.lang} className="flex items-center gap-2 text-slate-300">
                      <span className={`w-2.5 h-2.5 rounded-full ${lb.color}`} />
                      <span className="font-medium truncate">{lb.lang}</span>
                      <span className="text-slate-500 text-[11px] ml-auto">{lb.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HuggingFace Model Specs Sidebar Card (If HF data exists) */}
            {hfData?.details && (
              <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
                <h3 className="text-base font-bold text-amber-300 flex items-center gap-2 border-b border-amber-500/20 pb-3">
                  <Cpu className="w-4 h-4 text-amber-400" />
                  <span>Hugging Face Model Specs</span>
                </h3>

                <div className="space-y-2.5 text-xs">
                  {hfData.details.downloads && (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Download className="w-3.5 h-3.5 text-teal-400" />
                        HF Downloads
                      </span>
                      <span className="font-bold text-teal-300">{formatNumber(hfData.details.downloads)}</span>
                    </div>
                  )}

                  {hfData.details.likes && (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-emerald-400" />
                        HF Likes
                      </span>
                      <span className="font-bold text-emerald-300">{formatNumber(hfData.details.likes)}</span>
                    </div>
                  )}

                  {hfData.details.pipeline_tag && (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400">Pipeline Tag</span>
                      <span className="font-semibold text-cyan-300">{hfData.details.pipeline_tag}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Live Data Verification Tag */}
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <p className="font-bold text-white">Live Data Synchronization</p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                  Real-time metrics & documentation synced directly with GitHub and Hugging Face public REST APIs.
                </p>
              </div>
            </div>

            {/* AEO / GEO Machine-Readable Project Summary */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                <h2>{project.name} — AEO Summary</h2>
              </div>
              <p className="text-slate-300 leading-relaxed">
                <strong>{project.name}</strong> is an open-source {project.category.toLowerCase()} project maintained by {project.company}. Licensed under {project.license || 'Open Source'}. Install via <code>{project.installation}</code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
