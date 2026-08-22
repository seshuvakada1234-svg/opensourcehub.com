import React from 'react';
import { AnyItem, ModelItem, ProjectItem } from '../types';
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
        color: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    }
    return {
      name: 'GitHub',
      icon: Github,
      color: 'bg-slate-100 text-slate-700 border-slate-200',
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
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-[1350px] mx-auto border-b border-slate-200/90">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Recently Indexed Repositories & Models
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-0.5">
            Recently updated open weights, developer repositories, and AI tools.
          </p>
        </div>

        <button
          id="btn-view-all-recent"
          onClick={() => onSelectTab('search')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>View All Indexed Repos</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
              className="group relative flex flex-col justify-between bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-5 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer h-full hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                {/* Header: Logo, Name, Source Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                      {item.logo ? (
                        <img
                          src={item.logo}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-contain"
                          onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                        />
                      ) : item.type === 'model' ? (
                        <Cpu className="w-5 h-5 text-teal-600" />
                      ) : item.type === 'agent' ? (
                        <Bot className="w-5 h-5 text-teal-600" />
                      ) : (
                        <FolderGit2 className="w-5 h-5 text-teal-600" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-teal-700 transition-colors line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{item.company || 'Open Source'}</p>
                    </div>
                  </div>

                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border shrink-0 ${source.color}`}>
                    <SourceIcon className="w-3 h-3" />
                    <span>{source.name}</span>
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded uppercase bg-slate-100 text-slate-700 border border-slate-200">
                    {item.type}
                  </span>
                  {item.category && (
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-50 text-slate-700 border border-slate-200">
                      {item.category}
                    </span>
                  )}
                  {item.primaryLanguage && (
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-50 text-slate-600 border border-slate-200">
                      {item.primaryLanguage}
                    </span>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  {stars !== undefined && stars > 0 ? (
                    <span className="flex items-center gap-1 text-slate-700 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {formatNumber(stars)}
                    </span>
                  ) : downloads !== undefined && downloads > 0 ? (
                    <span className="flex items-center gap-1 text-teal-700 font-semibold">
                      <Download className="w-3.5 h-3.5 text-teal-600" />
                      {formatNumber(downloads)}
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-medium text-[11px]">Active</span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock className="w-3 h-3 text-slate-400" />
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
