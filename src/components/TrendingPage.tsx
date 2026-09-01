import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrendingUp,
  Star,
  GitFork,
  Flame,
  Search,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  Code2,
  Calendar,
  Clock,
  Tag,
  AlertCircle,
  CheckCircle2,
  Award,
  BookOpen,
  SlidersHorizontal,
  ChevronLeft
} from 'lucide-react';
import { TrendingRepo, TrendingPeriod, TrendingCategory, TrendingSortBy, TrendingStats, AnyItem } from '../types';
import { apiClient } from '../services/apiClient';
import { LANGUAGE_COLORS } from '../services/trendingService';

interface TrendingPageProps {
  onSelectTab: (tab: string, param?: string) => void;
  onSelectItem?: (item: AnyItem) => void;
}

const CATEGORIES: { id: TrendingCategory; label: string; icon?: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai-ml', label: 'AI & ML' },
  { id: 'ai-agents', label: 'AI Agents' },
  { id: 'llms', label: 'LLMs' },
  { id: 'coding', label: 'Coding' },
  { id: 'web', label: 'Web Development' },
  { id: 'devtools', label: 'Developer Tools' },
  { id: 'mcp', label: 'MCP' },
  { id: 'rag', label: 'RAG' },
  { id: 'computer-vision', label: 'Computer Vision' },
  { id: 'image-gen', label: 'Image Generation' },
  { id: 'video', label: 'Video' },
  { id: 'voice', label: 'Voice & Speech' },
  { id: 'data', label: 'Data & Databases' },
  { id: 'infra', label: 'Infrastructure & Cloud' },
  { id: 'security', label: 'Security' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'other', label: 'Other' }
];

const PERIOD_LABELS: Record<TrendingPeriod, string> = {
  today: 'Today',
  week: 'This Week',
  month: 'This Month'
};

const ITEMS_PER_PAGE = 20;

