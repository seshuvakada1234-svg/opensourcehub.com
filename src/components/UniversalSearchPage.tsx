import React, { useState, useEffect, useMemo } from 'react';
import { AnyItem, ModelItem, AgentItem, ProjectItem } from '../types';
import { formatNumber, formatDate } from '../lib/utils';
import { useSearch } from '../context/SearchContext';
import {
  parseAndExpandQuery,
  calculateRelevanceScore,
  classifyVoiceCategory,
  VoiceCategoryGroup,
  getItemBadges
} from '../lib/searchUtils';
import {
  Search,
  Cpu,
  Bot,
  FolderGit2,
  Building2,
  Star,
  Download,
  GitFork,
  Shield,
  Clock,
  ArrowUpDown,
  ArrowRight,
  Mic,
  Volume2,
  Radio,
  Layers,
  Globe,
  ExternalLink,
  Sparkles,
  LayoutGrid,
  ListFilter,
  Code2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Flame,
  Filter,
  Database,
  AlertTriangle,
  Loader2,
  X
} from 'lucide-react';

interface UniversalSearchProps {
  initialQuery?: string;
  initialType?: string;
  initialCompany?: string;
  items?: AnyItem[];
  onSelectItem: (item: AnyItem) => void;
  onSelectTab: (tab: string, param?: string) => void;
  apiError?: string | null;
  errorType?: 'network' | 'server' | 'api' | null;
  onRetrySearch?: () => void;
}

const PRESET_SEARCH_TOPICS = [
  'DeepSeek-R1',
  'Coding Agent',
  'Text to Video',
  'Image Generation',
  'Voice AI',
  'MCP',
  'RAG',
  'LLM',
  'OCR',
  'Ollama'
];

const POPULAR_LANGUAGES = [
  'All Languages',
  'Python',
  'TypeScript',
  'Rust',
  'C++',
  'Go',
  'JavaScript',
  'Jupyter Notebook',
  'C#'
];

const POPULAR_LICENSES = [
  'All Licenses',
  'MIT',
  'Apache 2.0',
  'BSD-3-Clause',
  'GPL-3.0',
  'Llama 3.3 Community',
  'OpenRAIL',
  'CC-BY-4.0'
];

const VOICE_CATEGORIES: {
  name: VoiceCategoryGroup;
  icon: React.ElementType;
  color: string;
  badgeBg: string;
  description: string;
}[] = [
  {
    name: 'Voice AI Agents',
    icon: Bot,
    color: 'text-teal-600',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    description: 'Autonomous voice bots, conversational AI agents, and speech assistants.'
  },
  {
    name: 'Speech-to-Text',
    icon: Mic,
    color: 'text-emerald-600',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Automatic speech recognition (ASR), transcription, and audio alignment.'
  },
  {
    name: 'Text-to-Speech',
    icon: Volume2,
    color: 'text-sky-600',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    description: 'Voice synthesis, expressive TTS models, and neural audio generation.'
  },
  {
    name: 'Real-time Voice Models',
    icon: Radio,
    color: 'text-amber-600',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'Full-duplex conversational voice models with ultra-low streaming latency.'
  },
  {
    name: 'Audio Frameworks',
    icon: Layers,
    color: 'text-indigo-600',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    description: 'Toolkits, processing engines, and libraries for audio signals and speech.'
  }
];

