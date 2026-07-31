import React from 'react';
import { Search, Sparkles, TrendingUp, Cpu, Bot, FolderGit2, ArrowRight } from 'lucide-react';
import { useSearch } from '../context/SearchContext';

interface HeroSectionProps {
  onSelectTab: (tab: string, param?: string) => void;
  trendingTags: string[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectTab,
  trendingTags
}) => {
  const searchCtx = useSearch();

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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

  const handleTagClick = (tag: string) => {
    searchCtx.setQuery(tag);
    searchCtx.executeSearch(tag, true, 'HeroSection:ClickTag');
    const params = new URLSearchParams();
    params.set('q', tag);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `/search?${params.toString()}`);
    }
    onSelectTab('search');
  };
  return (
    <section className="relative overflow-hidden pt-8 pb-12 sm:pt-14 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/60 bg-gradient-to-b from-slate-950 via-slate-900/80 to-slate-950">
      {/* Background mesh glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full sm:w-3/4 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-20 right-5 sm:right-10 w-48 sm:w-64 h-48 sm:h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative z-10 space-y-5 sm:space-y-6">
        {/* Top badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>Real-time Open Source AI & Developer Tool Index</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Discover Open Source <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
            AI Models, Agents & Dev Tools
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-400 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed px-2">
          Search over 12,000+ open weights, autonomous coding agents, developer frameworks, and company repositories synced directly with GitHub and Hugging Face.
        </p>

        {/* Hero Search Bar */}
        <div className="max-w-2xl mx-auto pt-2">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-300" />
            <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center bg-slate-900 border border-slate-700/80 rounded-2xl p-2 shadow-2xl gap-2 sm:gap-0">
              <div className="flex items-center flex-1 pl-2">
                <Search className="w-5 h-5 text-indigo-400 ml-1 shrink-0" />
                <input
                  id="hero-search-input"
                  type="text"
                  value={searchCtx.query}
                  onChange={(e) => searchCtx.setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearchSubmit();
                  }}
                  placeholder="Search AI Models, Agents, Projects... (DeepSeek, OpenHands, Lovable)"
                  className="w-full px-3 py-3 bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm sm:text-base min-h-[48px]"
                />
              </div>

              <button
                id="hero-search-button"
                onClick={() => handleSearchSubmit()}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm transition-all cursor-pointer shrink-0 shadow-md shadow-indigo-600/30 min-h-[48px] w-full sm:w-auto"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Trending Searches Chips with Horizontal Scroll on Mobile */}
          <div className="mt-4 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
            <span className="flex items-center gap-1 font-semibold text-xs text-slate-300 shrink-0">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
              Trending:
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {trendingTags.map((tag) => (
                <button
                  key={tag}
                  id={`hero-tag-${tag.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  onClick={() => handleTagClick(tag)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white hover:border-indigo-500/50 hover:bg-indigo-950/40 transition-colors cursor-pointer text-xs font-medium whitespace-nowrap min-h-[38px]"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Statistics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto pt-6 sm:pt-8 border-t border-slate-800/60 text-left">
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-violet-400 mb-1">
              <Cpu className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs uppercase font-bold text-slate-400">Models</span>
            </div>
            <p className="text-lg sm:text-xl font-extrabold text-white">450+ Weights</p>
            <p className="text-[10px] sm:text-[11px] text-slate-500">GLM, DeepSeek, Qwen</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-cyan-400 mb-1">
              <Bot className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs uppercase font-bold text-slate-400">Agents</span>
            </div>
            <p className="text-lg sm:text-xl font-extrabold text-white">120+ Agents</p>
            <p className="text-[10px] sm:text-[11px] text-slate-500">OpenHands, AutoGen</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <FolderGit2 className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs uppercase font-bold text-slate-400">Projects</span>
            </div>
            <p className="text-lg sm:text-xl font-extrabold text-white">12,000+ Repos</p>
            <p className="text-[10px] sm:text-[11px] text-slate-500">Pingora, PyTorch</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-1.5 text-amber-400 mb-1">
              <Sparkles className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs uppercase font-bold text-slate-400">24h Sync</span>
            </div>
            <p className="text-lg sm:text-xl font-extrabold text-white">Live Metrics</p>
            <p className="text-[10px] sm:text-[11px] text-slate-500">GitHub & HF APIs</p>
          </div>
        </div>
      </div>
    </section>
  );
};
