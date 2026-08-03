import React, { useState, useEffect, useMemo } from 'react';
import { apiClient } from '../services/apiClient';
import { AGENT_CATEGORIES, CategoryDef, LiveAgentItem } from '../services/agentCategoryService';
import { formatNumber, formatDate, isValidGithubUrl, isValidHfUrl } from '../lib/utils';
import {
  Bot,
  Search,
  ArrowLeft,
  Star,
  GitFork,
  Eye,
  Download,
  Clock,
  Code2,
  Shield,
  Globe,
  ExternalLink,
  Sparkles,
  Database,
  RefreshCw,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown,
  Building2,
  Layers,
  Flame,
  CheckCircle2
} from 'lucide-react';

interface AgentCategoriesExplorerProps {
  onSelectItem?: (item: any) => void;
  onSelectTab?: (tab: string, param?: string) => void;
  initialCategorySlug?: string;
}

const POPULAR_LANGUAGES = [
  'All Languages',
  'Python',
  'TypeScript',
  'C++',
  'Rust',
  'Go',
  'JavaScript',
  'Jupyter Notebook'
];

const POPULAR_LICENSES = [
  'All Licenses',
  'MIT',
  'Apache 2.0',
  'BSD-3-Clause',
  'GPL-3.0',
  'Open Source'
];

const POPULAR_FRAMEWORKS = [
  'All Frameworks',
  'CrewAI',
  'AutoGen',
  'LangGraph',
  'LangChain',
  'LlamaIndex',
  'PydanticAI',
  'Browser-Use',
  'MCP Server',
  'Transformers'
];