export const UniversalSearchPage: React.FC<UniversalSearchProps> = ({
  items: propsItems,
  onSelectItem,
  onSelectTab,
  apiError: propsApiError = null,
  errorType: propsErrorType = null,
  onRetrySearch: propsOnRetrySearch
}) => {
  const searchCtx = useSearch();

  const query = searchCtx.query;
  const setQuery = searchCtx.setQuery;
  const typeFilter = searchCtx.typeFilter;
  const setTypeFilter = searchCtx.setTypeFilter;
  const categoryFilter = searchCtx.categoryFilter;
  const setCategoryFilter = searchCtx.setCategoryFilter;
  const languageFilter = searchCtx.languageFilter;
  const setLanguageFilter = searchCtx.setLanguageFilter;
  const licenseFilter = searchCtx.licenseFilter;
  const setLicenseFilter = searchCtx.setLicenseFilter;
  const companyFilter = searchCtx.companyFilter;
  const setCompanyFilter = searchCtx.setCompanyFilter;
  const isOpenSourceOnly = searchCtx.isOpenSourceOnly;
  const setIsOpenSourceOnly = searchCtx.setIsOpenSourceOnly;
  const sortBy = searchCtx.sortBy;
  const setSortBy = searchCtx.setSortBy;

  const contextItems = searchCtx.items;
  const isLoading = searchCtx.isLoading;
  const isSearching = searchCtx.isSearching;
  const apiError = searchCtx.apiError || propsApiError;
  const errorType = searchCtx.errorType || propsErrorType;
  const retrySearch = searchCtx.retrySearch || propsOnRetrySearch;

  const [isMobileFilterModalOpen, setIsMobileFilterModalOpen] = useState(false);

  // Effective items pool
  const sourceItems = useMemo(() => {
    if (contextItems.length > 0) return contextItems;
    if (propsItems && propsItems.length > 0) return propsItems;
    return contextItems;
  }, [contextItems, propsItems]);

  const [forceGroupedView, setForceGroupedView] = useState<boolean>(false);

  // Pagination state (24 results per page for clean 3-col grid)
  const ITEMS_PER_PAGE = 24;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [paginationMode, setPaginationMode] = useState<'paged' | 'infinite'>('paged');
  const [visibleCount, setVisibleCount] = useState<number>(ITEMS_PER_PAGE);

  // Reset page when any filter changes
  useEffect(() => {
    setCurrentPage(1);
    setVisibleCount(ITEMS_PER_PAGE);
  }, [query, typeFilter, categoryFilter, languageFilter, licenseFilter, companyFilter, isOpenSourceOnly, sortBy]);

  // Extract unique categories
  const categories = useMemo(() => {
    return Array.from(
      new Set(
        sourceItems
          .map((i) => ('category' in i ? i.category : null))
          .filter(Boolean) as string[]
      )
    );
  }, [sourceItems]);

  // Parse and expand search query
  const expandedQuery = useMemo(() => {
    return query.trim() ? parseAndExpandQuery(query) : null;
  }, [query]);

  const isVoiceSearch = expandedQuery?.isVoiceQuery || false;

  // Filter & Score items
  const filteredAndSortedItems = useMemo(() => {
    let list = sourceItems.filter((item) => {
      // Type filter
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;

      // Open Source filter
      if (isOpenSourceOnly) {
        if (item.type === 'company') return true;
        if (!(item as ModelItem | AgentItem | ProjectItem).isOpenSource) return false;
      }

      // Company filter
      if (companyFilter && companyFilter !== 'all') {
        if (item.type === 'company') {
          if (item.slug !== companyFilter && item.name.toLowerCase() !== companyFilter) return false;
        } else {
          if (item.companyId !== companyFilter && item.company.toLowerCase() !== companyFilter)
            return false;
        }
      }

      // Category filter
      if (categoryFilter !== 'all') {
        if (!('category' in item) || item.category !== categoryFilter) return false;
      }

      // Language filter
      if (languageFilter !== 'All Languages') {
        const langLower = languageFilter.toLowerCase();
        const itemLang = 'language' in item ? (item as ProjectItem).language.toLowerCase() : '';
        const supportedLangs = 'supportedLanguages' in item ? (item as ModelItem).supportedLanguages.map((l) => l.toLowerCase()) : [];
        const frameworkLang = 'framework' in item ? (item as AgentItem).framework.toLowerCase() : '';

        const matchesLang =
          itemLang.includes(langLower) ||
          supportedLangs.some((l) => l.includes(langLower)) ||
          frameworkLang.includes(langLower);

        if (!matchesLang) return false;
      }

      // License filter
      if (licenseFilter !== 'All Licenses') {
        const licLower = licenseFilter.toLowerCase();
        const itemLic = 'license' in item ? (item as any).license.toLowerCase() : '';
        if (!itemLic.includes(licLower)) return false;
      }

      // Semantic relevance matching if query present
      if (expandedQuery) {
        const score = calculateRelevanceScore(item, expandedQuery);
        if (score > 0) return true;

        const rawLower = expandedQuery.normalized;
        const words = rawLower.split(/\s+/).filter((w) => w.length > 1);
        const nameLower = item.name.toLowerCase();
        const descLower = item.description.toLowerCase();
        const companyLower = 'company' in item ? item.company.toLowerCase() : '';
        const tagMatch = 'tags' in item ? item.tags.some((t) => words.some((w) => t.toLowerCase().includes(w))) : false;

        return (
          nameLower.includes(rawLower) ||
          descLower.includes(rawLower) ||
          words.some((w) => nameLower.includes(w) || descLower.includes(w) || companyLower.includes(w)) ||
          tagMatch
        );
      }

      return true;
    });

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'stars') {
        const sA = 'stars' in a ? a.stars : 'likes' in a ? a.likes : 0;
        const sB = 'stars' in b ? b.stars : 'likes' in b ? b.likes : 0;
        return sB - sA;
      }
      if (sortBy === 'downloads') {
        const dA = 'downloads' in a ? a.downloads : 0;
        const dB = 'downloads' in b ? b.downloads : 0;
        return dB - dA;
      }
      if (sortBy === 'updated') {
        const uA = 'updatedAt' in a ? new Date(a.updatedAt).getTime() : 0;
        const uB = 'updatedAt' in b ? new Date(b.updatedAt).getTime() : 0;
        return uB - uA;
      }
      if (sortBy === 'trending') {
        const rA = 'trendingRank' in a && a.trendingRank ? a.trendingRank : 99;
        const rB = 'trendingRank' in b && b.trendingRank ? b.trendingRank : 99;
        return rA - rB;
      }

      if (expandedQuery) {
        const scoreA = calculateRelevanceScore(a, expandedQuery);
        const scoreB = calculateRelevanceScore(b, expandedQuery);
        if (scoreB !== scoreA) return scoreB - scoreA;
      }

      const rA = 'trendingRank' in a && a.trendingRank ? a.trendingRank : 99;
      const rB = 'trendingRank' in b && b.trendingRank ? b.trendingRank : 99;
      return rA - rB;
    });

    return list;
  }, [sourceItems, typeFilter, isOpenSourceOnly, companyFilter, categoryFilter, languageFilter, licenseFilter, expandedQuery, sortBy]);

  const totalResults = filteredAndSortedItems.length;
  const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE) || 1;

  const paginatedItems = useMemo(() => {
    if (paginationMode === 'infinite') {
      return filteredAndSortedItems.slice(0, visibleCount);
    }
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedItems, currentPage, paginationMode, visibleCount]);

  const showGroupedView = forceGroupedView || isVoiceSearch;

  const groupedItems: Record<VoiceCategoryGroup, AnyItem[]> = useMemo(() => {
    const groups: Record<VoiceCategoryGroup, AnyItem[]> = {
      'Voice AI Agents': [],
      'Speech-to-Text': [],
      'Text-to-Speech': [],
      'Real-time Voice Models': [],
      'Audio Frameworks': []
    };

    if (showGroupedView) {
      filteredAndSortedItems.forEach((item) => {
        const groupName = classifyVoiceCategory(item);
        groups[groupName].push(item);
      });
    }

    return groups;
  }, [filteredAndSortedItems, showGroupedView]);

  // Clean White Directory Result Card
  const renderCard = (item: AnyItem) => {
    const isOpenSource = 'isOpenSource' in item ? item.isOpenSource : true;
    const companyName = 'company' in item ? item.company : item.name;
    const starsVal = 'stars' in item ? item.stars : 'likes' in item ? item.likes : undefined;
    const downloadsVal = 'downloads' in item && item.downloads > 0 ? item.downloads : undefined;
    const licenseVal = 'license' in item ? item.license : null;
    const updatedAtVal = 'updatedAt' in item ? item.updatedAt : null;
    const itemCategory = 'category' in item ? item.category : item.type.toUpperCase();

    // Specific specs based on type
    const isModel = item.type === 'model';
    const isAgent = item.type === 'agent';
    const isProject = item.type === 'project';

    const paramsVal = isModel ? (item as ModelItem).modelSizes?.[0] : null;
    const contextVal = isModel ? (item as ModelItem).contextLength : null;
    const frameworkVal = isAgent ? (item as AgentItem).framework : null;
    const languageVal = isProject ? (item as ProjectItem).language : null;

    return (
      <div
        key={item.id}
        id={`search-card-${item.type}-${item.slug}`}
        onClick={() => onSelectItem(item)}
        className="group relative flex flex-col justify-between bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-5 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer h-full hover:-translate-y-0.5"
      >
        <div className="space-y-3">
          {/* Header Row: Logo, Title, Organization, Rating */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
                {item.logo ? (
                  <img
                    src={item.logo}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : isModel ? (
                  <Cpu className="w-5 h-5 text-teal-600" />
                ) : isAgent ? (
                  <Bot className="w-5 h-5 text-teal-600" />
                ) : (
                  <FolderGit2 className="w-5 h-5 text-teal-600" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-slate-900 text-base group-hover:text-teal-700 transition-colors line-clamp-1">
                  {item.name}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 truncate">
                  <span className="font-medium text-slate-600">{companyName}</span>
                </div>
              </div>
            </div>

            {/* Popularity / Stars */}
            {starsVal !== undefined && starsVal > 0 ? (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/60 text-amber-700 text-xs font-semibold shrink-0">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                <span>{formatNumber(starsVal)}</span>
              </div>
            ) : downloadsVal !== undefined && downloadsVal > 0 ? (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200/60 text-teal-700 text-xs font-semibold shrink-0">
                <Download className="w-3 h-3 text-teal-600" />
                <span>{formatNumber(downloadsVal)}</span>
              </div>
            ) : null}
          </div>

          {/* Badges: Category & Open Source */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200/80">
              {itemCategory}
            </span>

            {isOpenSource && (
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                Open Source
              </span>
            )}

            {licenseVal && licenseVal !== 'No official data available.' && (
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200">
                {licenseVal}
              </span>
            )}
          </div>

          {/* Short Description */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal">
            {item.description}
          </p>

          {/* Key Details Grid */}
          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
            {isModel && (
              <>
                <div>
                  <span className="text-slate-400 block text-[10px]">Parameters</span>
                  <span className="font-medium text-slate-800">{paramsVal || 'Open Weights'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Context</span>
                  <span className="font-medium text-slate-800">{contextVal || 'Standard'}</span>
                </div>
              </>
            )}

            {isAgent && (
              <>
                <div>
                  <span className="text-slate-400 block text-[10px]">Framework</span>
                  <span className="font-medium text-slate-800">{frameworkVal || 'Autonomous'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">License</span>
                  <span className="font-medium text-slate-800">{licenseVal || 'Open Source'}</span>
                </div>
              </>
            )}

            {isProject && (
              <>
                <div>
                  <span className="text-slate-400 block text-[10px]">Language</span>
                  <span className="font-medium text-slate-800">{languageVal || 'Multi-language'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">License</span>
                  <span className="font-medium text-slate-800">{licenseVal || 'Open Source'}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Card Bottom: Updated Date & Action Button */}
        <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            {updatedAtVal ? formatDate(updatedAtVal) : 'Recently'}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectItem(item);
            }}
            className="flex items-center gap-1 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <span>View ↗</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Dynamic Category / Type Header Banner */}
      {(categoryFilter !== 'all' || typeFilter !== 'all') && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 capitalize">
                {categoryFilter !== 'all' ? categoryFilter : `${typeFilter}s`}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                Discover open-source and developer-focused {categoryFilter !== 'all' ? categoryFilter.toLowerCase() : `${typeFilter}s`} for modern software and AI workflows.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200">
                {totalResults} Results
              </span>
            </div>
          </div>
        </div>
      )}

      {/* API Error / Warning Banner */}
      {apiError && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">
                {errorType === 'network' ? 'Network Error' : errorType === 'server' ? 'Server Error' : 'API Notice'}
              </p>
              <p className="text-amber-800 text-[11px] mt-0.5">{apiError}</p>
            </div>
          </div>
          {retrySearch && (
            <button
              onClick={retrySearch}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {/* Clean White Filter & Search Panel */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Filter className="w-4 h-4 text-teal-600" />
            <span>Filters & Search</span>
          </h2>

          <div className="flex items-center gap-2">
            {(query || typeFilter !== 'all' || categoryFilter !== 'all' || languageFilter !== 'All Languages' || licenseFilter !== 'All Licenses' || isOpenSourceOnly) && (
              <button
                onClick={() => searchCtx.resetFilters()}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 hover:underline cursor-pointer"
              >
                Clear Filters
              </button>
            )}

            {retrySearch && (
              <button
                onClick={retrySearch}
                className="hidden sm:flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refresh Data</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="explorer-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                searchCtx.executeSearch(query, true, 'UniversalSearchPage:PressEnter');
              }
            }}
            placeholder="Search by name, description, organization, technology..."
            className="w-full pl-10 pr-24 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10 transition-all"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {(isLoading || isSearching) && (
              <div className="flex items-center gap-1 text-teal-600 text-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              </div>
            )}
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Dropdown Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 pt-1 text-xs">
          {/* Type Filter */}
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">Type</label>
            <select
              id="filter-select-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600 text-xs"
            >
              <option value="all">All Types</option>
              <option value="model">AI Models</option>
              <option value="agent">AI Agents</option>
              <option value="project">Repositories</option>
              <option value="company">Companies</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">Category</label>
            <select
              id="filter-select-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600 text-xs"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* License Filter */}
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">License</label>
            <select
              id="filter-select-license"
              value={licenseFilter}
              onChange={(e) => setLicenseFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600 text-xs"
            >
              {POPULAR_LICENSES.map((lic) => (
                <option key={lic} value={lic}>
                  {lic}
                </option>
              ))}
            </select>
          </div>

          {/* Language Filter */}
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">Language</label>
            <select
              id="filter-select-language"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600 text-xs"
            >
              {POPULAR_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">Sort</label>
            <select
              id="explorer-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 focus:outline-none focus:border-teal-600 text-xs"
            >
              <option value="relevance">Relevance</option>
              <option value="stars">Highest Stars</option>
              <option value="downloads">Highest Downloads</option>
              <option value="updated">Recently Updated</option>
              <option value="trending">Trending Rank</option>
            </select>
          </div>
        </div>

        {/* Open Source Toggle & Quick Tags */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              id="checkbox-open-source-only"
              type="checkbox"
              checked={isOpenSourceOnly}
              onChange={(e) => setIsOpenSourceOnly(e.target.checked)}
              className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
            />
            <span className="font-medium text-slate-700">Open Source Only</span>
          </label>

          {/* Preset Topics */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-slate-400 font-medium shrink-0">Popular:</span>
            {PRESET_SEARCH_TOPICS.slice(0, 6).map((topic) => (
              <button
                key={topic}
                onClick={() => {
                  setQuery(topic);
                  searchCtx.executeSearch(topic, true, 'UniversalSearchPage:ChipClick');
                }}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors text-[11px] cursor-pointer whitespace-nowrap"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Semantic Query Expansion Banner */}
      {expandedQuery && (
        <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 space-y-1.5 shadow-2xs text-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>Semantic Search Expansion:</span>
            </div>
            {isVoiceSearch && (
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-teal-50 text-teal-700 border border-teal-200">
                Voice AI Intent
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-600">
            {expandedQuery.synonyms.slice(0, 8).map((syn) => (
              <span key={syn} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-mono text-[10px]">
                {syn}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Result Count & Page Info */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div>
          Showing <strong className="text-slate-800">{totalResults > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0}</strong>–
          <strong className="text-slate-800">{Math.min(currentPage * ITEMS_PER_PAGE, totalResults)}</strong> of{' '}
          <strong className="text-slate-800">{totalResults}</strong> items
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPaginationMode(paginationMode === 'paged' ? 'infinite' : 'paged')}
            className="text-xs text-slate-600 hover:text-slate-900 underline cursor-pointer"
          >
            {paginationMode === 'paged' ? 'Infinite Scroll' : 'Page Numbers'}
          </button>
        </div>
      </div>

      {/* Results View / Loading Spinner / No Results Fallback */}
      {(isLoading || isSearching) && filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200/90 rounded-xl p-8 space-y-3 shadow-2xs">
          <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Searching directory...</h3>
          <p className="text-xs text-slate-500">
            Searching open-source models, agents, and repositories for "{query || 'results'}".
          </p>
        </div>
      ) : filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200/90 rounded-xl p-8 space-y-4 shadow-2xs">
          <Search className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No matching items found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try adjusting your search query or clearing category and license filters.
          </p>
          <button
            onClick={() => searchCtx.resetFilters()}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : showGroupedView ? (
        /* Voice AI Categories Grouped View */
        <div className="space-y-8">
          {VOICE_CATEGORIES.map((cat) => {
            const catItems = groupedItems[cat.name];
            if (catItems.length === 0) return null;
            const CatIcon = cat.icon;

            return (
              <section key={cat.name} className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-lg border ${cat.badgeBg}`}>
                      <CatIcon className={`w-4 h-4 ${cat.color}`} />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <span>{cat.name}</span>
                        <span className="px-2 py-0.2 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
                          {catItems.length}
                        </span>
                      </h2>
                    </div>
                  </div>
                </div>

                {/* 3-Column Desktop Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {catItems.map((item) => renderCard(item))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Standard 3-Column Result Grid */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedItems.map((item) => renderCard(item))}
          </div>

          {/* Pagination Controls */}
          {paginationMode === 'paged' && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs">
              <div className="text-xs text-slate-500">
                Page <strong className="text-slate-900">{currentPage}</strong> of{' '}
                <strong className="text-slate-900">{totalPages}</strong>
              </div>

              {/* Page Buttons */}
              <div className="flex items-center gap-1">
                <button
                  id="pagination-prev"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pageNum = i + 1;
                  if (totalPages > 7 && currentPage > 4) {
                    pageNum = currentPage - 3 + i;
                    if (pageNum > totalPages) pageNum = totalPages - (6 - i);
                  }
                  return (
                    <button
                      key={pageNum}
                      id={`pagination-page-${pageNum}`}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors flex items-center justify-center cursor-pointer ${
                        currentPage === pageNum
                          ? 'bg-teal-600 text-white font-bold shadow-xs'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  id="pagination-next"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Infinite Scroll Button */}
          {paginationMode === 'infinite' && visibleCount < totalResults && (
            <div className="text-center pt-2">
              <button
                id="infinite-load-more-btn"
                onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg text-xs shadow-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Load Next 24 Results ({totalResults - visibleCount} remaining)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
