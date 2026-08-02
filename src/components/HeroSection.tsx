import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, Sparkles, TrendingUp, Cpu, Bot, FolderGit2, ArrowRight, 
  Database, Wrench, Building2, ExternalLink, Github, Loader2, Command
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
  { label: 'Text to Speech', query: 'Text to Speech', icon: '🎤' },
  { label: 'Text to Video', query: 'Text to Video', icon: '🎥' },
  { label: 'Image Generation', query: 'Image Generation', icon: '🖼' },
  { label: 'Coding Agents', query: 'Coding Agent', icon: '🤖' },
  { label: 'OCR', query: 'OCR', icon: '📄' },
  { label: 'RAG', query: 'RAG', icon: '⚡' },
  { label: 'MCP Servers', query: 'MCP', icon: '🔌' },
  { label: 'LLM', query: 'LLM', icon: '🧠' },
  { label: 'Voice AI', query: 'Voice AI', icon: '🗣' },
  { label: 'Robotics', query: 'Robotics', icon: '🦾' },
];

const TRENDING_SEARCHES = [
  'DeepSeek',
  'Qwen',
  'LTX',
  'CogVideoX',
  'Wan 2.2',
  'OpenHands',
  'Claude Code',
  'Gemini CLI',
  'PyTorch',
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
    <section className="relative overflow-hidden pt-8 pb-12 sm:pt-16 sm:pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800/60 bg-gradient-to-b from-slate-950 via-slate-900/90 to-slate-950">
      {/* Background ambient lighting glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full sm:w-4/5 h-80 bg-gradient-to-r from-emerald-600/15 via-teal-600/15 to-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-28 right-5 sm:right-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-36 left-5 sm:left-16 w-64 h-64 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6 sm:space-y-8">
        
        {/* Hero Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
          Search the World's Largest <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            Open Source AI Index
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-300 text-sm sm:text-base lg:text-lg max-w-3xl mx-auto leading-relaxed font-normal px-2">
          Discover AI models, agents, MCP servers, datasets, GitHub repositories, developer tools, and frameworks from GitHub and Hugging Face in one search.
        </p>

        {/* Main Hero Search Bar Container */}
        <div ref={searchRef} className="max-w-3xl mx-auto pt-1 relative">
          <div className="relative group">
            {/* Soft border gradient glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-3xl blur opacity-30 group-hover:opacity-60 transition duration-300" />
            
            <form onSubmit={handleSearchSubmit} className="relative flex flex-col sm:flex-row items-stretch sm:items-center bg-[#0F172A] border border-emerald-500/25 focus-within:shadow-[0_0_24px_rgba(16,185,129,0.35)] rounded-2xl sm:rounded-3xl p-2 sm:p-2.5 shadow-2xl gap-2 sm:gap-0 transition-all">
              <div className="flex items-center flex-1 pl-3 pr-2">
                <Search className="w-5 h-5 text-emerald-400 mr-2.5 shrink-0" />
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
                  placeholder="Search AI models, agents, repositories, MCP servers..."
                  className="w-full py-3 bg-transparent text-white placeholder-slate-400 focus:outline-none text-sm sm:text-base min-h-[48px] font-medium"
                />
                {searchCtx.isSearching && (
                  <Loader2 className="w-4 h-4 text-emerald-400 animate-spin mr-2 shrink-0" />
                )}
              </div>

              <button
                id="hero-search-button"
                type="submit"
                className="flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white rounded-xl sm:rounded-2xl font-bold text-sm transition-all cursor-pointer shrink-0 shadow-lg shadow-emerald-500/25 min-h-[48px] w-full sm:w-auto hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Search Index</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Autocomplete Suggestions Dropdown */}
          {isDropdownOpen && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-3 bg-slate-900/95 backdrop-blur-2xl border border-slate-700/90 rounded-2xl shadow-2xl z-50 overflow-hidden text-left divide-y divide-slate-800/80 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2 bg-slate-950/60 flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <span>Instant Suggestions</span>
                <span className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                  <Command className="w-3 h-3" /> Use ↑↓ to navigate, Enter to select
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
                      className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
                        isHighlighted ? 'bg-emerald-500/20 border-l-4 border-emerald-500 pl-3' : 'hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 p-1 flex items-center justify-center shrink-0">
                          {item.logo ? (
                            <img src={item.logo} alt={item.name} className="w-full h-full object-contain" onError={(e) => ((e.target as HTMLElement).style.display = 'none')} />
                          ) : item.type === 'model' ? (
                            <Cpu className="w-4 h-4 text-teal-400" />
                          ) : item.type === 'agent' ? (
                            <Bot className="w-4 h-4 text-cyan-400" />
                          ) : (
                            <FolderGit2 className="w-4 h-4 text-emerald-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm truncate">{item.name}</span>
                            <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded uppercase tracking-wider ${
                              item.type === 'model' ? 'bg-teal-500/20 text-teal-300' :
                              item.type === 'agent' ? 'bg-cyan-500/20 text-cyan-300' :
                              'bg-emerald-500/20 text-emerald-300'
                            }`}>
                              {item.type}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate">{item.company} • {item.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0 font-mono">
                        {item.stars ? (
                          <span className="flex items-center gap-1 text-amber-300">
                            ★ {formatNumber(item.stars)}
                          </span>
                        ) : item.downloads ? (
                          <span className="flex items-center gap-1 text-cyan-300">
                            ↓ {formatNumber(item.downloads)}
                          </span>
                        ) : null}
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Search Chips Below Search Bar */}
          <div className="mt-4 pt-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2 px-1">
              <span>Quick Categories:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  id={`quick-chip-${chip.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  onClick={() => handleTagClick(chip.query)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/60 hover:bg-emerald-950/40 text-slate-200 hover:text-white transition-all cursor-pointer text-xs font-medium shadow-sm hover:scale-[1.02] active:scale-95"
                >
                  <span className="text-xs">{chip.icon}</span>
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Trending Searches Chips */}
        <div className="pt-2 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2 py-2">
            <span className="flex items-center gap-1 font-bold text-xs text-slate-400 uppercase tracking-wider mr-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Trending Searches:
            </span>
            {TRENDING_SEARCHES.map((tag) => (
              <button
                key={tag}
                id={`trending-tag-${tag.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => handleTagClick(tag)}
                className="px-3 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 hover:text-emerald-300 hover:border-emerald-500/50 transition-colors cursor-pointer text-xs font-mono font-medium"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Live Statistics Section */}
        <div className="pt-8 sm:pt-10 border-t border-slate-800/80">
          <div className="text-center mb-5">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
              Live Ecosystem Index Statistics
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4 text-left">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-teal-500/40 transition-all duration-300 shadow-md group">
              <div className="flex items-center gap-2 text-teal-400 mb-2">
                <Cpu className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">AI Models</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">450+</p>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">Open weights & LLMs</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-emerald-500/40 transition-all duration-300 shadow-md group">
              <div className="flex items-center gap-2 text-emerald-400 mb-2">
                <FolderGit2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Repositories</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">12,000+</p>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">Developer tools & code</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-cyan-500/40 transition-all duration-300 shadow-md group">
              <div className="flex items-center gap-2 text-cyan-400 mb-2">
                <Bot className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">AI Agents</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">150+</p>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">Coding & task agents</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-amber-500/40 transition-all duration-300 shadow-md group">
              <div className="flex items-center gap-2 text-amber-400 mb-2">
                <Building2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Companies</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">80+</p>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">Labs & org publishers</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-teal-500/40 transition-all duration-300 shadow-md group">
              <div className="flex items-center gap-2 text-teal-400 mb-2">
                <Database className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Datasets</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">2,500+</p>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">Training corpora</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-emerald-500/40 transition-all duration-300 shadow-md group">
              <div className="flex items-center gap-2 text-emerald-400 mb-2">
                <Wrench className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Dev Tools</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">3,000+</p>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">Libraries & MCP servers</p>
            </div>
          </div>

          {/* AEO / GEO Machine-Readable AI Search Optimization Block */}
          <section className="mt-10 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-xs sm:text-sm text-slate-300 leading-relaxed space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider text-xs">
              <Sparkles className="w-4 h-4 shrink-0" />
              <h2>About OpenSourceHub — Open Source AI Engine</h2>
            </div>
            <p>
              <strong>OpenSourceHub</strong> (https://opensourcehub.in) is an open-source artificial intelligence index and universal search engine. It catalogs open-weights Large Language Models (LLMs), Vision Language Models (VLMs), autonomous software engineering agents (OpenHands, CrewAI, AutoGen), Model Context Protocol (MCP) servers, Hugging Face checkpoints, and developer tools.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/60">
                <span className="font-semibold text-emerald-300 block mb-1">Real-Time Data Sync</span>
                <span>Updated every 24 hours via official APIs from GitHub, Hugging Face, Ollama, PyPI, and npm.</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/60">
                <span className="font-semibold text-teal-300 block mb-1">Local Model Execution</span>
                <span>Provides one-click terminal commands for Ollama (`ollama run`), vLLM, and LM Studio.</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/60">
                <span className="font-semibold text-cyan-300 block mb-1">40 Agent Domains</span>
                <span>Categorizes autonomous agents across coding, web browsing, data analysis, and robotics.</span>
              </div>
            </div>
          </section>
        </div>

      </div>
    </section>
  );
};
