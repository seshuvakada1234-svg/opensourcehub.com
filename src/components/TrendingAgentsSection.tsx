import React, { useState } from 'react';
import { AgentItem } from '../types';
import { formatNumber, formatDate } from '../lib/utils';
import { getItemBadges } from '../lib/searchUtils';
import { Bot, Star, Download, Clock, ChevronRight, Flame, TrendingUp } from 'lucide-react';

interface TrendingAgentsProps {
  agents: AgentItem[];
  onSelectAgent: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

export const TrendingAgentsSection: React.FC<TrendingAgentsProps> = ({
  agents,
  onSelectAgent,
  onSelectTab
}) => {
  const [period, setPeriod] = useState<'today' | 'week'>('today');

  const displayedAgents = React.useMemo(() => {
    return [...agents].sort((a, b) => {
      if (period === 'today') {
        const rankA = a.trendingRank || 99;
        const rankB = b.trendingRank || 99;
        if (rankA !== rankB) return rankA - rankB;
      }
      return (b.stars || 0) - (a.stars || 0);
    }).slice(0, 6);
  }, [agents, period]);

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-[1350px] mx-auto border-b border-slate-200/90">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Trending AI Agents
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-0.5">
            Autonomous coders, multi-agent orchestrators, and terminal CLI assistants.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Period Toggle */}
          <div className="inline-flex items-center p-0.5 bg-white border border-slate-200 rounded-lg shrink-0 shadow-2xs">
            <button
              id="btn-agents-trending-today"
              onClick={() => setPeriod('today')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                period === 'today'
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>Today</span>
            </button>
            <button
              id="btn-agents-trending-week"
              onClick={() => setPeriod('week')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                period === 'week'
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-teal-600" />
              <span>This Week</span>
            </button>
          </div>

          <button
            id="btn-view-all-agents"
            onClick={() => onSelectTab('agents')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 transition-colors cursor-pointer"
          >
            <span>Explore All Agents</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayedAgents.map((agent) => {
          const badges = getItemBadges(agent, period);

          return (
            <div
              key={agent.id}
              id={`agent-card-${agent.slug}`}
              onClick={() => onSelectAgent(agent.slug)}
              className="group relative flex flex-col justify-between bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-5 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer h-full hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={agent.logo}
                        alt={agent.name}
                        loading="lazy"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-teal-700 transition-colors line-clamp-1">
                        {agent.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{agent.company}</p>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 text-[11px] font-medium rounded uppercase shrink-0 border ${
                      agent.isOpenSource
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {agent.isOpenSource ? 'Open Source' : 'Closed'}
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
                  {agent.description}
                </p>

                {/* Framework & Category */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-50 text-slate-700 border border-slate-200">
                    {agent.category}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-50 text-slate-600 border border-slate-200">
                    {agent.framework}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-slate-700 font-semibold" title="GitHub Stars">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{formatNumber(agent.stars)}</span>
                  </span>
                  {agent.downloads > 0 && (
                    <span className="flex items-center gap-1 text-teal-700 font-semibold" title="Downloads / Pulls">
                      <Download className="w-3.5 h-3.5 text-teal-600" />
                      <span>{formatNumber(agent.downloads)}</span>
                    </span>
                  )}
                </div>

                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {formatDate(agent.updatedAt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
