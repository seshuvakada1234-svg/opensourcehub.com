import React, { useState, useEffect } from 'react';
import { AnyItem } from '../types';
import { homepageKvService, HomepageTrendingPreset } from '../services/homepageKvService';
import { getItemBadges } from '../lib/searchUtils';
import { formatNumber, formatDate } from '../lib/utils';
import { Flame, TrendingUp, Star, Rocket, Sparkles, RefreshCw, Clock, ExternalLink, Download, Heart, ChevronRight, CheckCircle } from 'lucide-react';

interface HomepageTrendingSectionProps {
  baseItems: AnyItem[];
  onSelectItem: (item: AnyItem) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

const TABS: { key: HomepageTrendingPreset; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'homepage:trending:today', label: 'Trending Today', icon: <Flame className="w-4 h-4 text-amber-400" />, color: 'amber' },
  { key: 'homepage:trending:week', label: 'Trending This Week', icon: <TrendingUp className="w-4 h-4 text-indigo-400" />, color: 'indigo' },
  { key: 'homepage:most-starred', label: 'Most Starred', icon: <Star className="w-4 h-4 text-emerald-400" />, color: 'emerald' },
  { key: 'homepage:fastest-growing', label: 'Fastest Growing', icon: <Rocket className="w-4 h-4 text-cyan-400" />, color: 'cyan' },
  { key: 'homepage:new', label: 'New Releases', icon: <Sparkles className="w-4 h-4 text-teal-400" />, color: 'teal' },
];

export const HomepageTrendingSection: React.FC<HomepageTrendingSectionProps> = ({
  baseItems,
  onSelectItem,
  onSelectTab
}) => {
  const [activeKey, setActiveKey] = useState<HomepageTrendingPreset>('homepage:trending:today');
  const [items, setItems] = useState<AnyItem[]>([]);
  const [fromCache, setFromCache] = useState<boolean>(true);
  const [cachedAt, setCachedAt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [typeFilter, setTypeFilter] = useState<'all' | 'model' | 'agent' | 'project'>('all');

  const loadData = async (key: HomepageTrendingPreset, forceRefresh = false) => {
    setIsLoading(true);
    try {
      const res = await homepageKvService.getHomepageTrending(key, { forceRefresh, baseItems });
      setItems(res.items);
      setFromCache(res.fromCache);
      setCachedAt(res.cachedAt);
    } catch (err) {
      console.error('[HomepageTrendingSection] Error loading KV data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeKey);
  }, [activeKey, baseItems]);

  const filteredItems = React.useMemo(() => {
    if (typeFilter === 'all') return items.slice(0, 8);
    return items.filter((i) => i.type === typeFilter).slice(0, 8);
  }, [items, typeFilter]);

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Homepage Trending
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Discover trending open-source AI models, agents, and repositories.
          </p>
        </div>
      </div>

      {/* Preset Tabs Selector */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-2xl mb-6 shadow-inner">
        {TABS.map((tab) => {
          const isActive = activeKey === tab.key;
          return (
            <button
              key={tab.key}
              id={`tab-hp-${tab.key.replace(/:/g, '-')}`}
              onClick={() => setActiveKey(tab.key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-filter by Type */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Filter type:</span>
          <div className="inline-flex p-0.5 bg-slate-950 border border-slate-800 rounded-lg">
            {(['all', 'model', 'agent', 'project'] as const).map((t) => (
              <button
                key={t}
                id={`btn-hp-type-${t}`}
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold capitalize transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t === 'all' ? 'All Types' : `${t}s`}
              </button>
            ))}
          </div>
        </div>

        <button
          id="btn-explore-search"
          onClick={() => onSelectTab('search')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <span>Open Full Search</span>
          <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
        </button>
      </div>

      {/* Grid Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 py-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-44 bg-slate-900 border border-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <p className="text-sm text-slate-400">No items available under this category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
          {filteredItems.map((item) => {
            const badges = getItemBadges(item);
            const stars = 'stars' in item ? (item.stars || 0) : 'likes' in item ? (item.likes || 0) : 0;
            const downloads = 'downloads' in item ? (item.downloads || 0) : 0;

            return (
              <div
                key={item.id}
                id={`hp-item-${item.slug}`}
                onClick={() => onSelectItem(item)}
                className="group relative flex flex-col justify-between bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 cursor-pointer overflow-hidden h-full"
              >
                {/* Top accent */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                <div>
                  {/* Header */}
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
                        <h3 className="card-title font-bold text-white text-base group-hover:text-emerald-300 transition-colors">
                          {item.name}
                        </h3>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{item.company}</p>
                      </div>
                    </div>

                    <span className={`card-badge px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider shrink-0 border ${
                      item.type === 'model'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : item.type === 'agent'
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                        : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                    }`}>
                      {item.type}
                    </span>
                  </div>

                  {/* Badges Bar */}
                  {badges.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {badges.map((b) => (
                        <span
                          key={b.type}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full border ${b.colorClass}`}
                        >
                          <span>{b.icon}</span>
                          <span>{b.label}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                    {item.description}
                  </p>

                  {/* Category & Tag */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-950 text-slate-300 border border-slate-800">
                      {item.category}
                    </span>
                    {item.license && (
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-950 text-slate-400 border border-slate-800">
                        {item.license}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Metrics */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1" title="Stars / Likes">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="text-amber-300 font-bold">{formatNumber(stars)}</span>
                    </span>
                    {downloads > 0 && (
                      <span className="flex items-center gap-1 text-emerald-400 font-bold" title="Downloads">
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{formatNumber(downloads)}</span>
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {formatDate(item.updatedAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AEO / GEO Structured FAQ Block for Answer Engine Optimization */}
      <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
        <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-sm uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <h3>Frequently Asked Questions & Answer Engine Insights</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white text-sm">Which open-source AI models are most popular in 2026?</h4>
            <p className="text-slate-300 leading-relaxed">
              DeepSeek-R1 (MIT Reasoning LLM), Qwen 2.5 72B (Alibaba Cloud), Llama 3.3 70B (Meta AI), and Gemma 2 (Google) lead benchmark accuracy across coding, mathematics, and agentic workflows.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white text-sm">What are autonomous AI agents and how do they differ from LLMs?</h4>
            <p className="text-slate-300 leading-relaxed">
              Autonomous agents (e.g. OpenHands, CrewAI, AutoGen) use LLMs as reasoning engines combined with memory, file tools, shell execution, and web browsing to complete end-to-end multi-step tasks independently.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white text-sm">How do I run open-source models on my local laptop or workstation?</h4>
            <p className="text-slate-300 leading-relaxed">
              You can install Ollama (`ollama run deepseek-r1`), LM Studio, or vLLM to run GGUF / AWQ quantizations on macOS Metal or NVIDIA CUDA GPUs locally with zero data sent to external clouds.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white text-sm">What is the Model Context Protocol (MCP)?</h4>
            <p className="text-slate-300 leading-relaxed">
              Model Context Protocol (MCP) is an open standard connecting AI applications to data sources, local filesystems, GitHub repositories, PostgreSQL databases, and external APIs securely.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
