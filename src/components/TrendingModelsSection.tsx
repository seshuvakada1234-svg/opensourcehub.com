import React, { useState } from 'react';
import { ModelItem } from '../types';
import { formatNumber, formatDate } from '../lib/utils';
import { getItemBadges } from '../lib/searchUtils';
import { Download, Heart, Clock, Cpu, ChevronRight, Flame, TrendingUp, RefreshCw } from 'lucide-react';

interface TrendingModelsProps {
  models: ModelItem[];
  onSelectModel: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

export const TrendingModelsSection: React.FC<TrendingModelsProps> = ({
  models,
  onSelectModel,
  onSelectTab
}) => {
  const [period, setPeriod] = useState<'today' | 'week'>('today');

  const displayedModels = React.useMemo(() => {
    return [...models].sort((a, b) => {
      if (period === 'today') {
        const rankA = a.trendingRank || 99;
        const rankB = b.trendingRank || 99;
        if (rankA !== rankB) return rankA - rankB;
      }
      return (b.downloads || 0) + (b.likes || 0) * 10 - ((a.downloads || 0) + (a.likes || 0) * 10);
    }).slice(0, 8);
  }, [models, period]);

  return (
    <section className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto border-t border-zinc-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider mb-1">
            <Cpu className="w-4 h-4 text-white" />
            <span>Open Weights & Frontier AI</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Trending AI Models
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1">
            Top open source reasoning engines, coding models, and multimodal architectures.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Period Toggle */}
          <div className="inline-flex items-center p-1 bg-zinc-900 border border-zinc-800 rounded-xl shrink-0">
            <button
              id="btn-models-trending-today"
              onClick={() => setPeriod('today')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                period === 'today'
                  ? 'bg-white text-black font-bold border border-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-white" />
              <span>Trending Today</span>
            </button>
            <button
              id="btn-models-trending-week"
              onClick={() => setPeriod('week')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                period === 'week'
                  ? 'bg-white text-black font-bold border border-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-white" />
              <span>Trending This Week</span>
            </button>
          </div>

          <button
            id="btn-view-all-models"
            onClick={() => onSelectTab('search', 'type=model')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-zinc-300 transition-colors cursor-pointer self-start md:self-auto min-h-[44px]"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>

      {/* Grid: 1 card mobile, 2 tablet, 3 laptop, 4 desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
        {displayedModels.map((model) => {
          const badges = getItemBadges(model, period);

          return (
            <div
              key={model.id}
              id={`model-card-${model.slug}`}
              onClick={() => onSelectModel(model.slug)}
              className="group relative flex flex-col justify-between bg-zinc-900/90 border border-zinc-800 hover:border-zinc-500 rounded-2xl p-5 shadow-lg transition-all duration-300 cursor-pointer overflow-hidden h-full"
            >
              {/* Top gradient accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-white opacity-0 group-hover:opacity-100 transition-opacity" />

              <div>
                {/* Header: Logo, Name, Badge */}
                <div className="card-header flex items-start justify-between gap-3 mb-3">
                  <div className="card-title-wrapper flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-black border border-zinc-800 p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={model.logo}
                        alt={model.name}
                        loading="lazy"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="card-title-content flex-1 min-w-0">
                      <h3 className="card-title font-bold text-white text-base group-hover:text-zinc-200 transition-colors">
                        {model.name}
                      </h3>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">{model.company}</p>
                    </div>
                  </div>

                  {/* Open/Closed Badge */}
                  <span
                    className={`card-badge px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider shrink-0 border ${
                      model.isOpenSource
                        ? 'bg-black text-white border-zinc-700'
                        : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                    }`}
                  >
                    {model.isOpenSource ? 'Open Source' : 'Closed Source'}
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
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                  {model.description}
                </p>

                {/* Key tags: Context length & category */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-black text-zinc-300 border border-zinc-800">
                    {model.category}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-black text-zinc-300 border border-zinc-800">
                    Ctx: {model.contextLength}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-black text-zinc-400 border border-zinc-800">
                    {model.license}
                  </span>
                </div>

                {/* Native compatibility indicators */}
                <div className="flex flex-wrap items-center gap-1.5 mb-4 pt-2 border-t border-zinc-800 text-[10px] text-zinc-400">
                  <span className="font-medium text-zinc-500">Supports:</span>
                  {model.supportsOllama && (
                    <span className="px-1.5 py-0.5 rounded bg-black text-white border border-zinc-800">
                      Ollama
                    </span>
                  )}
                  {model.supportsVLLM && (
                    <span className="px-1.5 py-0.5 rounded bg-black text-zinc-200 border border-zinc-800">
                      vLLM
                    </span>
                  )}
                  {model.supportsLMStudio && (
                    <span className="px-1.5 py-0.5 rounded bg-black text-zinc-300 border border-zinc-800">
                      LM Studio
                    </span>
                  )}
                </div>
              </div>

              {/* Footer metrics */}
              <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1" title="Downloads">
                    <Download className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{formatNumber(model.downloads)}</span>
                  </span>
                  <span className="flex items-center gap-1" title="Likes">
                    <Heart className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{formatNumber(model.likes)}</span>
                  </span>
                </div>

                <span className="text-[11px] text-zinc-500 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-zinc-500" />
                  {formatDate(model.updatedAt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
