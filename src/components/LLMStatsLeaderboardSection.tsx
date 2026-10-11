import React, { useState, useEffect } from 'react';
import {
  Trophy,
  ExternalLink,
  ArrowRight,
  Sparkles,
  Brain,
  Code2,
  Calculator,
  Zap,
  DollarSign,
  CheckCircle2,
  Globe,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import { LLMStatsModel, LLMStatsLeaderboardResponse } from '../types';
import { llmStatsService } from '../services/llmStats.service';
import { apiClient } from '../services/apiClient';

interface LLMStatsLeaderboardSectionProps {
  onSelectTab: (tab: string, param?: string) => void;
  onSelectModel?: (slugOrName: string) => void;
}

type LeaderboardCategory = 'overall' | 'open' | 'reasoning' | 'coding' | 'math' | 'speed' | 'cost';

interface CategoryConfig {
  id: LeaderboardCategory;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ReactNode;
  metricLabel: string;
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'overall',
    label: 'Best Overall',
    shortLabel: 'Overall',
    description: 'Comprehensive rankings based on LLM Stats verified benchmarks & performance metrics',
    icon: <Trophy className="w-4 h-4 text-amber-500" />,
    metricLabel: 'LLM Score'
  },
  {
    id: 'open',
    label: 'Open Weights',
    shortLabel: 'Open Weights',
    description: 'Top-performing open weights and open source models (DeepSeek, Llama, Qwen, Mistral)',
    icon: <Globe className="w-4 h-4 text-emerald-600" />,
    metricLabel: 'Open Score'
  },
  {
    id: 'reasoning',
    label: 'Best Reasoning',
    shortLabel: 'Reasoning',
    description: 'Frontier reasoning, scientific logic, and high-difficulty benchmark evaluations (GPQA)',
    icon: <Brain className="w-4 h-4 text-purple-600" />,
    metricLabel: 'Reasoning'
  },
  {
    id: 'coding',
    label: 'Best Coding',
    shortLabel: 'Coding',
    description: 'Software engineering evaluations and repository benchmark performance (SWE-bench)',
    icon: <Code2 className="w-4 h-4 text-blue-600" />,
    metricLabel: 'Coding'
  },
  {
    id: 'math',
    label: 'Best Math',
    shortLabel: 'Math',
    description: 'Complex mathematical problem solving and symbolic reasoning (AIME / GSM8K)',
    icon: <Calculator className="w-4 h-4 text-rose-600" />,
    metricLabel: 'Math'
  },
  {
    id: 'speed',
    label: 'Fastest Speed',
    shortLabel: 'Speed',
    description: 'Verified real-world throughput and response streaming speeds (tokens/sec)',
    icon: <Zap className="w-4 h-4 text-amber-500" />,
    metricLabel: 'Throughput'
  },
  {
    id: 'cost',
    label: 'Best Value',
    shortLabel: 'Value / Cost',
    description: 'Highest performance per dollar based on live API input/output token pricing',
    icon: <DollarSign className="w-4 h-4 text-teal-600" />,
    metricLabel: 'Input $/M'
  }
];

function formatTime(isoString?: string): string {
  if (!isoString) return '—';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  } catch (_) {
    return '—';
  }
}

