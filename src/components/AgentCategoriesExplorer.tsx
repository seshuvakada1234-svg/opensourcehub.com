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
  Download,
  Clock,
  Code2,
  Shield,
  Globe,
  ExternalLink,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown,
  Building2,
  Flame,
  CheckCircle2,
  AlertTriangle,
  RefreshCw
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

  // Data fetching state
  const [items, setItems] = useState<LiveAgentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);

  // Pagination
  const ITEMS_PER_PAGE = 20;
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationMode, setPaginationMode] = useState<'paged' | 'infinite'>('paged');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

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

  const fetchCategoryItems = async (cat: CategoryDef, query = '') => {
    setIsLoading(true);
    setError(null);
    setIsRateLimited(false);
    setCurrentPage(1);
    setVisibleCount(ITEMS_PER_PAGE);

    try {
      const res = await apiClient.getLiveCategoryAgents(cat.slug, query);
      setItems(res.items || []);
      if (res.isRateLimited) {
        setIsRateLimited(true);
      }
    } catch (err: any) {
      console.error('Failed to fetch category agents:', err);
      setError(err.message || 'Could not fetch live agent items.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCategory = (cat: CategoryDef) => {
    setSelectedCategory(cat);
    setInCategorySearch('');
    fetchCategoryItems(cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setItems([]);
    setError(null);
  };

  const filteredCategories = useMemo(() => {
    if (!globalCategorySearch.trim()) return categories;
    const q = globalCategorySearch.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.shortDesc.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q)
    );
  }, [categories, globalCategorySearch]);

  const filteredAndSortedItems = useMemo(() => {
    return items
      .filter((item) => {
        if (inCategorySearch.trim()) {
          const q = inCategorySearch.toLowerCase();
          const matchName = item.name.toLowerCase().includes(q);
          const matchDesc = item.description.toLowerCase().includes(q);
          const matchCompany = item.company.toLowerCase().includes(q);
          const matchTags = (item.tags || []).some((t) => t.toLowerCase().includes(q));
          if (!matchName && !matchDesc && !matchCompany && !matchTags) return false;
        }
        if (languageFilter !== 'All Languages') {
          if ((item.language || '').toLowerCase() !== languageFilter.toLowerCase()) return false;
        }
        if (licenseFilter !== 'All Licenses') {
          if (!item.license || !item.license.toLowerCase().includes(licenseFilter.toLowerCase())) return false;
        }
        if (frameworkFilter !== 'All Frameworks') {
          const matchFw =
            (item.framework || '').toLowerCase().includes(frameworkFilter.toLowerCase()) ||
            (item.tags || []).some((t) => t.toLowerCase().includes(frameworkFilter.toLowerCase())) ||
            item.description.toLowerCase().includes(frameworkFilter.toLowerCase());
          if (!matchFw) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'stars') return (b.stars || 0) - (a.stars || 0);
        if (sortBy === 'updated') return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        if (sortBy === 'downloads') return (b.downloads || 0) - (a.downloads || 0);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return 0;
      });
  }, [items, inCategorySearch, languageFilter, licenseFilter, frameworkFilter, sortBy]);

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
    <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 text-slate-800">
      {!selectedCategory ? (
        /* CATEGORIES INDEX PAGE */
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8 shadow-2xs">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
                <Bot className="w-3.5 h-3.5 text-teal-600" />
                <span>Live Open Source Category Explorer</span>
              </div>
              
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Discover Autonomous AI Agents Across 40 Specialized Domains
              </h1>
              
              <p className="text-slate-600 text-sm leading-relaxed">
                Explore real open-source agent repositories and models dynamically sourced from GitHub and Hugging Face. Live statistics, zero fake metrics.
              </p>

              {/* Search */}
              <div className="pt-2 relative max-w-xl">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="category-explorer-search-input"
                  type="text"
                  value={globalCategorySearch}
                  onChange={(e) => setGlobalCategorySearch(e.target.value)}
                  placeholder="Search 40 agent categories (e.g., Trading, Voice, Coding, Browser, MCP)..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                {globalCategorySearch && (
                  <button
                    onClick={() => setGlobalCategorySearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Preset Badges */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 text-xs">
            <span className="text-slate-600 font-semibold shrink-0 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-teal-600" />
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
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                >
                  <span>{matched.icon}</span>
                  <span>{matched.name}</span>
                </button>
              );
            })}
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCategories.map((cat) => (
              <div
                key={cat.id}
                id={`category-card-${cat.slug}`}
                onClick={() => handleSelectCategory(cat)}
                className="group flex flex-col justify-between bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-xs rounded-xl p-5 shadow-2xs transition-all cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 p-2 flex items-center justify-center text-xl shrink-0">
                      {cat.icon}
                    </div>

                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-teal-50 text-teal-800 border border-teal-200 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-teal-600" />
                      <span>Popular</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-teal-700 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {cat.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-600 flex items-center gap-1">
                    <Globe className="w-3 h-3 text-slate-400" />
                    <span>GitHub & HF</span>
                  </span>

                  <span className="text-teal-700 font-semibold group-hover:underline text-xs flex items-center gap-1">
                    <span>Explore</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* SINGLE CATEGORY VIEW */
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <button
                  id="btn-back-to-categories"
                  onClick={handleBackToCategories}
                  className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                  title="Back to All Categories"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-3">
                  <span className="text-2xl p-2 rounded-lg bg-slate-50 border border-slate-200">
                    {selectedCategory.icon}
                  </span>
                  <div>
                    <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <span>{selectedCategory.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 font-medium">
                        Popular Open Source
                      </span>
                    </h1>
                    <p className="text-xs text-slate-500">{selectedCategory.shortDesc}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs shrink-0">
                <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified Repositories</span>
                </span>
              </div>
            </div>

            {/* In-Category Search Box & Refine Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="in-category-search-input"
                  type="text"
                  value={inCategorySearch}
                  onChange={(e) => setInCategorySearch(e.target.value)}
                  placeholder={`Search inside ${selectedCategory.name} (e.g. repo name, framework, topic)...`}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                {inCategorySearch && (
                  <button
                    onClick={() => setInCategorySearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-2 shrink-0">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs text-slate-500 font-medium">Sort By:</span>
                <select
                  id="sort-agents-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
                >
                  <option value="stars">GitHub Stars (Highest First)</option>
                  <option value="updated">Recent Activity / Updated</option>
                  <option value="downloads">Downloads & Popularity</option>
                  <option value="name">Repository Name</option>
                </select>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-semibold flex items-center gap-1">
                <Filter className="w-3 h-3 text-slate-400" />
                Filter:
              </span>

              <select
                id="filter-language-select"
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-700 focus:outline-none cursor-pointer"
              >
                {POPULAR_LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>

              <select
                id="filter-license-select"
                value={licenseFilter}
                onChange={(e) => setLicenseFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-700 focus:outline-none cursor-pointer"
              >
                {POPULAR_LICENSES.map((lic) => (
                  <option key={lic} value={lic}>{lic}</option>
                ))}
              </select>

              <select
                id="filter-framework-select"
                value={frameworkFilter}
                onChange={(e) => setFrameworkFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-700 focus:outline-none cursor-pointer"
              >
                {POPULAR_FRAMEWORKS.map((fw) => (
                  <option key={fw} value={fw}>{fw}</option>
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
                  className="text-xs text-teal-700 hover:underline font-medium ml-auto cursor-pointer"
                >
                  Reset Refinements
                </button>
              )}
            </div>
          </div>

          {/* Result Count Info */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing <strong className="text-slate-900">{totalResults > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0}</strong>–
              <strong className="text-slate-900">{Math.min(currentPage * ITEMS_PER_PAGE, totalResults)}</strong> of{' '}
              <strong className="text-slate-900 font-bold">{totalResults}</strong> projects
            </div>

            <button
              onClick={() => setPaginationMode(paginationMode === 'paged' ? 'infinite' : 'paged')}
              className="text-slate-600 hover:text-slate-900 text-xs bg-white px-2.5 py-1 rounded-md border border-slate-200 cursor-pointer"
            >
              Mode: {paginationMode === 'paged' ? 'Page Numbers' : 'Infinite Scroll'}
            </button>
          </div>

          {/* Loading / Cards Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-4 bg-slate-100 rounded w-3/4" />
                      <div className="h-3 bg-slate-100 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="h-10 bg-slate-50 rounded" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">Unable to load category items</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">{error}</p>
              <button
                onClick={() => fetchCategoryItems(selectedCategory)}
                className="px-3.5 py-1.5 bg-slate-900 text-white hover:bg-slate-800 rounded-md text-xs font-semibold cursor-pointer"
              >
                Retry Request
              </button>
            </div>
          ) : filteredAndSortedItems.length === 0 ? (
            <div className="text-center py-12 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <Search className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700">No live agents found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No open source repositories matched your current filter criteria.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginatedItems.map((item) => (
                  <div
                    key={item.id}
                    id={`live-agent-card-${item.slug}`}
                    className="group flex flex-col justify-between bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-xs rounded-xl p-5 shadow-2xs transition-all"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center shrink-0">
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
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-slate-900 text-sm group-hover:text-teal-700 transition-colors truncate">
                              {item.name}
                            </h3>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate mt-0.5">
                              <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{item.company}</span>
                            </div>
                          </div>
                        </div>

                        <span className="px-1.5 py-0.5 text-[9px] font-semibold rounded bg-slate-100 text-slate-700 uppercase shrink-0">
                          {item.source}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        {item.language && (
                          <span className="px-2 py-0.5 font-medium rounded bg-slate-50 text-slate-700 border border-slate-200 flex items-center gap-1">
                            <Code2 className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{item.language}</span>
                          </span>
                        )}

                        {item.license && (
                          <span className="px-2 py-0.5 font-medium rounded bg-slate-50 text-slate-700 border border-slate-200 flex items-center gap-1">
                            <Shield className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{item.license}</span>
                          </span>
                        )}

                        <span className="px-2 py-0.5 font-medium rounded bg-slate-50 text-slate-500 border border-slate-200 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{formatDate(item.updatedAt)}</span>
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1" title="GitHub Stars">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span className="font-semibold text-slate-800">
                            {formatNumber(item.stars)}
                          </span>
                        </span>

                        {item.forks > 0 && (
                          <span className="flex items-center gap-1" title="GitHub Forks">
                            <GitFork className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-semibold text-slate-700">{formatNumber(item.forks)}</span>
                          </span>
                        )}

                        {item.downloads > 0 && (
                          <span className="flex items-center gap-1" title="Hugging Face Downloads">
                            <Download className="w-3.5 h-3.5 text-teal-600" />
                            <span className="font-semibold text-slate-700">{formatNumber(item.downloads)}</span>
                          </span>
                        )}
                      </div>

                      {isValidHfUrl(item.hfUrl || (item as any).huggingFaceUrl) ? (
                        <a
                          href={(item.hfUrl || (item as any).huggingFaceUrl)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>🤗 HF Model</span>
                        </a>
                      ) : isValidGithubUrl(item.repoUrl) ? (
                        <a
                          href={item.repoUrl!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-medium text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Repo</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {paginationMode === 'paged' && totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <div className="text-xs text-slate-500">
                    Page <strong className="text-slate-900">{currentPage}</strong> of{' '}
                    <strong className="text-slate-900">{totalPages}</strong> ({totalResults} total results)
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      id="category-pagination-prev"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="px-2.5 py-1.5 rounded-md text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        id={`category-pagination-page-${pageNum}`}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-7 h-7 rounded-md text-xs font-semibold transition-colors flex items-center justify-center cursor-pointer ${
                          currentPage === pageNum
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      id="category-pagination-next"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="px-2.5 py-1.5 rounded-md text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
