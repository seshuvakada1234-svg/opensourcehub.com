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
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      {/* Back button */}
      <button
        id="btn-back-from-company"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Companies</span>
      </button>

      {/* Profile Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-slate-950 border border-slate-800 p-3 flex items-center justify-center shrink-0">
              <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-extrabold text-white">{company.name}</h1>
                {company.verified && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              </div>
              <p className="text-xs text-slate-400 max-w-2xl">{company.description}</p>
              <p className="text-xs text-slate-500">{company.location}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isValidGithubUrl(company.githubUrl) && (
              <a
                href={company.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 text-teal-400" />
                <span>GitHub Org</span>
              </a>
            )}

            {isValidWebUrl(company.websiteUrl) && !isValidGithubUrl(company.websiteUrl) && (
              <a
                href={company.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>Website</span>
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800 text-xs">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase font-bold">Total Stars</p>
            <p className="text-base font-extrabold text-amber-300">{formatNumber(company.totalStars)}</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase font-bold">AI Models</p>
            <p className="text-base font-extrabold text-teal-300">{models.length}</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase font-bold">AI Agents</p>
            <p className="text-base font-extrabold text-cyan-300">{agents.length}</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase font-bold">Open Projects</p>
            <p className="text-base font-extrabold text-emerald-300">{projects.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'all' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white' : 'bg-slate-900 text-slate-400'
          }`}
        >
          All Ecosystem Repos ({allItems.length})
        </button>
        <button
          onClick={() => setActiveTab('models')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'models' ? 'bg-teal-600 text-white' : 'bg-slate-900 text-slate-400'
          }`}
        >
          Models ({models.length})
        </button>
        <button
          onClick={() => setActiveTab('agents')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'agents' ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-slate-400'
          }`}
        >
          Agents ({agents.length})
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'projects' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
          }`}
        >
          Projects ({projects.length})
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
        {displayed.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectItem(item)}
            className="p-5 bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl cursor-pointer space-y-3 h-full flex flex-col justify-between"
          >
            <div className="card-header flex items-start justify-between gap-3 mb-3">
              <div className="card-title-wrapper flex-1 min-w-0">
                <h3 className="card-title font-bold text-white text-base">{item.name}</h3>
              </div>
              <span className="card-badge px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 shrink-0">
                {item.type.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
          </div>
        ))}
      </div>

      {/* Machine-Readable Organization Ecosystem Summary */}
      <div className="mt-8 p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 text-xs sm:text-sm">
        <h2 className="font-bold text-emerald-400 uppercase tracking-wider text-xs flex items-center gap-2">
          <span>{company.name} Open Source Ecosystem — Knowledge Graph</span>
        </h2>
        <p className="text-slate-300 leading-relaxed">
          <strong>{company.name}</strong> develops and maintains {models.length} open-weights AI models, {agents.length} autonomous agent frameworks, and {projects.length} developer repositories.
        </p>
      </div>
    </div>
  );
};
