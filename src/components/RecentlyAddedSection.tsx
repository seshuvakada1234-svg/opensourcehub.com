import React from 'react';
import { AnyItem, ModelItem, ProjectItem, AgentItem } from '../types';
import { formatNumber, formatDate } from '../lib/utils';
import { Sparkles, Star, Download, Clock, Github, Globe, ChevronRight, Cpu, Bot, FolderGit2 } from 'lucide-react';

interface RecentlyAddedProps {
  items: AnyItem[];
  onSelectItem: (item: AnyItem) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

export const RecentlyAddedSection: React.FC<RecentlyAddedProps> = ({
  items,
  onSelectItem,
  onSelectTab
}) => {
  // Sort items by lastUpdated or fallback to created date
  const recentItems = React.useMemo(() => {
    return [...items]
      .sort((a, b) => {
        const dateA = new Date(a.lastUpdated || a.createdAt || 0).getTime();
        const dateB = new Date(b.lastUpdated || b.createdAt || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 6);
  }, [items]);

  const getSourceDetails = (item: AnyItem) => {
    const rawSource = (item as any).source;
    if (rawSource === 'huggingface' || item.type === 'model') {
      return {
        name: 'Hugging Face',
        icon: Globe,
        color: 'bg-zinc-800 text-zinc-200 border-zinc-700 hover:bg-zinc-700',
        badgeColor: 'text-zinc-200'
      };
    }
    return {
      name: 'GitHub',
      icon: Github,
      color: 'bg-zinc-800 text-zinc-200 border-zinc-700 hover:bg-zinc-700',
      badgeColor: 'text-zinc-200'
    };
  };

  const getRelativeTimeString = (dateStr?: string) => {
    if (!dateStr) return 'Recently added';
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    if (diffHours <= 1) return 'Updated 1h ago';
    if (diffHours < 24) return `Updated ${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays <= 7) return `Updated ${diffDays}d ago`;
    return `Updated ${formatDate(dateStr)}`;
  };

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto border-t border-zinc-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 animate-pulse text-white" />
            <span>Latest Repositories</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Recently Indexed Repositories & Models
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1">
            Recently updated open weights, developer repositories, and AI tools.
          </p>
        </div>

        <button
          id="btn-view-all-recent"
          onClick={() => onSelectTab('search')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-zinc-300 transition-colors cursor-pointer self-start sm:self-auto min-h-[44px]"
        >
          <span>View All Indexed Repos</span>
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
        {recentItems.map((item) => {
          const source = getSourceDetails(item);
          const SourceIcon = source.icon;
          const stars = (item as ProjectItem).stars;
          const downloads = (item as ModelItem).downloads;

          return (
            <div
              key={item.id}
              id={`recent-card-${item.slug}`}
              onClick={() => onSelectItem(item)}
              className="group relative flex flex-col justify-between bg-zinc-900/90 backdrop-blur-md border border-zinc-800 hover:border-zinc-500 rounded-2xl p-5 shadow-lg transition-all duration-300 cursor-pointer hover:scale-[1.01] overflow-hidden h-full"
            >
              {/* Subtle top indicator line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-white opacity-0 group-hover:opacity-100 transition-opacity" />

              <div>
                {/* Header: Logo/Type Icon, Name, Source Badge */}
                <div className="card-header flex items-start justify-between gap-3 mb-3">
                  <div className="card-title-wrapper flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-black border border-zinc-800 p-1.5 flex items-center justify-center shrink-0">
                      {item.logo ? (
                        <img
                          src={item.logo}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-contain"
                          onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                        />
                      ) : item.type === 'model' ? (
                        <Cpu className="w-5 h-5 text-white" />
                      ) : item.type === 'agent' ? (
                        <Bot className="w-5 h-5 text-zinc-300" />
                      ) : (
                        <FolderGit2 className="w-5 h-5 text-zinc-400" />
                      )}
                    </div>

                    <div className="card-title-content flex-1 min-w-0">
                      <h3 className="card-title font-bold text-white text-base group-hover:text-zinc-200 transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">{item.company || 'Open Source'}</p>
                    </div>
                  </div>

                  {/* Source Badge */}
                  <span className={`card-badge inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded-full border shrink-0 ${source.color}`}>
                    <SourceIcon className="w-3 h-3" />
                    <span>{source.name}</span>
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                  {item.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-black text-white border border-zinc-800 uppercase tracking-wider">
                    {item.type}
                  </span>
                  {item.category && (
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-black text-zinc-300 border border-zinc-800">
                      {item.category}
                    </span>
                  )}
                  {item.primaryLanguage && (
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-black text-zinc-400 border border-zinc-800">
                      {item.primaryLanguage}
                    </span>
                  )}
                </div>
              </div>

              {/* Footer Metrics & Sync Date */}
              <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                <div className="flex items-center gap-1 font-mono text-zinc-300">
                  {stars !== undefined ? (
                    <span className="flex items-center gap-1 text-white font-bold">
                      <Star className="w-3.5 h-3.5 fill-white text-white" />
                      {formatNumber(stars)} stars
                    </span>
                  ) : downloads !== undefined ? (
                    <span className="flex items-center gap-1 text-zinc-200 font-bold">
                      <Download className="w-3.5 h-3.5 text-zinc-400" />
                      {formatNumber(downloads)} downloads
                    </span>
                  ) : (
                    <span className="text-white font-semibold">Active Repo</span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                  <Clock className="w-3 h-3 text-zinc-500" />
                  <span>{getRelativeTimeString(item.lastUpdated || item.createdAt)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
