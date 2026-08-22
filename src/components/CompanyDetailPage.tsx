import React, { useState } from 'react';
import { CompanyItem, ModelItem, AgentItem, ProjectItem, AnyItem } from '../types';
import { formatNumber, isValidGithubUrl, isValidWebUrl } from '../lib/utils';
import { Building2, ArrowLeft, ExternalLink, Cpu, Bot, FolderGit2, Star, CheckCircle2, Globe } from 'lucide-react';

interface CompanyDetailProps {
  company: CompanyItem;
  models: ModelItem[];
  agents: AgentItem[];
  projects: ProjectItem[];
  onBack: () => void;
  onSelectItem: (item: AnyItem) => void;
}

export const CompanyDetailPage: React.FC<CompanyDetailProps> = ({
  company,
  models,
  agents,
  projects,
  onBack,
  onSelectItem
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'models' | 'agents' | 'projects'>('all');

  const allItems: AnyItem[] = [...models, ...agents, ...projects];

  const displayed = allItems.filter((i) => {
    if (activeTab === 'models') return i.type === 'model';
    if (activeTab === 'agents') return i.type === 'agent';
    if (activeTab === 'projects') return i.type === 'project';
    return true;
  });

  return (
    <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-slate-800">
      {/* Back button */}
      <button
        id="btn-back-from-company"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Companies</span>
      </button>

      {/* Profile Header */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0">
              <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{company.name}</h1>
                {company.verified && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
              </div>
              <p className="text-xs text-slate-600 max-w-2xl">{company.description}</p>
              <p className="text-xs text-slate-400">{company.location}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isValidGithubUrl(company.githubUrl) && (
              <a
                href={company.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-medium text-slate-700 cursor-pointer transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-teal-700" />
                <span>GitHub Org</span>
              </a>
            )}

            {isValidWebUrl(company.websiteUrl) && !isValidGithubUrl(company.websiteUrl) && (
              <a
                href={company.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium cursor-pointer transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Website</span>
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-slate-500 text-[10px] uppercase font-semibold">Total Stars</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{formatNumber(company.totalStars)}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-slate-500 text-[10px] uppercase font-semibold">AI Models</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{models.length}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-slate-500 text-[10px] uppercase font-semibold">AI Agents</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{agents.length}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-slate-500 text-[10px] uppercase font-semibold">Open Projects</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{projects.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          All Ecosystem Repos ({allItems.length})
        </button>
        <button
          onClick={() => setActiveTab('models')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'models' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          Models ({models.length})
        </button>
        <button
          onClick={() => setActiveTab('agents')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'agents' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          Agents ({agents.length})
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'projects' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          Projects ({projects.length})
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {displayed.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectItem(item)}
            className="p-5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl cursor-pointer space-y-3 h-full flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-sm hover:text-teal-700 transition-colors truncate">{item.name}</h3>
                <span className="text-[11px] text-slate-500">{'category' in item ? (item as any).category : ''}</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 shrink-0 uppercase">
                {item.type}
              </span>
            </div>
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