export const AgentCategoriesExplorer: React.FC<AgentCategoriesExplorerProps> = ({
  onSelectItem,
  onSelectTab,
  initialCategorySlug
}) => {
  const [categories, setCategories] = useState<CategoryDef[]>(AGENT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<CategoryDef | null>(null);
  
  // Search & Filter state
  const [globalCategorySearch, setGlobalCategorySearch] = useState('');
  const [inCategorySearch, setInCategorySearch] = useState('');
  const [sortBy, setSortBy] = useState<'stars' | 'updated' | 'downloads' | 'name'>('stars');
  const [languageFilter, setLanguageFilter] = useState('All Languages');
  const [licenseFilter, setLicenseFilter] = useState('All Licenses');
  const [frameworkFilter, setFrameworkFilter] = useState('All Frameworks');
  const [companyFilter, setCompanyFilter] = useState('');

  // Data fetching state
  const [items, setItems] = useState<LiveAgentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isFromCache, setIsFromCache] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [githubCount, setGithubCount] = useState(0);
  const [huggingFaceCount, setHuggingFaceCount] = useState(0);

  // Pagination
  const ITEMS_PER_PAGE = 20;
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationMode, setPaginationMode] = useState<'paged' | 'infinite'>('paged');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  // Load category metadata on mount
  useEffect(() => {
    apiClient
      .getAgentCategories()
      .then((res) => {
        if (res && res.categories) {
          setCategories(res.categories);
        }
      })
      .catch((err) => console.warn('Categories count sync fallback:', err));
  }, []);

  // Handle initial category slug parameter
  useEffect(() => {
    if (initialCategorySlug) {
      const match = AGENT_CATEGORIES.find(
        (c) => c.slug === initialCategorySlug || c.id === initialCategorySlug
      );
      if (match) {
        handleSelectCategory(match);
      }
    }
  }, [initialCategorySlug]);

  // Fetch live category items from GitHub & Hugging Face (with 24h KV Cache)
  const fetchCategoryItems = async (cat: CategoryDef, query = '') => {
    setIsLoading(true);
    setError(null);
    setIsRateLimited(false);
    setCurrentPage(1);
    setVisibleCount(ITEMS_PER_PAGE);

    try {
      const res = await apiClient.getLiveCategoryAgents(cat.slug, query);
      setItems(res.items || []);
      setGithubCount(res.githubCount || 0);
      setHuggingFaceCount(res.huggingFaceCount || 0);
      setIsFromCache(!!res.fromCache);
      setCachedAt(res.cachedAt || null);
      setIsRateLimited(!!res.isRateLimited);
    } catch (err: any) {
      console.error('Failed to fetch live category agents:', err);
      setError(err?.message || 'Failed to connect to live API');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCategory = (cat: CategoryDef) => {
    setSelectedCategory(cat);
    setInCategorySearch('');
    setLanguageFilter('All Languages');
    setLicenseFilter('All Licenses');
    setFrameworkFilter('All Frameworks');
    setCompanyFilter('');
    fetchCategoryItems(cat);
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setItems([]);
    setInCategorySearch('');
  };

  // Filtered categories for category grid search
  const filteredCategories = useMemo(() => {
    if (!globalCategorySearch.trim()) return categories;
    const q = globalCategorySearch.toLowerCase().trim();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.shortDesc.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [categories, globalCategorySearch]);

  // Filter & Sort live category items
  const filteredAndSortedItems = useMemo(() => {
    let list = [...items];

    // Local in-category search
    if (inCategorySearch.trim()) {
      const q = inCategorySearch.toLowerCase().trim();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.company.toLowerCase().includes(q) ||
          i.framework.toLowerCase().includes(q) ||
          i.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Language filter
    if (languageFilter !== 'All Languages') {
      const lLower = languageFilter.toLowerCase();
      list = list.filter((i) => i.language.toLowerCase().includes(lLower));
    }

    // License filter
    if (licenseFilter !== 'All Licenses') {
      const licLower = licenseFilter.toLowerCase();
      list = list.filter((i) => i.license.toLowerCase().includes(licLower));
    }

    // Framework filter
    if (frameworkFilter !== 'All Frameworks') {
      const fwLower = frameworkFilter.toLowerCase();
      list = list.filter((i) => i.framework.toLowerCase().includes(fwLower));
    }

    // Company filter
    if (companyFilter.trim()) {
      const compLower = companyFilter.toLowerCase().trim();
      list = list.filter((i) => i.company.toLowerCase().includes(compLower));
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'stars') {
        const scoreA = a.stars * 2 + a.downloads * 0.5 + a.forks;
        const scoreB = b.stars * 2 + b.downloads * 0.5 + b.forks;
        return scoreB - scoreA;
      }
      if (sortBy === 'updated') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      if (sortBy === 'downloads') {
        return b.downloads - a.downloads;
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return b.stars - a.stars;
    });

    return list;
  }, [items, inCategorySearch, languageFilter, licenseFilter, frameworkFilter, companyFilter, sortBy]);

  // Pagination
  const totalResults = filteredAndSortedItems.length;
  const totalPages = Math.ceil(totalResults / ITEMS_PER_PAGE) || 1;

  const paginatedItems = useMemo(() => {
    if (paginationMode === 'infinite') {
      return filteredAndSortedItems.slice(0, visibleCount);
    }
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedItems, currentPage, paginationMode, visibleCount]);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {!selectedCategory ? (
        /* ========================================================= */
        /* CATEGORIES INDEX PAGE (40 Modern Responsive Grid Cards)  */
        /* ========================================================= */
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-teal-950/40 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 space-y-4 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
                <Bot className="w-4 h-4 text-cyan-400" />
                <span>Live Open Source Category Explorer</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Discover <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Autonomous AI Agents</span> Across 40 Specialized Domains
              </h1>
              
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Explore real open-source agent repositories and models dynamically sourced from GitHub and Hugging Face. Live statistics, zero fake metrics.
              </p>

              {/* Global Category Search Input */}
              <div className="pt-2 relative max-w-xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-400" />
                <input
                  id="category-explorer-search-input"
                  type="text"
                  value={globalCategorySearch}
                  onChange={(e) => setGlobalCategorySearch(e.target.value)}
                  placeholder="Search 40 agent categories (e.g., Trading, Voice, Coding, Browser, MCP)..."
                  className="w-full pl-12 pr-4 py-3 bg-slate-950/90 border border-slate-800 rounded-2xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-inner min-h-[48px]"
                />
                {globalCategorySearch && (
                  <button
                    onClick={() => setGlobalCategorySearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white bg-slate-800 px-2 py-1 rounded-lg"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Preset Badges */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 text-xs">
            <span className="text-slate-400 font-semibold shrink-0 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Popular Categories:
            </span>
            {['Trading Agent', 'Voice Agent', 'Coding Agent', 'Browser Agent', 'Research Agent', 'MCP Agent', 'Multi-Agent Framework', 'Cybersecurity Agent'].map((catName) => {
              const matched = categories.find((c) => c.name.toLowerCase() === catName.toLowerCase());
              if (!matched) return null;
              return (
                <button
                  key={catName}
                  id={`preset-cat-${matched.slug}`}
                  onClick={() => handleSelectCategory(matched)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/50 hover:bg-slate-800/80 transition-all cursor-pointer whitespace-nowrap min-h-[36px] flex items-center gap-1.5"
                >
                  <span>{matched.icon}</span>
                  <span>{matched.name}</span>
                </button>
              );
            })}
          </div>

          {/* Categories Grid (40 Categories) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
            {filteredCategories.map((cat) => (
              <div
                key={cat.id}
                id={`category-card-${cat.slug}`}
                onClick={() => handleSelectCategory(cat)}
                className="group relative flex flex-col justify-between bg-slate-900/90 border border-slate-800 hover:border-cyan-500/60 rounded-2xl p-5 shadow-lg hover:shadow-cyan-500/10 transition-all duration-300 cursor-pointer hover:-translate-y-1"
              >
                {/* Accent line on hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-2xl" />

                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 p-2.5 flex items-center justify-center text-2xl shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                      {cat.icon}
                    </div>

                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-cyan-400" />
                      <span>Live Search</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-base group-hover:text-cyan-300 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {cat.shortDesc}
                    </p>
                  </div>
                </div>

                {/* Footer specs */}
                <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[11px] font-medium text-slate-300 flex items-center gap-1">
                      <Globe className="w-3 h-3 text-cyan-400" />
                      <span>GitHub & HF</span>
                    </span>
                  </div>

                  <span className="text-cyan-400 font-semibold group-hover:underline text-xs flex items-center gap-1">
                    <span>Explore</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ========================================================= */
        /* SINGLE CATEGORY VIEW (Live Results Top 100 Open Source)   */
        /* ========================================================= */
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <button
                  id="btn-back-to-categories"
                  onClick={handleBackToCategories}
                  className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors cursor-pointer shrink-0 min-h-[44px]"
                  title="Back to All Categories"
                >
                  <ArrowLeft className="w-5 h-5 text-teal-400" />
                </button>

                <div className="flex items-center gap-3">
                  <span className="text-3xl p-2 rounded-xl bg-slate-950 border border-slate-800">
                    {selectedCategory.icon}
                  </span>
                  <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                      <span>{selectedCategory.name}</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono">
                        Top 100 Live Open Source
                      </span>
                    </h1>
                    <p className="text-xs text-slate-400">{selectedCategory.shortDesc}</p>
                  </div>
                </div>
              </div>

              {/* Cache Indicator */}
              <div className="flex items-center gap-2 text-xs shrink-0 self-start sm:self-auto">
                {isFromCache ? (
                  <span className="px-3 py-1.5 rounded-xl bg-teal-500/10 text-teal-300 border border-teal-500/30 flex items-center gap-1.5 font-medium">
                    <Database className="w-3.5 h-3.5 text-teal-400" />
                    <span>Cloudflare KV Cached (24h)</span>
                  </span>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 font-medium">
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin-slow" />
                    <span>Live API Synced</span>
                  </span>
                )}
              </div>
            </div>

            {/* In-Category Search Box & Refine Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400" />
                <input
                  id="in-category-search-input"
                  type="text"
                  value={inCategorySearch}
                  onChange={(e) => setInCategorySearch(e.target.value)}
                  placeholder={`Search inside ${selectedCategory.name} (e.g. repo name, framework, topic)...`}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 min-h-[44px]"
                />
                {inCategorySearch && (
                  <button
                    onClick={() => setInCategorySearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white bg-slate-800 px-2 py-0.5 rounded"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-2 shrink-0">
                <ArrowUpDown className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-slate-400 font-medium">Sort By:</span>
                <select
                  id="sort-agents-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 min-h-[44px]"
                >
                  <option value="stars">GitHub Stars (Highest First)</option>
                  <option value="updated">Recently Activity / Updated</option>
                  <option value="downloads">Downloads & Popularity</option>
                  <option value="name">Repository Name</option>
                </select>
              </div>
            </div>

            {/* Filter Toolbar: Language, License, Framework, Company */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 text-xs">
              <span className="text-slate-400 font-semibold flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-cyan-400" />
                Filter:
              </span>

              {/* Language */}
              <select
                id="filter-language-select"
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none min-h-[36px]"
              >
                {POPULAR_LANGUAGES.map((l) => (
                  <option key={l} value={l} className="bg-slate-900 text-white">
                    {l}
                  </option>
                ))}
              </select>

              {/* License */}
              <select
                id="filter-license-select"
                value={licenseFilter}
                onChange={(e) => setLicenseFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none min-h-[36px]"
              >
                {POPULAR_LICENSES.map((lic) => (
                  <option key={lic} value={lic} className="bg-slate-900 text-white">
                    {lic}
                  </option>
                ))}
              </select>

              {/* Framework */}
              <select
                id="filter-framework-select"
                value={frameworkFilter}
                onChange={(e) => setFrameworkFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none min-h-[36px]"
              >
                {POPULAR_FRAMEWORKS.map((fw) => (
                  <option key={fw} value={fw} className="bg-slate-900 text-white">
                    {fw}
                  </option>
                ))}
              </select>

              {(languageFilter !== 'All Languages' || licenseFilter !== 'All Licenses' || frameworkFilter !== 'All Frameworks' || inCategorySearch !== '') && (
                <button
                  onClick={() => {
                    setLanguageFilter('All Languages');
                    setLicenseFilter('All Licenses');
                    setFrameworkFilter('All Frameworks');
                    setInCategorySearch('');
                  }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 underline font-medium ml-auto"
                >
                  Reset Refinements
                </button>
              )}
            </div>
          </div>

          {/* Rate limit / Warning Banner */}
          {isRateLimited && (
            <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-3 text-amber-300 text-xs">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <strong>Rate Limit Notice:</strong> GitHub or Hugging Face API rate limit reached. Displaying valid cached open source results.
              </div>
            </div>
          )}

          {/* Result Count Info */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <div>
              Showing <strong className="text-white">{totalResults > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0}</strong>–
              <strong className="text-white">{Math.min(currentPage * ITEMS_PER_PAGE, totalResults)}</strong> of{' '}
              <strong className="text-cyan-400">{totalResults}</strong> live agents
            </div>

            <button
              onClick={() => setPaginationMode(paginationMode === 'paged' ? 'infinite' : 'paged')}
              className="text-slate-400 hover:text-white underline text-xs bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800"
            >
              Mode: {paginationMode === 'paged' ? 'Page Numbers' : 'Infinite Scroll'}
            </button>
          </div>

          {/* Loading Skeleton State */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-slate-800 rounded w-3/4" />
                      <div className="h-3 bg-slate-800/60 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="h-12 bg-slate-800/40 rounded" />
                  <div className="flex gap-2">
                    <div className="h-5 bg-slate-800 rounded w-16" />
                    <div className="h-5 bg-slate-800 rounded w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            /* Error State */
            <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-3">
              <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Failed to connect to live API</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">{error}</p>
              <button
                onClick={() => fetchCategoryItems(selectedCategory)}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold"
              >
                Retry API Request
              </button>
            </div>
          ) : filteredAndSortedItems.length === 0 ? (
            /* Empty State */
            <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-3">
              <Search className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-slate-200">No live agents found</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                No open source repositories matched your current filter criteria.
              </p>
              <button
                onClick={() => {
                  setInCategorySearch('');
                  setLanguageFilter('All Languages');
                  setLicenseFilter('All Licenses');
                  setFrameworkFilter('All Frameworks');
                }}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-semibold"
              >
                Clear Refinements
              </button>
            </div>
          ) : (
            /* Live Cards Grid */
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
                {paginatedItems.map((item) => (
                  <div
                    key={item.id}
                    id={`live-agent-card-${item.slug}`}
                    className="group relative flex flex-col justify-between bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 shadow-lg transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <div className="space-y-3">
                      {/* Top Header Row */}
                      <div className="card-header flex items-start justify-between gap-3 mb-3">
                        <div className="card-title-wrapper flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 p-1.5 flex items-center justify-center shrink-0">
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
                          <div className="card-title-content flex-1 min-w-0">
                            <h3 className="card-title font-bold text-white text-sm group-hover:text-cyan-300 transition-colors">
                              {item.name}
                            </h3>
                            <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate mt-0.5">
                              <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                              <span className="truncate">{item.company}</span>
                            </div>
                          </div>
                        </div>

                        <div className="card-badge flex flex-col items-end gap-1 shrink-0">
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Open Source
                          </span>
                          <span className="px-1.5 py-0.5 text-[9px] font-semibold rounded bg-slate-800 text-slate-300 uppercase">
                            {item.source}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Specifications & Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        {item.language && (
                          <span className="px-2 py-0.5 font-medium rounded bg-slate-950 text-cyan-300 border border-slate-800 flex items-center gap-1">
                            <Code2 className="w-3 h-3 text-cyan-400 shrink-0" />
                            <span>{item.language}</span>
                          </span>
                        )}

                        {item.license && (
                          <span className="px-2 py-0.5 font-medium rounded bg-slate-950 text-teal-300 border border-slate-800 flex items-center gap-1">
                            <Shield className="w-3 h-3 text-teal-400 shrink-0" />
                            <span>{item.license}</span>
                          </span>
                        )}

                        <span className="px-2 py-0.5 font-medium rounded bg-slate-950 text-slate-400 border border-slate-800 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500 shrink-0" />
                          <span>{formatDate(item.updatedAt)}</span>
                        </span>
                      </div>
                    </div>

                    {/* Footer Metrics */}
                    <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1" title="GitHub Stars">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                          <span className="font-semibold text-slate-200">
                            {formatNumber(item.stars)}
                          </span>
                        </span>

                        {item.forks > 0 && (
                          <span className="flex items-center gap-1" title="GitHub Forks">
                            <GitFork className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="font-semibold text-slate-200">{formatNumber(item.forks)}</span>
                          </span>
                        )}

                        {item.downloads > 0 && (
                          <span className="flex items-center gap-1" title="Hugging Face Downloads">
                            <Download className="w-3.5 h-3.5 text-teal-400" />
                            <span className="font-semibold text-slate-200">{formatNumber(item.downloads)}</span>
                          </span>
                        )}
                      </div>

                      {isValidHfUrl(item.hfUrl || (item as any).huggingFaceUrl) ? (
                        <a
                          href={(item.hfUrl || (item as any).huggingFaceUrl)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold text-[11px] flex items-center gap-1 transition-colors"
                        >
                          <span>🤗 HF Model</span>
                        </a>
                      ) : isValidGithubUrl(item.repoUrl) ? (
                        <a
                          href={item.repoUrl!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-cyan-400 font-semibold text-[11px] flex items-center gap-1 transition-colors"
                        >
                          <span>View Repo</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {paginationMode === 'paged' && totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <div className="text-xs text-slate-400">
                    Page <strong className="text-white">{currentPage}</strong> of{' '}
                    <strong className="text-white">{totalPages}</strong> ({totalResults} total live results)
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      id="category-pagination-prev"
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
                        id={`category-pagination-page-${pageNum}`}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-9 h-9 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center ${
                          currentPage === pageNum
                            ? 'bg-cyan-600 text-white shadow'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      id="category-pagination-next"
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

              {/* Infinite Scroll Button */}
              {paginationMode === 'infinite' && visibleCount < totalResults && (
                <div className="text-center pt-4">
                  <button
                    id="category-infinite-load-btn"
                    onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                    className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl text-xs shadow-lg flex items-center gap-2 mx-auto min-h-[48px] transition-all"
                  >
                    <RefreshCw className="w-4 h-4 animate-spin-slow" />
                    <span>Load Next 20 Results ({totalResults - visibleCount} remaining)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