export const TrendingPage: React.FC<TrendingPageProps> = ({ onSelectTab, onSelectItem }) => {
  const [period, setPeriod] = useState<TrendingPeriod>('today');
  const [category, setCategory] = useState<TrendingCategory>('all');
  const [sortBy, setSortBy] = useState<TrendingSortBy>('trending');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [repos, setRepos] = useState<TrendingRepo[]>([]);
  const [stats, setStats] = useState<TrendingStats | null>(null);
  const [rankingMode, setRankingMode] = useState<'stars_gained' | 'active_velocity'>('active_velocity');
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [isLiveData, setIsLiveData] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce search query input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Fetch trending repositories from live GitHub API
  const fetchTrendingData = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsSyncing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const response = await apiClient.getTrending({
        period,
        category,
        query: debouncedQuery,
        sortBy,
        forceRefresh
      });

      if (Array.isArray(response.items) && response.items.length > 0) {
        setRepos(response.items);
        setStats(response.stats);
        setRankingMode(response.rankingMode);
        setLastSyncedAt(response.lastSyncedAt);
        setIsLiveData(response.isLiveData ?? true);
        setError(null);
      } else if (response.success && Array.isArray(response.items)) {
        setRepos(response.items);
        setStats(response.stats);
        setRankingMode(response.rankingMode);
        setLastSyncedAt(response.lastSyncedAt);
        setIsLiveData(response.isLiveData ?? true);
        setError(null);
      } else {
        setRepos([]);
        setError(response.error || 'GitHub Trending data is temporarily unavailable.');
      }
    } catch (err: any) {
      console.error('[TrendingPage] Error loading trending data:', err);
      setError('GitHub Trending data is temporarily unavailable. Please try again.');
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, [period, category, debouncedQuery, sortBy]);

  useEffect(() => {
    fetchTrendingData(false);
  }, [fetchTrendingData]);

  // Reset pagination when category, period, or sort changes
  const handleCategoryChange = (catId: TrendingCategory) => {
    setCategory(catId);
    setCurrentPage(1);
  };

  const handlePeriodChange = (p: TrendingPeriod) => {
    setPeriod(p);
    setCurrentPage(1);
  };

  const handleSortChange = (s: TrendingSortBy) => {
    setSortBy(s);
    setCurrentPage(1);
  };

  // Top 6 Highlighted Repositories
  const topSixRepos = useMemo(() => {
    return repos.slice(0, 6);
  }, [repos]);

  // Paginated Repositories for Directory View
  const totalPages = Math.ceil(repos.length / ITEMS_PER_PAGE) || 1;
  const paginatedRepos = useMemo(() => {
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return repos.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [repos, currentPage]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toLocaleString();
  };

  const formatTimeAgo = (dateStr: string) => {
    if (!dateStr) return 'Recently';
    const d = new Date(dateStr);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 30) return `${diffDays} days ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="w-full bg-[#F4F8FC] min-h-screen text-slate-800 pb-20 font-sans">
      
      {/* 1. DIRECTORY-STYLE PAGE HEADER */}
      <div className="bg-white border-b border-slate-200/90 py-8 lg:py-10 shadow-2xs">
        <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-3.5" aria-label="Breadcrumb">
            <button
              id="breadcrumb-home"
              onClick={() => onSelectTab('home')}
              className="hover:text-teal-700 transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-teal-700 font-semibold">Trending</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              {/* Small Label */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200/70 text-teal-800 text-xs font-bold uppercase tracking-wider mb-2.5">
                <Flame className="w-3.5 h-3.5 text-teal-600 fill-teal-600/20" />
                <span>GITHUB TRENDING</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight">
                Top Open Source Projects
              </h1>

              {/* Description */}
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
                Discover open-source repositories gaining attention across GitHub.
              </p>
            </div>

            {/* Period Selector Tabs: [ Today ] [ This Week ] [ This Month ] */}
            <div className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/90 self-start lg:self-center shadow-2xs">
              {(['today', 'week', 'month'] as TrendingPeriod[]).map((p) => {
                const isActive = period === p;
                return (
                  <button
                    key={p}
                    id={`trending-period-${p}`}
                    onClick={() => handlePeriodChange(p)}
                    className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-teal-800 shadow-xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                    }`}
                  >
                    {PERIOD_LABELS[p]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Data Freshness & Sync Banner */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-3">
              {isLiveData ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Live GitHub Data
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-800 bg-amber-50 border border-amber-200/60 px-2.5 py-1 rounded-md">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  Showing cached GitHub data
                </span>
              )}
              <span>
                Last synced: <span className="font-semibold text-slate-700">{lastSyncedAt ? formatTimeAgo(lastSyncedAt) : 'Just now'}</span>
              </span>
              <span className="hidden md:inline-block text-slate-300">•</span>
              <span className="hidden md:inline-block font-medium text-slate-600">
                {rankingMode === 'stars_gained'
                  ? `Top 100 repositories by stars gained ${period === 'today' ? 'today' : period === 'week' ? 'this week' : 'this month'}`
                  : 'Top 100 Active Open Source Repositories'}
              </span>
            </div>

            <button
              id="trending-sync-now-btn"
              onClick={() => fetchTrendingData(true)}
              disabled={isSyncing || isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 font-medium text-xs shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-teal-600' : 'text-slate-500'}`} />
              <span>{isSyncing ? 'Syncing GitHub...' : 'Sync Now'}</span>
            </button>
          </div>

        </div>
      </div>

      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-8">
        
        {/* 2. STATISTICS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          
          {/* Card 1: Repositories Tracked */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Repositories Tracked</span>
              <Layers className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {stats ? `${stats.repositoriesTracked}+` : 'Unavailable'}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Real-time open source repos</div>
          </div>

          {/* Card 2: Updated Today */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Updated Today</span>
              <Calendar className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {stats ? `${stats.updatedToday} repos` : 'Unavailable'}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Active commits & releases</div>
          </div>

          {/* Card 3: Top Repository */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">#1 Trending Repo</span>
              <Award className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-sm sm:text-base font-extrabold text-slate-900 truncate tracking-tight" title={stats?.topRepoName || ''}>
              {stats?.topRepoName || 'Unavailable'}
            </div>
            <div className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
              <span>{stats?.topRepoStars ? formatNumber(stats.topRepoStars) : '—'} stars</span>
            </div>
          </div>

        </div>

        {/* 3. CATEGORY FILTERS (HORIZONTAL SCROLL ON MOBILE, CLEAN CHIPS ON DESKTOP) */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-3 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600" />
              <span>Explore Categories</span>
            </div>
            <span className="text-xs text-slate-400 font-medium">{CATEGORIES.length} Categories</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            {CATEGORIES.map((cat) => {
              const isActive = category === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`trending-cat-${cat.id}`}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/70'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. SEARCH & SORT CONTROLS BAR */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-3 sm:p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="trending-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search repositories by name, owner, description..."
              className="w-full pl-9.5 pr-4 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sorting Dropdown / Tabs */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            <span className="text-xs font-medium text-slate-500 shrink-0">Sort By:</span>
            <div className="flex items-center bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/80 text-xs font-semibold">
              <button
                id="sort-trending"
                onClick={() => handleSortChange('trending')}
                className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
                  sortBy === 'trending'
                    ? 'bg-white text-teal-800 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🔥 Trending
              </button>
              <button
                id="sort-stars"
                onClick={() => handleSortChange('stars')}
                className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
                  sortBy === 'stars'
                    ? 'bg-white text-teal-800 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ⭐ Stars
              </button>
              <button
                id="sort-forks"
                onClick={() => handleSortChange('forks')}
                className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
                  sortBy === 'forks'
                    ? 'bg-white text-teal-800 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🍴 Forks
              </button>
              <button
                id="sort-updated"
                onClick={() => handleSortChange('updated')}
                className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
                  sortBy === 'updated'
                    ? 'bg-white text-teal-800 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🕒 Updated
              </button>
            </div>
          </div>

        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3 text-amber-900">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => fetchTrendingData(true)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-2xs cursor-pointer transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* LOADING SHIMMER STATE */}
        {isLoading && (
          <div className="space-y-6">
            {/* Top 6 Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs animate-pulse space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-full bg-slate-200"></div>
                    <div className="w-12 h-5 rounded-md bg-slate-200"></div>
                  </div>
                  <div className="w-3/4 h-5 rounded-md bg-slate-200"></div>
                  <div className="w-full h-10 rounded-md bg-slate-100"></div>
                  <div className="flex items-center justify-between pt-2">
                    <div className="w-20 h-4 rounded-md bg-slate-200"></div>
                    <div className="w-16 h-4 rounded-md bg-slate-200"></div>
                  </div>
                </div>
              ))}
            </div>

            {/* List Skeleton */}
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs animate-pulse flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-1/2">
                    <div className="w-7 h-7 rounded-full bg-slate-200"></div>
                    <div className="space-y-1.5 flex-1">
                      <div className="w-1/3 h-4 rounded-md bg-slate-200"></div>
                      <div className="w-2/3 h-3 rounded-md bg-slate-100"></div>
                    </div>
                  </div>
                  <div className="w-24 h-4 rounded-md bg-slate-200"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. TOP 6 HIGHLIGHTED REPOSITORIES SECTION */}
        {!isLoading && topSixRepos.length > 0 && !debouncedQuery && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-amber-50 border border-amber-200 text-amber-600">
                  <Flame className="w-4 h-4 fill-amber-500/20" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  Top Trending Highlights
                </h2>
              </div>
              <span className="text-xs text-slate-500 font-medium">Rank #1 to #6</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {topSixRepos.map((repo) => {
                const rankColor =
                  repo.rank === 1
                    ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300'
                    : repo.rank === 2
                    ? 'bg-slate-300 text-slate-900 ring-2 ring-slate-200'
                    : repo.rank === 3
                    ? 'bg-amber-700/80 text-white ring-2 ring-amber-600/40'
                    : 'bg-slate-100 text-slate-700';

                return (
                  <div
                    key={repo.id}
                    id={`trending-highlight-card-${repo.id}`}
                    className="bg-white border border-slate-200/90 hover:border-teal-300/80 rounded-xl p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Top Row: Owner Avatar & Rank Badge */}
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={repo.owner.avatarUrl}
                            alt={repo.owner.login}
                            className="w-8 h-8 rounded-lg border border-slate-200/80 object-cover shrink-0"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                          <span className="text-xs font-semibold text-slate-500 truncate">
                            {repo.owner.login}
                          </span>
                        </div>

                        <span className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${rankColor}`}>
                          #{repo.rank}
                        </span>
                      </div>

                      {/* Repo Name */}
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-1">
                        {repo.name}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed h-9">
                        {repo.description || 'No repository description provided.'}
                      </p>

                      {/* Topics */}
                      {repo.topics && repo.topics.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 mt-3">
                          {repo.topics.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom Metadata & GitHub Link */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        {/* Stars */}
                        <div className="flex items-center gap-1 text-slate-700 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          <span>{formatNumber(repo.stars)}</span>
                        </div>

                        {/* Stars gained */}
                        {repo.starsGained !== null && repo.starsGained !== undefined && repo.starsGained > 0 && (
                          <div className="flex items-center gap-0.5 text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded-md font-bold text-[10px]">
                            <Flame className="w-3 h-3 text-teal-600 fill-teal-600/30" />
                            <span>+{formatNumber(repo.starsGained)} {period}</span>
                          </div>
                        )}

                        {/* Language */}
                        {repo.language && (
                          <div className="hidden sm:flex items-center gap-1 text-slate-500 font-medium text-[11px]">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: repo.languageColor || '#64748b' }}
                            ></span>
                            <span>{repo.language}</span>
                          </div>
                        )}
                      </div>

                      {/* GitHub Link Button */}
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100/70 px-2 py-1 rounded-md transition-colors"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. TOP 100 DIRECTORY LIST */}
        {!isLoading && repos.length > 0 && (
          <div className="space-y-4">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  All Trending Repositories
                </h2>
                <p className="text-xs text-slate-500">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, repos.length)} of {repos.length} tracked repositories
                </p>
              </div>

              {/* Page Number Chips */}
              <div className="flex items-center gap-1 self-start sm:self-auto text-xs">
                {[...Array(totalPages)].map((_, i) => {
                  const pNum = i + 1;
                  const isActive = currentPage === pNum;
                  return (
                    <button
                      key={pNum}
                      onClick={() => setCurrentPage(pNum)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-teal-600 text-white shadow-2xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* List Cards */}
            <div className="space-y-3">
              {paginatedRepos.map((repo) => (
                <div
                  key={repo.id}
                  id={`trending-list-card-${repo.id}`}
                  className="bg-white border border-slate-200/90 hover:border-teal-300/80 rounded-xl p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                >
                  {/* Left Column: Rank + Repo Info */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    
                    {/* Rank Badge */}
                    <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center font-black text-xs text-slate-700 shrink-0 group-hover:bg-teal-50 group-hover:text-teal-800 transition-colors">
                      #{repo.rank}
                    </div>

                    {/* Owner Avatar */}
                    <img
                      src={repo.owner.avatarUrl}
                      alt={repo.owner.login}
                      className="w-8 h-8 rounded-lg border border-slate-200 object-cover shrink-0 mt-0.5"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />

                    {/* Name & Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={repo.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-sm sm:text-base text-slate-900 hover:text-teal-700 transition-colors flex items-center gap-1"
                        >
                          <span>{repo.fullName}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 transition-colors shrink-0" />
                        </a>

                        {/* License badge */}
                        {repo.license?.spdxId && repo.license.spdxId !== 'NOASSERTION' && (
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/60">
                            {repo.license.spdxId}
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {repo.description || 'No description provided.'}
                      </p>

                      {/* Topics */}
                      {repo.topics && repo.topics.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {repo.topics.slice(0, 5).map((topic) => (
                            <button
                              key={topic}
                              onClick={() => {
                                setSearchQuery(topic);
                              }}
                              className="text-[10px] font-medium bg-slate-50 text-slate-600 hover:text-teal-700 hover:bg-teal-50 px-1.5 py-0.5 rounded border border-slate-200/50 transition-colors cursor-pointer"
                            >
                              #{topic}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Right Column: Stars, Forks, Language, Updated Date */}
                  <div className="flex items-center justify-between md:justify-end gap-3.5 sm:gap-5 text-xs pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                    
                    {/* Language */}
                    {repo.language && (
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium text-xs">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: repo.languageColor || '#64748b' }}
                        ></span>
                        <span>{repo.language}</span>
                      </div>
                    )}

                    {/* Total Stars */}
                    <div className="flex items-center gap-1 text-slate-900 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{formatNumber(repo.stars)}</span>
                    </div>

                    {/* Forks */}
                    <div className="hidden sm:flex items-center gap-1 text-slate-500 font-medium">
                      <GitFork className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatNumber(repo.forks)}</span>
                    </div>

                    {/* Stars Gained (if snapshot available) */}
                    {repo.starsGained !== null && repo.starsGained !== undefined && repo.starsGained > 0 && (
                      <div className="flex items-center gap-1 text-teal-700 bg-teal-50 border border-teal-200/60 px-2 py-0.5 rounded-md font-bold text-xs">
                        <Flame className="w-3.5 h-3.5 text-teal-600 fill-teal-600/30" />
                        <span>+{formatNumber(repo.starsGained)}</span>
                      </div>
                    )}

                    {/* Updated date */}
                    <div className="hidden lg:flex items-center gap-1 text-slate-400 text-[11px]">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimeAgo(repo.pushedAt || repo.updatedAt)}</span>
                    </div>

                    {/* View on GitHub Button */}
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-600 text-slate-700 hover:text-white font-semibold text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                  </div>

                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4">
              <button
                id="trending-prev-page-btn"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="text-xs font-medium text-slate-600">
                Page <span className="font-bold text-slate-900">{currentPage}</span> of <span className="font-bold text-slate-900">{totalPages}</span>
              </div>

              <button
                id="trending-next-page-btn"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* EMPTY SEARCH RESULTS STATE */}
        {!isLoading && repos.length === 0 && !error && (
          <div className="bg-white border border-slate-200/90 rounded-xl p-12 text-center shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No repositories found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No trending GitHub repositories matched your search query or category filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setCategory('all');
              }}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-lg shadow-2xs cursor-pointer transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* 7. FOOTER ATTRIBUTION & DISCLAIMER */}
        <div className="text-center pt-6 pb-2 text-xs text-slate-400 border-t border-slate-200/80">
          <p>
            Repository data is sourced directly from the official GitHub REST API. Star metrics and repository statistics are synchronized continuously.
          </p>
        </div>

      </div>

    </div>
  );
};