export const LLMStatsLeaderboardSection: React.FC<LLMStatsLeaderboardSectionProps> = ({
  onSelectTab,
  onSelectModel
}) => {
  const [activeCategory, setActiveCategory] = useState<LeaderboardCategory>('overall');
  const [leaderboardData, setLeaderboardData] = useState<LLMStatsLeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = async (forceRefresh = false) => {
    setIsLoading(true);

    try {
      const res = await apiClient.getLeaderboard(forceRefresh);
      setLeaderboardData(res);
    } catch (err: any) {
      console.warn('[LLMStatsLeaderboardSection] Error loading leaderboard:', err);
      setLeaderboardData({
        source: 'LLM_STATS',
        sourceUrl: 'https://llm-stats.com',
        retrievedAt: new Date().toISOString(),
        status: 'error',
        totalModels: 0,
        openModelsCount: 0,
        models: [],
        cached: false,
        error: err?.message || 'Failed to load leaderboard data'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(false);
  }, []);

  const currentCategoryConfig = CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];
  const allModels = leaderboardData?.models || [];
  const topModels = llmStatsService.getTopRankedModels(allModels, activeCategory, 6);
  const isErrorState = !isLoading && (leaderboardData?.status === 'error' || (allModels.length === 0 && !isLoading));

  const getMetricValue = (model: LLMStatsModel, cat: LeaderboardCategory): string => {
    switch (cat) {
      case 'speed':
        return model.speed !== undefined && model.speed > 0 ? `${model.speed} t/s` : '—';
      case 'cost':
        return model.inputPricePerMillion !== undefined ? `$${model.inputPricePerMillion.toFixed(2)}` : '—';
      case 'reasoning':
        return model.reasoning !== undefined ? `${model.reasoning.toFixed(1)}` : '—';
      case 'coding':
        return model.coding !== undefined ? `${model.coding.toFixed(1)}` : '—';
      case 'math':
        return model.math !== undefined ? `${model.math.toFixed(1)}` : '—';
      case 'open':
      case 'overall':
      default:
        return model.score !== undefined ? `${model.score.toFixed(1)}` : '—';
    }
  };

  const getRankBadgeClass = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-amber-100 text-amber-900 border-amber-300 font-extrabold shadow-2xs';
      case 2:
        return 'bg-slate-100 text-slate-800 border-slate-300 font-bold';
      case 3:
        return 'bg-amber-50 text-amber-800 border-amber-200 font-bold';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200 font-medium';
    }
  };

  return (
    <section id="llm-stats-leaderboard-section" className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header & Source Attribution */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <a
              href="https://llm-stats.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700 transition-colors"
            >
              <span>Source: <strong className="font-semibold text-slate-700">LLM Stats</strong></span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Model Benchmark Leaderboard
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Authentic accuracy, throughput, and pricing evaluations verified by LLM Stats across frontier and open-weight foundation models.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            id="view-all-benchmarks-button"
            onClick={() => onSelectTab('benchmarks')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition shadow-2xs cursor-pointer"
          >
            <span>Full Leaderboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Pills Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2.5 mb-4 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`tab-category-${cat.id}`}
              onClick={() => setActiveCategory(cat.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all border cursor-pointer ${
                isActive
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs font-semibold'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Category Subhead */}
      <div className="flex items-center justify-between mb-4 text-xs">
        <p className="text-slate-600 font-medium">
          {currentCategoryConfig.description}
        </p>
        <span className="text-slate-400 font-medium">
          Showing Top {topModels.length} of {allModels.length} Models
        </span>
      </div>

      {/* Loading Skeleton / Error State / Empty State / Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl border border-slate-200 bg-white/70 animate-pulse p-5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-2/3" />
                <div className="h-3 bg-slate-100 rounded w-1/3" />
              </div>
              <div className="h-8 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : isErrorState ? (
        <div className="text-center py-12 border border-dashed border-rose-200 rounded-xl bg-rose-50/40 p-6">
          <AlertTriangle className="w-6 h-6 text-rose-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-800">Leaderboard Data Currently Unavailable</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {leaderboardData?.error || 'Unable to connect to LLM Stats API. Please verify network access.'}
          </p>
          <button
            onClick={() => loadData(true)}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry Connection</span>
          </button>
        </div>
      ) : topModels.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-300 rounded-xl bg-white">
          <p className="text-sm text-slate-500">No benchmark records available for this category right now.</p>
          <button
            onClick={() => onSelectTab('benchmarks')}
            className="mt-3 text-xs font-semibold text-teal-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>View Full Leaderboard</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topModels.map((model, idx) => {
            const rank = idx + 1;
            const metricVal = getMetricValue(model, activeCategory);

            return (
              <div
                key={model.id}
                id={`leaderboard-card-${model.id}`}
                onClick={() => {
                  if (onSelectModel) {
                    onSelectModel(model.name);
                  } else {
                    onSelectTab('models', model.name);
                  }
                }}
                className="group relative flex flex-col justify-between p-5 rounded-xl border border-slate-200/90 bg-white hover:border-teal-300 hover:shadow-md transition-all cursor-pointer"
              >
                <div>
                  {/* Top Bar: Rank + Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs border ${getRankBadgeClass(rank)}`}>
                        {rank}
                      </span>
                      <span className="text-xs font-medium text-slate-500 truncate max-w-[130px]">
                        {model.organization || 'Community'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {model.isOpenWeight && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Open
                        </span>
                      )}
                      {model.tier === 'pro' && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                          Pro
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Model Name */}
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-1">
                    {model.name}
                  </h3>

                  {/* Tags: Context / Params / Speed / Price */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                    {model.parameters && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                        {model.parameters}B params
                      </span>
                    )}
                    {model.context && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                        {model.context === 1048576 || Math.abs(model.context - 1000000) < 50000
                          ? '1M ctx'
                          : model.context === 2097152 || Math.abs(model.context - 2000000) < 50000
                          ? '2M ctx'
                          : model.context >= 1000000
                          ? `${(model.context / 1000000).toFixed(1).replace(/\.0$/, '')}M ctx`
                          : model.context === 262144
                          ? '256k ctx'
                          : model.context === 131072
                          ? '128k ctx'
                          : model.context === 65536
                          ? '64k ctx'
                          : `${Math.round(model.context / 1000)}k ctx`}
                      </span>
                    )}
                    {model.speed !== undefined && model.speed > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-mono">
                        {model.speed} t/s
                      </span>
                    )}
                    {model.inputPricePerMillion !== undefined && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                        ${model.inputPricePerMillion.toFixed(2)}/M
                      </span>
                    )}
                  </div>
                </div>

                {/* Score & Primary Metric Bottom Bar */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500 font-medium">
                      {currentCategoryConfig.metricLabel}:
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {metricVal}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-semibold text-teal-600 group-hover:translate-x-0.5 transition-transform">
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer attribution */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
          <span>Scores and performance metrics sourced directly from <strong>LLM Stats / ZeroEval</strong>.</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Last sync: {formatTime(leaderboardData?.retrievedAt)}</span>
        </div>
      </div>
    </section>
  );
};
