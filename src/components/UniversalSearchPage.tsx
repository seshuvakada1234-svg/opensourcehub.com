import React, { useState, useEffect, useMemo } from 'react';
import { AnyItem, ModelItem, AgentItem, ProjectItem } from '../types';
import { formatNumber, formatDate } from '../lib/utils';
import { useSearch } from '../context/SearchContext';
import {
  parseAndExpandQuery,
  calculateRelevanceScore,
  classifyVoiceCategory,
  VoiceCategoryGroup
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
  SlidersHorizontal,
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
  Tag,
  Flame,
  CheckCircle2,
  Filter,
  Database,
  AlertTriangle,
  Loader2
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
  'AI voice agent',
  'trading agent',
  'coding agent',
  'browser agent',
  'research agent',
  'OCR',
  'text to video',
  'image generation',
  'speech',
  'RAG',
  'MCP',
  'AI agent'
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
  'C#',
  'Java'
];

const POPULAR_LICENSES = [
  'All Licenses',
  'MIT',
  'Apache 2.0',
  'BSD-3-Clause',
  'BSD-2-Clause',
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
    color: 'text-cyan-400',
    badgeBg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
    description: 'Autonomous voice bots, conversational AI agents, and speech assistants.'
  },
  {
    name: 'Speech-to-Text',
    icon: Mic,
    color: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    description: 'Automatic speech recognition (ASR), transcription, and audio alignment.'
  },
  {
    name: 'Text-to-Speech',
    icon: Volume2,
    color: 'text-violet-400',
    badgeBg: 'bg-violet-500/10 text-violet-300 border-violet-500/20',
    description: 'Voice synthesis, expressive TTS models, and neural audio generation.'
  },
  {
    name: 'Real-time Voice Models',
    icon: Radio,
    color: 'text-amber-400',
    badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    description: 'Full-duplex conversational voice models with ultra-low streaming latency.'
  },
  {
    name: 'Audio Frameworks',
    icon: Layers,
    color: 'text-indigo-400',
    badgeBg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
    description: 'Toolkits, processing engines, and libraries for audio signals and speech.'
  }
];

