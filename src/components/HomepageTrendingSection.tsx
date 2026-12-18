import React, { useState, useEffect } from 'react';
import { AnyItem } from '../types';
import { homepageKvService, HomepageTrendingPreset } from '../services/homepageKvService';
import { getItemBadges } from '../lib/searchUtils';
import { formatNumber, formatDate } from '../lib/utils';
import { Flame, TrendingUp, Star, Rocket, Sparkles, Clock, Download, ChevronRight, HelpCircle } from 'lucide-react';

interface HomepageTrendingSectionProps {
  baseItems: AnyItem[];
  onSelectItem: (item: AnyItem) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

const TABS: { key: HomepageTrendingPreset; label: string; icon: React.ReactNode }[] = [
  { key: 'homepage:trending:today', label: 'Trending Today', icon: <Flame className="w-3.5 h-3.5 text-amber-500" /> },
  { key: 'homepage:trending:week', label: 'Trending This Week', icon: <TrendingUp className="w-3.5 h-3.5 text-teal-600" /> },
  { key: 'homepage:most-starred', label: 'Most Starred', icon: <Star className="w-3.5 h-3.5 text-amber-500" /> },
  { key: 'homepage:fastest-growing', label: 'Fastest Growing', icon: <Rocket className="w-3.5 h-3.5 text-teal-600" /> },
  { key: 'homepage:new', label: 'New Releases', icon: <Sparkles className="w-3.5 h-3.5 text-teal-600" /> },
];

export const HomepageTrendingSection: React.FC<HomepageTrendingSectionProps> = ({
  baseItems,
  onSelectItem,
  onSelectTab
}) => {
  const [activeKey, setActiveKey] = useState<HomepageTrendingPreset>('homepage:trending:today');
  const [items, setItems] = useState<AnyItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [typeFilter, setTypeFilter] = useState<'all' | 'model' | 'agent' | 'project'>('all');

  const loadData = async (key: HomepageTrendingPreset, forceRefresh = false) => {
    setIsLoading(true);
    try {
      const res = await homepageKvService.getHomepageTrending(key, { forceRefresh, baseItems });
      setItems(res.items);
    } catch (err) {
      console.error('[HomepageTrendingSection] Error loading data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeKey);
  }, [activeKey, baseItems]);

  const filteredItems = React.useMemo(() => {
    if (typeFilter === 'all') return items.slice(0, 9);
    return items.filter((i) => i.type === typeFilter).slice(0, 9);
  }, [items, typeFilter]);

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-[1350px] mx-auto border-b border-slate-200/90">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Trending Tools & Technologies
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-0.5">
            Discover trending open-source AI models, agents, repositories, and frameworks.
          </p>
        </div>

        <button
          id="btn-explore-search"
          onClick={() => onSelectTab('search')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>Open Full Search</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Preset Tabs Selector */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200/90 rounded-xl mb-4 shadow-2xs">
        {TABS.map((tab) => {
          const isActive = activeKey === tab.key;
          return (
            <button
              key={tab.key}
              id={`tab-hp-${tab.key.replace(/:/g, '-')}`}
              onClick={() => setActiveKey(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-teal-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-filter by Type */}
      <div className="flex items-center justify-between gap-4 mb-6 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-600">Filter by type:</span>
          <div className="inline-flex p-0.5 bg-white border border-slate-200 rounded-lg">
            {(['all', 'model', 'agent', 'project'] as const).map((t) => (
              <button
                key={t}
                id={`btn-hp-type-${t}`}
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t === 'all' ? 'All Types' : `${t}s`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Column Grid Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 py-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-white border border-slate-200 rounded-xl p-6">
          <p className="text-xs text-slate-500">No items available under this category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const badges = getItemBadges(item);
            const stars = 'stars' in item ? (item.stars || 0) : 'likes' in item ? (item.likes || 0) : 0;
            const downloads = 'downloads' in item ? (item.downloads || 0) : 0;

            return (
              <div
                key={item.id}
                id={`hp-item-${item.slug}`}
                onClick={() => onSelectItem(item)}
                className="group relative flex flex-col justify-between bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-5 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer h-full hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                        <img loading="lazy" decoding="async"
                          src={item.logo}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-900 text-base group-hover:text-teal-700 transition-colors line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{item.company}</p>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 text-[11px] font-medium rounded uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                      {item.type}
                    </span>
                  </div>

                  {/* Badges Bar */}
                  {badges.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {badges.map((b) => (
                        <span
                          key={b.type}
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded-full bg-slate-50 text-slate-700 border border-slate-200"
                        >
                          <span>{b.icon}</span>
                          <span>{b.label}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Category & License */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-50 text-slate-700 border border-slate-200">
                      {item.category}
                    </span>
                    {item.license && (
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-50 text-slate-600 border border-slate-200">
                        {item.license}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Metrics */}
                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-3">
                    {stars > 0 && (
                      <span className="flex items-center gap-1 text-slate-700 font-semibold" title="Stars / Likes">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{formatNumber(stars)}</span>
                      </span>
                    )}
                    {downloads > 0 && (
                      <span className="flex items-center gap-1 text-teal-700 font-semibold" title="Downloads">
                        <Download className="w-3.5 h-3.5 text-teal-600" />
                        <span>{formatNumber(downloads)}</span>
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {formatDate(item.updatedAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FAQ & Knowledge Block */}
      <div className="mt-10 p-5 sm:p-6 rounded-xl bg-white border border-slate-200/90 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <HelpCircle className="w-4 h-4 text-teal-600" />
          <h3>Frequently Asked Questions</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
            <h4 className="font-semibold text-slate-900 text-xs">Which open-source AI models are most popular?</h4>
            <p className="text-slate-600 leading-relaxed">
              DeepSeek-R1 (MIT Reasoning LLM), Qwen 2.5 72B, Llama 3.3 70B, and Gemma 2 lead benchmark accuracy across coding, mathematics, and agentic workflows.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
            <h4 className="font-semibold text-slate-900 text-xs">What are autonomous AI agents?</h4>
            <p className="text-slate-600 leading-relaxed">
              Autonomous agents (e.g. OpenHands, CrewAI, AutoGen) use LLMs as reasoning engines combined with memory, file tools, shell execution, and web browsing.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
            <h4 className="font-semibold text-slate-900 text-xs">How do I run open-source models locally?</h4>
            <p className="text-slate-600 leading-relaxed">
              You can install Ollama (`ollama run deepseek-r1`), LM Studio, or vLLM to run GGUF / AWQ quantizations locally on your hardware.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
            <h4 className="font-semibold text-slate-900 text-xs">What is the Model Context Protocol (MCP)?</h4>
            <p className="text-slate-600 leading-relaxed">
              Model Context Protocol (MCP) is an open standard connecting AI applications to data sources, filesystems, repositories, and APIs securely.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
