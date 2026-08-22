import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, TrendingUp, Cpu, Bot, FolderGit2, ArrowRight, 
  Database, Wrench, Building2, Sparkles, Command, Loader2
} from 'lucide-react';
import { useSearch } from '../context/SearchContext';
import { AnyItem } from '../types';
import { formatNumber } from '../lib/utils';

interface HeroSectionProps {
  onSelectTab: (tab: string, param?: string) => void;
  allItems?: AnyItem[];
  onSelectItem?: (item: AnyItem) => void;
}

const QUICK_SEARCH_CHIPS = [
  { label: 'LLMs', query: 'LLM', icon: '🧠' },
  { label: 'Coding Agents', query: 'Coding Agent', icon: '🤖' },
  { label: 'Text to Video', query: 'Text to Video', icon: '🎥' },
  { label: 'Image Generation', query: 'Image Generation', icon: '🖼' },
  { label: 'Voice AI', query: 'Voice AI', icon: '🗣' },
  { label: 'MCP Servers', query: 'MCP', icon: '🔌' },
  { label: 'RAG', query: 'RAG', icon: '⚡' },
  { label: 'OCR', query: 'OCR', icon: '📄' },
];

const TRENDING_SEARCHES = [
  'DeepSeek-R1',
  'Qwen-2.5',
  'LTX-Video',
  'OpenHands',
  'Claude Code',
  'Wan 2.1',
  'Ollama',
  'vLLM',
  'LangChain'
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectTab,
  allItems = [],
  onSelectItem
}) => {
  const searchCtx = useSearch();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const query = searchCtx.query;

  // Filter autocomplete suggestions based on user query
  const suggestions = React.useMemo(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = query.toLowerCase().trim();
    const source = allItems.length > 0 ? allItems : searchCtx.items;

    return source
      .filter((item) => {
        if (!item) return false;
        const nameMatch = typeof item.name === 'string' && item.name.toLowerCase().includes(q);
        const descMatch = typeof item.description === 'string' && item.description.toLowerCase().includes(q);
        const compMatch = 'company' in item && typeof (item as any).company === 'string' && (item as any).company.toLowerCase().includes(q);
        const tagsMatch = Array.isArray(item.tags) && item.tags.some((t) => typeof t === 'string' && t.toLowerCase().includes(q));
        return nameMatch || descMatch || compMatch || tagsMatch;
      })
      .slice(0, 6);
  }, [query, allItems, searchCtx.items]);

  useEffect(() => {
    if (suggestions.length > 0 && query.trim().length >= 2) {
      setIsDropdownOpen(true);
    } else {
      setIsDropdownOpen(false);
    }
    setSelectedIndex(-1);
  }, [query, suggestions.length]);

  // Click outside listener to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsDropdownOpen(false);
    
    if (selectedIndex >= 0 && suggestions[selectedIndex]) {
      const target = suggestions[selectedIndex];
      if (onSelectItem) {
        onSelectItem(target);
        return;
      }
    }

    searchCtx.executeSearch(searchCtx.query, true, 'HeroSection:SubmitSearch');
    const params = new URLSearchParams();
    if (searchCtx.query.trim()) params.set('q', searchCtx.query.trim());
    const searchStr = params.toString();
    const newUrl = searchStr ? `/search?${searchStr}` : '/search';
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', newUrl);
    }
    onSelectTab('search');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      handleSearchSubmit();
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  const handleTagClick = (tag: string) => {
    setIsDropdownOpen(false);
    searchCtx.setQuery(tag);
    searchCtx.executeSearch(tag, true, 'HeroSection:ClickTag');
    const params = new URLSearchParams();
    params.set('q', tag);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `/search?${params.toString()}`);
    }
    onSelectTab('search');
  };

  const handleSuggestionClick = (item: AnyItem) => {
    setIsDropdownOpen(false);
    if (onSelectItem) {
      onSelectItem(item);
    } else {
      handleTagClick(item.name);
    }
  };

  return (
    <section className="relative pt-10 pb-12 sm:pt-14 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/90 bg-[#F4F8FC]">
      <div className="max-w-[1350px] mx-auto">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          
          {/* Centered Heading */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.2]">
            Open Source AI & Developer Tools Hub
          </h1>

          {/* Supporting Text */}
          <p className="text-slate-600 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed font-normal">
            Discover AI models, agents, repositories, datasets, MCP servers, frameworks and developer tools.
          </p>

          {/* Large White Search Box */}
          <div ref={searchRef} className="max-w-2xl mx-auto pt-2 relative">
            <form 
              onSubmit={handleSearchSubmit} 
              className="relative flex items-center bg-white border border-slate-300/90 hover:border-slate-400 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-500/10 rounded-xl p-1.5 shadow-sm transition-all"
            >
              <div className="flex items-center flex-1 pl-3 pr-2">
                <Search className="w-5 h-5 text-slate-400 mr-2.5 shrink-0" />
                <input
                  ref={inputRef}
                  id="hero-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => searchCtx.setQuery(e.target.value)}
                  onFocus={() => {
                    if (suggestions.length > 0) setIsDropdownOpen(true);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Search AI models, agents, repositories, tools..."
                  className="w-full py-2.5 bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none text-sm sm:text-base font-normal"
                />
                {searchCtx.isSearching && (
                  <Loader2 className="w-4 h-4 text-teal-600 animate-spin mr-2 shrink-0" />
                )}
              </div>

              <button
                id="hero-search-button"
                type="submit"
                className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold text-sm transition-all cursor-pointer shrink-0 shadow-xs active:scale-[0.98]"
              >
                <span>Search</span>
              </button>
            </form>

            {/* Autocomplete Suggestions Dropdown */}
            {isDropdownOpen && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden text-left divide-y divide-slate-100 animate-in fade-in duration-150">
                <div className="px-3.5 py-2 bg-slate-50 flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <span>Suggestions</span>
                  <span className="flex items-center gap-1 font-mono text-[10px] text-slate-400">
                    <Command className="w-3 h-3" /> ↑↓ to navigate, Enter
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto py-1">
                  {suggestions.map((item, index) => {
                    const isHighlighted = index === selectedIndex;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSuggestionClick(item)}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={`px-3.5 py-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                          isHighlighted ? 'bg-slate-100' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 p-1 flex items-center justify-center shrink-0">
                            {item.logo ? (
                              <img src={item.logo} alt={item.name} className="w-full h-full object-contain" onError={(e) => ((e.target as HTMLElement).style.display = 'none')} />
                            ) : item.type === 'model' ? (
                              <Cpu className="w-3.5 h-3.5 text-teal-600" />
                            ) : item.type === 'agent' ? (
                              <Bot className="w-3.5 h-3.5 text-teal-600" />
                            ) : (
                              <FolderGit2 className="w-3.5 h-3.5 text-teal-600" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-slate-900 text-sm truncate">{item.name}</span>
                              <span className="px-1.5 py-0.2 text-[10px] font-medium rounded uppercase bg-slate-100 text-slate-600 border border-slate-200">
                                {item.type}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 truncate">{item.company} • {item.description}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0 font-mono">
                          {item.stars ? (
                            <span className="text-amber-600 font-medium">★ {formatNumber(item.stars)}</span>
                          ) : item.downloads ? (
                            <span className="text-teal-700 font-medium">↓ {formatNumber(item.downloads)}</span>
                          ) : null}
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Categories Chips */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  id={`quick-chip-${chip.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  onClick={() => handleTagClick(chip.query)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200/90 hover:border-slate-300 hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors text-xs font-medium shadow-2xs cursor-pointer"
                >
                  <span className="text-xs">{chip.icon}</span>
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>

            {/* Trending Searches */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium text-slate-500 mr-1">
                <TrendingUp className="w-3 h-3 text-teal-600" />
                Trending:
              </span>
              {TRENDING_SEARCHES.map((tag) => (
                <button
                  key={tag}
                  id={`trending-tag-${tag.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  onClick={() => handleTagClick(tag)}
                  className="px-2 py-0.5 rounded-md hover:bg-slate-200/60 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer text-xs font-medium"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Compact Statistics Cards Row */}
        <div className="mt-10 pt-8 border-t border-slate-200/90">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            
            {/* 1. AI Models */}
            <div 
              onClick={() => onSelectTab('search', 'type=model')}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-teal-500/50 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                <Cpu className="w-4 h-4 text-teal-600 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-medium text-slate-500">AI Models</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900">450+</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Open weights & LLMs</p>
            </div>

            {/* 2. Repositories */}
            <div 
              onClick={() => onSelectTab('search', 'type=project')}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-teal-500/50 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                <FolderGit2 className="w-4 h-4 text-teal-600 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-medium text-slate-500">Repositories</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900">12,000+</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Codebases & tools</p>
            </div>

            {/* 3. AI Agents */}
            <div 
              onClick={() => onSelectTab('agents')}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-teal-500/50 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                <Bot className="w-4 h-4 text-teal-600 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-medium text-slate-500">AI Agents</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900">150+</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Autonomous agents</p>
            </div>

            {/* 4. Datasets */}
            <div 
              onClick={() => onSelectTab('search', 'Dataset')}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-teal-500/50 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                <Database className="w-4 h-4 text-teal-600 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-medium text-slate-500">Datasets</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900">2,500+</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Training corpora</p>
            </div>

            {/* 5. Developer Tools */}
            <div 
              onClick={() => onSelectTab('search', 'Developer Tools')}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-teal-500/50 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                <Wrench className="w-4 h-4 text-teal-600 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-medium text-slate-500">Dev Tools</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900">3,000+</p>
              <p className="text-[11px] text-slate-500 mt-0.5">MCP & libraries</p>
            </div>

            {/* 6. Companies */}
            <div 
              onClick={() => onSelectTab('companies')}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-teal-500/50 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                <Building2 className="w-4 h-4 text-teal-600 group-hover:scale-105 transition-transform" />
                <span className="text-xs font-medium text-slate-500">Companies</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900">80+</p>
              <p className="text-[11px] text-slate-500 mt-0.5">AI labs & creators</p>
            </div>
          </div>
        </div>

        {/* Compact About Feature Blocks */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              Unified Search
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Search across the open-source AI ecosystem including GitHub repositories, Hugging Face models, and MCP tools in real time.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
              <FolderGit2 className="w-3.5 h-3.5 text-teal-600" />
              Developer Discovery
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Find useful frameworks, run models locally with Ollama / vLLM, and evaluate model performance benchmarks.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-teal-600" />
              Open Source Focus
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Discover verified open-source and open-weights technologies with permissive MIT, Apache-2.0, and community licenses.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
