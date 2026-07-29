import React from 'react';
import { ProjectItem } from '../types';
import { formatNumber, formatDate } from '../lib/utils';
import { FolderGit2, Star, GitFork, Clock, ChevronRight } from 'lucide-react';

interface TrendingProjectsProps {
  projects: ProjectItem[];
  onSelectProject: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

export const TrendingProjectsSection: React.FC<TrendingProjectsProps> = ({
  projects,
  onSelectProject,
  onSelectTab
}) => {
  const getLanguageColor = (lang: string) => {
    const l = lang.toLowerCase();
    if (l.includes('rust')) return 'bg-amber-500';
    if (l.includes('python')) return 'bg-blue-500';
    if (l.includes('go')) return 'bg-cyan-500';
    if (l.includes('typescript')) return 'bg-indigo-500';
    if (l.includes('javascript')) return 'bg-yellow-400';
    if (l.includes('c++')) return 'bg-pink-500';
    return 'bg-emerald-500';
  };

  return (
    <section className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/60">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <FolderGit2 className="w-4 h-4" />
            <span>Developer Infrastructure & Frameworks</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Trending Open Source Projects
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Production-grade networking engines, web libraries, and developer tools.
          </p>
        </div>

        <button
          id="btn-view-all-projects"
          onClick={() => onSelectTab('search', 'type=project')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer self-start sm:self-auto min-h-[44px]"
        >
          <span>View All Projects</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
        {projects.map((project) => (
          <div
            key={project.id}
            id={`project-card-${project.slug}`}
            onClick={() => onSelectProject(project.slug)}
            className="group relative flex flex-col justify-between bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 cursor-pointer overflow-hidden h-full"
          >
            {/* Top gradient accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={project.logo}
                      alt={project.name}
                      loading="lazy"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-white text-base group-hover:text-emerald-300 transition-colors truncate">
                      {project.name}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{project.company}</p>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider shrink-0 border ${
                    project.isOpenSource
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  {project.isOpenSource ? 'Open Source' : 'Closed Source'}
                </span>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                {project.description}
              </p>

              {/* Language & License Tag */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded bg-slate-950 text-slate-200 border border-slate-800">
                  <span className={`w-2 h-2 rounded-full ${getLanguageColor(project.language)}`} />
                  {project.language}
                </span>

                <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-950 text-slate-300 border border-slate-800">
                  {project.license}
                </span>
              </div>
            </div>

            {/* Footer metrics */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1" title="GitHub Stars">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  <span>{formatNumber(project.stars)}</span>
                </span>
                <span className="flex items-center gap-1" title="GitHub Forks">
                  <GitFork className="w-3.5 h-3.5 text-slate-400" />
                  <span>{formatNumber(project.forks)}</span>
                </span>
              </div>

              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(project.updatedAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