export const UniversalSearchPage: React.FC<UniversalSearchProps> = ({
  initialQuery = '',
  initialType = 'all',
  initialCompany = '',
  items: propsItems,
  onSelectItem,
  apiError: propsApiError = null,
  errorType: propsErrorType = null,
  onRetrySearch: propsOnRetrySearch
}) => {
  // Access centralized SearchContext if wrapped
  let searchCtx: ReturnType<typeof useSearch> | null = null;
  try {
    searchCtx = useSearch();
  } catch {
    searchCtx = null;
  }

  const query = searchCtx ? searchCtx.query : initialQuery;
  const setQuery = searchCtx ? searchCtx.setQuery : () => {};
  const contextItems = searchCtx ? searchCtx.items : [];
  const isLoading = searchCtx ? searchCtx.isLoading : false;
  const isSearching = searchCtx ? searchCtx.isSearching : false;
  const apiError = searchCtx ? searchCtx.apiError : propsApiError;
  const errorType = searchCtx ? searchCtx.errorType : propsErrorType;
  const retrySearch = searchCtx ? searchCtx.retrySearch : propsOnRetrySearch;

  // Effective items pool (prefer non-empty context items, or fallback to propsItems)
  const sourceItems = useMemo(() => {
    if (searchCtx && contextItems.length > 0) return contextItems;
    if (propsItems && propsItems.length > 0) return propsItems;
    return contextItems;
  }, [searchCtx, contextItems, propsItems]);

  const [qLocal, setQLocal] = useState(query);
  const [typeFilter, setTypeFilter] = useState<'all' | 'model' | 'agent' | 'project' | 'company'>(
    (initialType as any) || 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('All Languages');
  const [licenseFilter, setLicenseFilter] = useState<string>('All Licenses');
  const [companyFilter, setCompanyFilter] = useState<string>(initialCompany);
  const [isOpenSourceOnly, setIsOpenSourceOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'trending' | 'stars' | 'downloads' | 'updated'>('relevance');
  const [forceGroupedView, setForceGroupedView] = useState<boolean>(false);

  // Pagination state (20 results per page)
  const ITEMS_PER_PAGE = 20;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [paginationMode, setPaginationMode] = useState<'paged' | 'infinite'>('paged');
  const [visibleCount, setVisibleCount] = useState<number>(ITEMS_PER_PAGE);

  useEffect(() => {
    setQLocal(query);
  }, [query]);

  const handleInputChange = (val: string) => {
    setQLocal(val);
    if (searchCtx) {
      searchCtx.setQuery(val);
    }
  };

  useEffect(() => {
    if (initialType) setTypeFilter(initialType as any);
    setCurrentPage(1);
    setVisibleCount(ITEMS_PER_PAGE);
  }, [initialType]);

  useEffect(() => {
    if (initialCompany) setCompanyFilter(initialCompany);
    setCurrentPage(1);
    setVisibleCount(ITEMS_PER_PAGE);
  }, [initialCompany]);

  // Reset page when any filter changes
  useEffect(() => {
    setCurrentPage(1);
    setVisibleCount(ITEMS_PER_PAGE);
  }, [qLocal, typeFilter, categoryFilter, languageFilter, licenseFilter, companyFilter, isOpenSourceOnly, sortBy]);

  // Extract unique categories from items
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
    return qLocal.trim() ? parseAndExpandQuery(qLocal) : null;
  }, [qLocal]);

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

        // Loose match fallback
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

      // Default 'relevance' sort: use calculateRelevanceScore if search query exists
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

  // Determine pagination values
  const totalResults = filteredAndSortedItems.length;
  const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE) || 1;

  // Paginated subset of items
  const paginatedItems = useMemo(() => {
    if (paginationMode === 'infinite') {
      return filteredAndSortedItems.slice(0, visibleCount);
    }
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedItems, currentPage, paginationMode, visibleCount]);

  // Decide if we display Grouped View
  const showGroupedView = forceGroupedView || isVoiceSearch;

  // Group items by voice category if enabled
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

  // Render individual card for GitHub repos & HF models
  const renderCard = (item: AnyItem) => {
    const isOpenSource = 'isOpenSource' in item ? item.isOpenSource : true;
    const companyName = 'company' in item ? item.company : item.name;

    // Stars / Likes
    const starsVal = 'stars' in item ? item.stars : 'likes' in item ? item.likes : undefined;

    // Forks
    const forksVal = 'forks' in item ? item.forks : undefined;

    // Downloads
    const downloadsVal = 'downloads' in item && item.downloads > 0 ? item.downloads : undefined;

    // Language / Framework
    const languageVal =
      'language' in item
        ? (item as ProjectItem).language
        : 'supportedLanguages' in item && (item as ModelItem).supportedLanguages.length > 0
        ? (item as ModelItem).supportedLanguages.slice(0, 2).join(', ')
        : 'framework' in item
        ? (item as AgentItem).framework
        : null;

    // License
    const licenseVal = 'license' in item ? item.license : null;

    // Last Updated
    const updatedAtVal = 'updatedAt' in item ? item.updatedAt : null;

    // Official Website or Repo URL
    const repoOrWebUrl =
      'repoUrl' in item && item.repoUrl
        ? item.repoUrl
        : 'hfUrl' in item && item.hfUrl
        ? item.hfUrl
        : 'websiteUrl' in item && item.websiteUrl
        ? item.websiteUrl
        : null;

    // Topics / Tags
    const tagsList = 'tags' in item ? item.tags.slice(0, 4) : [];

    // Rank badge & Source badge
    const itemRank = (item as any).rank;
    const itemSource = (item as any).source === 'huggingface' ? 'Hugging Face' : 'GitHub';

    return (
      <div
        key={item.id}
        id={`search-card-${item.type}-${item.slug}`}
        onClick={() => onSelectItem(item)}
        className={`group relative flex flex-col justify-between bg-slate-900/90 border rounded-2xl p-5 shadow-lg transition-all duration-300 cursor-pointer h-full hover:-translate-y-0.5 ${
          !isOpenSource
            ? 'border-amber-500/30 hover:border-amber-500/60 bg-amber-950/10'
            : 'border-slate-800 hover:border-indigo-500/50 hover:shadow-indigo-500/10'
        }`}
      >
        <div className="space-y-3">
          {/* Top Header Row: Logo, Title, Owner, Type & OS Badge */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center shrink-0 shadow-inner group-hover:border-indigo-500/30 transition-colors">
                <img
                  src={item.logo}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  {itemRank && (
                    <span className="px-2 py-0.5 text-xs font-black rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono shrink-0">
                      #{itemRank}
                    </span>
                  )}
                  <h3 className="font-bold text-white text-base group-hover:text-indigo-300 transition-colors truncate">
                    {item.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
                  <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate font-medium">{companyName}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-[10px] text-indigo-400 font-semibold">{itemSource}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                {item.type}
              </span>
              {item.type !== 'company' && (
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider border flex items-center gap-1 ${
                    isOpenSource
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isOpenSource ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  {isOpenSource ? 'Open Source' : 'Closed Source'}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          {/* Metadata Specs & Badges */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {/* Programming Language */}
            {languageVal && languageVal !== 'No official data available.' && (
              <span className="px-2 py-0.5 font-medium rounded bg-slate-950 text-cyan-300 border border-slate-800 flex items-center gap-1">
                <Code2 className="w-3 h-3 text-cyan-400 shrink-0" />
                <span>{languageVal}</span>
              </span>
            )}

            {/* License */}
            {licenseVal && licenseVal !== 'No official data available.' && (
              <span className="px-2 py-0.5 font-medium rounded bg-slate-950 text-indigo-300 border border-slate-800 flex items-center gap-1">
                <Shield className="w-3 h-3 text-indigo-400 shrink-0" />
                <span>{licenseVal}</span>
              </span>
            )}

            {/* Last Updated */}
            <span className="px-2 py-0.5 font-medium rounded bg-slate-950 text-slate-400 border border-slate-800 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500 shrink-0" />
              <span>{updatedAtVal ? formatDate(updatedAtVal) : 'Recently'}</span>
            </span>

            {/* External Repo/Website */}
            {repoOrWebUrl && (
              <a
                href={repoOrWebUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="px-2 py-0.5 font-medium rounded bg-slate-950 text-emerald-400 border border-slate-800 hover:border-emerald-500/50 flex items-center gap-1 transition-colors ml-auto"
                title="View Repository or Site"
              >
                <Globe className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>Repo</span>
                <ExternalLink className="w-2.5 h-2.5 text-slate-500" />
              </a>
            )}
          </div>

          {/* Repository Topics & Tags */}
          {tagsList.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 pt-1">
              {tagsList.map((tag) => (
                <span
                  key={tag}
                  className="px-1.5 py-0.5 text-[10px] rounded bg-slate-950 text-slate-400 border border-slate-800/80 hover:text-indigo-300 transition-colors"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card Footer: Metrics (Stars, Forks, Downloads) */}
        <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-3">
            {/* Stars / Likes */}
            <span className="flex items-center gap-1" title="GitHub Stars / Likes">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
              <span className="font-semibold text-slate-200">
                {starsVal !== undefined ? formatNumber(starsVal) : 'N/A'}
              </span>
            </span>

            {/* GitHub Forks */}
            {forksVal !== undefined && forksVal > 0 && (
              <span className="flex items-center gap-1" title="GitHub Forks">
                <GitFork className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold text-slate-200">{formatNumber(forksVal)}</span>
              </span>
            )}

            {/* Hugging Face Downloads */}
            {downloadsVal !== undefined && downloadsVal > 0 && (
              <span className="flex items-center gap-1" title="Hugging Face Downloads">
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-semibold text-slate-200">{formatNumber(downloadsVal)}</span>
              </span>
            )}
          </div>

          <span className="text-[11px] text-indigo-400 font-semibold group-hover:underline flex items-center gap-1">
            <span>Details</span>
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Universal Search Input Header */}
      <div className="space-y-4">
        {/* API Error / Warning Banner */}
        {apiError && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-200 shadow-lg animate-fade-in">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="font-bold text-amber-300">
                  {errorType === 'network' ? 'Network Error' : errorType === 'server' ? 'Server Error' : 'API Error'}
                </p>
                <p className="text-amber-200/80 font-mono text-[11px] mt-0.5">{apiError}</p>
              </div>
            </div>
            {retrySearch && (
              <button
                onClick={retrySearch}
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry API</span>
              </button>
            )}
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
          {/* Main Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
            <input
              id="explorer-search-input"
              type="text"
              value={qLocal}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchCtx) {
                  searchCtx.executeSearch(qLocal, true, 'UniversalSearchPage:PressEnter');
                }
              }}
              placeholder="Search GitHub repositories & Hugging Face models (e.g. AI voice agent, trading agent, RAG, MCP)..."
              className="w-full pl-11 pr-24 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[48px]"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {(isLoading || isSearching) && (
                <div className="flex items-center gap-1.5 px-2 py-1 bg-indigo-500/10 border border-indigo-500/30 rounded text-indigo-400 text-xs animate-pulse">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span className="hidden sm:inline font-mono">Searching...</span>
                </div>
              )}
              {qLocal && (
                <button
                  onClick={() => handleInputChange('')}
                  className="text-xs text-slate-500 hover:text-white bg-slate-800 px-2 py-1 rounded"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Controls: Grouped View Toggle & Sort Selector */}
          <div className="flex items-center justify-between sm:justify-end gap-3 w-full md:w-auto">
            {/* Voice AI Categories View Mode Toggle */}
            <button
              id="toggle-grouped-view"
              onClick={() => setForceGroupedView(!forceGroupedView)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors border min-h-[44px] ${
                showGroupedView
                  ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {showGroupedView ? <LayoutGrid className="w-4 h-4 text-indigo-400" /> : <ListFilter className="w-4 h-4" />}
              <span>Voice Categories</span>
            </button>

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
              <span>Sort:</span>
            </div>
            <select
              id="explorer-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]"
            >
              <option value="relevance">Semantic Relevance</option>
              <option value="stars">Highest Stars / Likes</option>
              <option value="downloads">Highest Downloads</option>
              <option value="updated">Recently Updated</option>
              <option value="trending">Trending Rank</option>
            </select>
          </div>
        </div>

        {/* Preset Quick Topic Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 text-xs">
          <span className="text-slate-500 font-semibold flex items-center gap-1 shrink-0">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Suggested:
          </span>
          {PRESET_SEARCH_TOPICS.map((topic) => {
            const isActive = qLocal.toLowerCase().trim() === topic.toLowerCase();
            return (
              <button
                key={topic}
                id={`preset-topic-${topic.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => handleInputChange(topic)}
                className={`px-3 py-1.5 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap min-h-[36px] border ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold border-indigo-500 shadow-sm'
                    : 'bg-slate-900/90 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Semantic Query Expansion Banner */}
      {expandedQuery && (
        <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-2xl p-4 space-y-2 shadow-inner">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span>Intelligent GitHub & Hugging Face Semantic Expansion</span>
            </div>
            {isVoiceSearch && (
              <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                <Mic className="w-3 h-3 text-cyan-400" />
                <span>Voice AI Intent Detected</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
            <span className="text-slate-400 font-medium">Expanded Search Terms:</span>
            {expandedQuery.synonyms.slice(0, 10).map((syn) => (
              <span key={syn} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-indigo-300 font-mono">
                {syn}
              </span>
            ))}
            {expandedQuery.synonyms.length > 10 && (
              <span className="text-slate-500 text-[10px]">+{expandedQuery.synonyms.length - 10} more</span>
            )}
          </div>
        </div>
      )}

      {/* Main Filter Toolbar */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 space-y-4">
        {/* Row 1: Item Type Tabs & Open Source Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 text-xs font-medium">
          {/* Type Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 max-w-full">
            <button
              id="filter-type-all"
              onClick={() => setTypeFilter('all')}
              className={`px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                typeFilter === 'all'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              All Items ({sourceItems.length})
            </button>
            <button
              id="filter-type-model"
              onClick={() => setTypeFilter('model')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                typeFilter === 'model'
                  ? 'bg-violet-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              <Cpu className="w-4 h-4 text-violet-300" />
              Models
            </button>
            <button
              id="filter-type-agent"
              onClick={() => setTypeFilter('agent')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                typeFilter === 'agent'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              <Bot className="w-4 h-4 text-cyan-300" />
              Agents
            </button>
            <button
              id="filter-type-project"
              onClick={() => setTypeFilter('project')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                typeFilter === 'project'
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              <FolderGit2 className="w-4 h-4 text-emerald-300" />
              Projects
            </button>
            <button
              id="filter-type-company"
              onClick={() => setTypeFilter('company')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                typeFilter === 'company'
                  ? 'bg-amber-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              <Building2 className="w-4 h-4 text-amber-300" />
              Companies
            </button>
          </div>

          {/* Open Source Badge Checkbox */}
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer select-none bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl shrink-0 min-h-[44px]">
            <input
              id="checkbox-open-source-only"
              type="checkbox"
              checked={isOpenSourceOnly}
              onChange={(e) => setIsOpenSourceOnly(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-700"
            />
            <span className="font-semibold text-emerald-400 text-xs">Open Source Only</span>
          </label>
        </div>

        {/* Row 2: Secondary Dropdown Filters (Language & License) */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            <span>Refine Results:</span>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-300">
            <Code2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <select
              id="language-filter-select"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none pr-1 min-h-[32px]"
            >
              {POPULAR_LANGUAGES.map((lang) => (
                <option key={lang} value={lang} className="bg-slate-900 text-white">
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* License Selector */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-300">
            <Shield className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              id="license-filter-select"
              value={licenseFilter}
              onChange={(e) => setLicenseFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none pr-1 min-h-[32px]"
            >
              {POPULAR_LICENSES.map((lic) => (
                <option key={lic} value={lic} className="bg-slate-900 text-white">
                  {lic}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Filters button if modified */}
          {(languageFilter !== 'All Licenses' || licenseFilter !== 'All Licenses' || categoryFilter !== 'all' || companyFilter !== '') && (
            <button
              onClick={() => {
                setLanguageFilter('All Languages');
                setLicenseFilter('All Licenses');
                setCategoryFilter('all');
                setCompanyFilter('');
              }}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium ml-auto"
            >
              Reset Refinements
            </button>
          )}
        </div>

        {/* Row 3: Category Chips */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 text-xs">
            <span className="text-slate-500 font-semibold shrink-0">Category:</span>
            <button
              id="filter-cat-all"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                categoryFilter === 'all'
                  ? 'bg-slate-800 text-white font-medium border border-slate-700'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All Categories
            </button>
            {categories.slice(0, 10).map((cat) => (
              <button
                key={cat}
                id={`filter-cat-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                  categoryFilter === cat
                    ? 'bg-slate-800 text-white font-medium border border-slate-700'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Result Count & Pagination Header Info */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
        <div>
          Showing <strong className="text-white">{totalResults > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0}</strong>–
          <strong className="text-white">{Math.min(currentPage * ITEMS_PER_PAGE, totalResults)}</strong> of{' '}
          <strong className="text-indigo-400">{totalResults}</strong> GitHub repositories & Hugging Face models
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">Page Mode:</span>
          <button
            onClick={() => setPaginationMode(paginationMode === 'paged' ? 'infinite' : 'paged')}
            className="text-xs text-slate-300 hover:text-white underline bg-slate-900 border border-slate-800 px-2 py-1 rounded"
          >
            {paginationMode === 'paged' ? 'Switch to Infinite Scroll' : 'Switch to Page Numbers'}
          </button>
        </div>
      </div>

      {/* Results View / Loading Spinner / No Results Fallback / API Error State */}
      {(isLoading || isSearching) && filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-24 bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">Searching GitHub & Hugging Face...</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Fetching live repositories, models, and cache data for "{qLocal || 'search query'}".
          </p>
        </div>
      ) : filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-4">
          {!isLoading && apiError ? (
            <>
              <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-rose-300">
                {errorType === 'network' ? 'Network Error' : errorType === 'server' ? 'Server Error' : 'API Error'}
              </h3>
              <p className="text-xs text-slate-300 max-w-lg mx-auto font-mono bg-slate-950 p-3 rounded-xl border border-slate-800 text-left">
                {apiError}
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                {retrySearch && (
                  <button
                    onClick={retrySearch}
                    className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold min-h-[44px] flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry Request</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    handleInputChange('');
                    setTypeFilter('all');
                    setCategoryFilter('all');
                    setLanguageFilter('All Languages');
                    setLicenseFilter('All Licenses');
                    setCompanyFilter('');
                    setIsOpenSourceOnly(false);
                  }}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold min-h-[44px]"
                >
                  Reset All Filters
                </button>
              </div>
            </>
          ) : (
            <>
              <Search className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-slate-200">No matching repositories or models found</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Try broadening your search query or clearing category, language, and license filters.
              </p>
              <button
                onClick={() => {
                  handleInputChange('');
                  setTypeFilter('all');
                  setCategoryFilter('all');
                  setLanguageFilter('All Languages');
                  setLicenseFilter('All Licenses');
                  setCompanyFilter('');
                  setIsOpenSourceOnly(false);
                }}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold min-h-[44px]"
              >
                Reset All Filters
              </button>
            </>
          )}
        </div>
      ) : showGroupedView ? (
        /* Grouped View: Voice Categories */
        <div className="space-y-8">
          {VOICE_CATEGORIES.map((cat) => {
            const catItems = groupedItems[cat.name];
            if (catItems.length === 0) return null;

            const CatIcon = cat.icon;

            return (
              <section key={cat.name} className="space-y-4">
                {/* Category Section Header */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl border ${cat.badgeBg}`}>
                      <CatIcon className={`w-5 h-5 ${cat.color}`} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <span>{cat.name}</span>
                        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                          {catItems.length}
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400">{cat.description}</p>
                    </div>
                  </div>
                </div>

                {/* Grid for this Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {catItems.map((item) => renderCard(item))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Standard Grid View with Paginated Items */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {paginatedItems.map((item) => renderCard(item))}
          </div>

          {/* Pagination Controls */}
          {paginationMode === 'paged' && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-400">
                Page <strong className="text-white">{currentPage}</strong> of{' '}
                <strong className="text-white">{totalPages}</strong> ({totalResults} total results)
              </div>

              {/* Page Buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  id="pagination-prev"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 min-h-[40px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    id={`pagination-page-${pageNum}`}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-9 h-9 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center ${
                      currentPage === pageNum
                        ? 'bg-indigo-600 text-white shadow'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  id="pagination-next"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 min-h-[40px]"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Infinite Scroll Load More Button */}
          {paginationMode === 'infinite' && visibleCount < totalResults && (
            <div className="text-center pt-4">
              <button
                id="infinite-load-more-btn"
                onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow-lg flex items-center gap-2 mx-auto min-h-[48px] transition-all"
              >
                <RefreshCw className="w-4 h-4 animate-spin-slow" />
                <span>Load Next 20 Results ({totalResults - visibleCount} remaining)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
