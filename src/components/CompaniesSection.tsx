import React from 'react';
import { CompanyItem } from '../types';
import { Building2, ChevronRight, CheckCircle2, ArrowRight } from 'lucide-react';

interface CompaniesProps {
  companies: CompanyItem[];
  onSelectCompany: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

const FEATURED_COMPANY_SLUGS = [
  'openai',
  'google',
  'meta',
  'microsoft',
  'alibaba',
  'nvidia',
  'anthropic',
  'mistral',
  'bytedance',
  'xai'
];

export const CompaniesSection: React.FC<CompaniesProps> = ({
  companies,
  onSelectCompany,
  onSelectTab
}) => {
  // Ensure the 10 featured companies are ordered nicely
  const featuredCompanies = React.useMemo(() => {
    const map = new Map<string, CompanyItem>(companies.map((c) => [c.slug.toLowerCase(), c]));
    
    const matched: CompanyItem[] = [];
    FEATURED_COMPANY_SLUGS.forEach((slug) => {
      const found = map.get(slug);
      if (found) matched.push(found);
    });

    // Append any remaining companies from props if needed
    companies.forEach((c) => {
      if (!matched.some((m) => m.id === c.id)) {
        matched.push(c);
      }
    });

    return matched;
  }, [companies]);

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto border-t border-slate-800/60">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>Open Ecosystem Creators</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Featured AI Companies & Research Labs
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Explore open source software, weights, and tools contributed by world-leading tech organizations.
          </p>
        </div>

        <button
          id="btn-view-all-companies"
          onClick={() => onSelectTab('companies')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors cursor-pointer self-start sm:self-auto min-h-[44px]"
        >
          <span>View All Organizations</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
        {featuredCompanies.map((comp) => {
          const totalRepos = comp.featuredModelsCount + comp.featuredProjectsCount + comp.featuredAgentsCount;
          return (
            <button
              key={comp.id}
              id={`company-btn-${comp.slug}`}
              onClick={() => onSelectCompany(comp.slug)}
              className="group flex flex-col items-center text-center bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4.5 transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-lg hover:shadow-amber-500/10 min-h-[140px] justify-between"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800/90 p-2.5 flex items-center justify-center mb-2 group-hover:border-amber-500/40 transition-colors shrink-0">
                <img
                  src={comp.logo}
                  alt={comp.name}
                  loading="lazy"
                  className="w-full h-full object-contain filter group-hover:brightness-110 transition-all"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-center gap-1 mb-1">
                  <span className="font-bold text-slate-100 text-sm group-hover:text-amber-300 transition-colors">
                    {comp.name}
                  </span>
                  {comp.verified && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" title="Verified Publisher" />
                  )}
                </div>

                <p className="text-[11px] text-slate-400 font-mono">
                  {totalRepos > 0 ? `${totalRepos} Open Repos` : 'Active Publisher'}
                </p>
              </div>

              <span className="mt-2 text-[11px] text-amber-400/90 font-semibold group-hover:underline inline-flex items-center gap-0.5">
                <span>Explore Repos</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
