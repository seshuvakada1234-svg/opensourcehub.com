import React from 'react';
import { ModelItem } from '../types';
import { formatNumber, formatDate } from '../lib/utils';
import { Download, Heart, Clock, Cpu, ChevronRight } from 'lucide-react';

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
  return (
    <section className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Cpu className="w-4 h-4" />
            <span>Open Weights & Frontier AI</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Trending AI Models
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Top open source reasoning engines, coding models, and multimodal architectures.
          </p>
        </div>

        <button
          id="btn-view-all-models"
          onClick={() => onSelectTab('search', 'type=model')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer self-start sm:self-auto min-h-[44px]"
        >
          <span>View All Models</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Grid: 1 card mobile, 2 tablet, 3 laptop, 4 desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
        {models.map((model) => (
          <div
            key={model.id}
            id={`model-card-${model.slug}`}
            onClick={() => onSelectModel(model.slug)}
            className="group relative flex flex-col justify-between bg-slate-900/90 border border-slate-800 hover:border-violet-500/50 rounded-2xl p-5 shadow-lg hover:shadow-violet-500/10 transition-all duration-300 cursor-pointer overflow-hidden h-full"
          >
            {/* Top gradient accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div>
              {/* Header: Logo, Name, Badge */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 p-1.5 flex items-center justify-center shrink-0">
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
                  <div className="min-w-0">
                    <h3 className="font-bold text-white text-base group-hover:text-violet-300 transition-colors truncate">
                      {model.name}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{model.company}</p>
                  </div>
                </div>

                {/* Open/Closed Badge */}
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider shrink-0 border ${
                    model.isOpenSource
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  {model.isOpenSource ? 'Open Source' : 'Closed Source'}
                </span>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                {model.description}
              </p>

              {/* Key tags: Context length & category */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-950 text-indigo-300 border border-slate-800">
                  {model.category}
                </span>
                <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-950 text-cyan-300 border border-slate-800">
                  Ctx: {model.contextLength}
                </span>
                <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-950 text-slate-300 border border-slate-800">
                  {model.license}
                </span>
              </div>

              {/* Native compatibility indicators */}
              <div className="flex flex-wrap items-center gap-1.5 mb-4 pt-2 border-t border-slate-800/60 text-[10px] text-slate-400">
                <span className="font-medium text-slate-500">Supports:</span>
                {model.supportsOllama && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/50">
                    Ollama
                  </span>
                )}
                {model.supportsVLLM && (
                  <span className="px-1.5 py-0.5 rounded bg-violet-950/60 text-violet-300 border border-violet-800/50">
                    vLLM
                  </span>
                )}
                {model.supportsLMStudio && (
                  <span className="px-1.5 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/50">
                    LM Studio
                  </span>
                )}
              </div>
            </div>

            {/* Footer metrics */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1" title="Downloads">
                  <Download className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{formatNumber(model.downloads)}</span>
                </span>
                <span className="flex items-center gap-1" title="Likes">
                  <Heart className="w-3.5 h-3.5 text-pink-400" />
                  <span>{formatNumber(model.likes)}</span>
                </span>
              </div>

              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(model.updatedAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
