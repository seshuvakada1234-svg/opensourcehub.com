import React from 'react';
import { CompanyItem } from '../types';
import { Building2, ChevronRight, CheckCircle2, ArrowRight } from 'lucide-react';

interface CompaniesProps {
  companies: CompanyItem[];
  onSelectCompany: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

export const CompaniesSection: React.FC<CompaniesProps> = ({
  companies,
  onSelectCompany,
  onSelectTab
}) => {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/60">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>Open Ecosystem Creators</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Leading Open Source Companies
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Explore open source software, weights, and tools contributed by tech leaders.
          </p>
        </div>

        <button
          id="btn-view-all-companies"
          onClick={() => onSelectTab('companies')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>View All Companies</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {companies.map((comp) => (
          <button
            key={comp.id}
            id={`company-btn-${comp.slug}`}
            onClick={() => onSelectCompany(comp.slug)}
            className="group flex flex-col items-center text-center bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-md hover:shadow-amber-500/10"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center mb-3 group-hover:border-amber-500/40 transition-colors">
              <img
                src={comp.logo}
                alt={comp.name}
                className="w-full h-full object-contain filter group-hover:brightness-110 transition-all"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>

            <div className="flex items-center gap-1 mb-1">
              <span className="font-bold text-slate-100 text-sm group-hover:text-amber-300 transition-colors">
                {comp.name}
              </span>
              {comp.verified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" title="Verified Publisher" />
              )}
            </div>

            <p className="text-[11px] text-slate-400 line-clamp-1 mb-2">
              {comp.featuredModelsCount + comp.featuredProjectsCount + comp.featuredAgentsCount} Open Repos
            </p>

            <span className="text-[10px] text-amber-400/90 font-medium group-hover:underline inline-flex items-center gap-0.5">
              <span>View Projects</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};
