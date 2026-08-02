import React, { useState } from 'react';
import { AgentItem } from '../types';
import { formatNumber, formatDate, isValidGithubUrl, isValidHfUrl, isValidWebUrl } from '../lib/utils';
import {
  Bot,
  Star,
  Download,
  Terminal,
  ExternalLink,
  Copy,
  Check,
  ArrowLeft,
  Bookmark,
  Sparkles,
  Layers,
  Video,
  Image,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  FolderGit2,
  Cpu,
  Globe
} from 'lucide-react';
import { apiClient } from '../services/apiClient';

interface AgentDetailProps {
  agent: AgentItem;
  onBack: () => void;
  onBookmark: (id: string) => void;
  isBookmarked: boolean;
  onSelectTab: (tab: string, param?: string) => void;
}

export const AgentDetailPage: React.FC<AgentDetailProps> = ({
  agent,
  onBack,
  onBookmark,
  isBookmarked,
  onSelectTab
}) => {
  const [copied, setCopied] = useState(false);
  const [reviewsList, setReviewsList] = useState(agent.reviews || []);
  const [commentsList, setCommentsList] = useState(agent.comments || []);
  const [newReviewText, setNewReviewText] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [newRating, setNewRating] = useState(5);

  const handleCopy = () => {
    navigator.clipboard.writeText(agent.installation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;
    try {
      const added = await apiClient.addReview(agent.id, newRating, newReviewText, 'Developer User');
      setReviewsList([added, ...reviewsList]);
      setNewReviewText('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    try {
      const added = await apiClient.addComment(agent.id, newCommentText, 'Developer User');
      setCommentsList([added, ...commentsList]);
      setNewCommentText('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      {/* Back button */}
      <button
        id="btn-back-from-agent"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explorer</span>
      </button>

      {/* Hero Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 p-2.5 flex items-center justify-center shrink-0">
              <img src={agent.logo} alt={agent.name} className="w-full h-full object-contain" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {agent.name}
                </h1>

                <span
                  className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider border ${
                    agent.isOpenSource
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  {agent.isOpenSource ? 'Open Source Agent' : 'Closed Source'}
                </span>

                {/* Source Badges */}
                {isValidHfUrl((agent as any).hfUrl || (agent as any).huggingFaceUrl) && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1">
                    <span>🤗 Hugging Face Model</span>
                  </span>
                )}

                {isValidGithubUrl(agent.repoUrl) && (
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-xs font-bold flex items-center gap-1">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>GitHub Repository</span>
                  </span>
                )}
              </div>

              <p className="text-sm text-cyan-300 font-medium">
                Developed by{' '}
                <button
                  onClick={() => onSelectTab('companies', agent.companyId)}
                  className="hover:underline font-semibold text-cyan-400"
                >
                  {agent.company}
                </button>
              </p>

              <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
                {agent.fullDescription || agent.description}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              id={`btn-bookmark-agent-${agent.id}`}
              onClick={() => onBookmark(agent.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                isBookmarked
                  ? 'bg-cyan-600/30 text-cyan-300 border-cyan-500'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>{isBookmarked ? 'Bookmarked' : 'Save Favorite'}</span>
            </button>

            {/* Hugging Face Button */}
            {isValidHfUrl((agent as any).hfUrl || (agent as any).huggingFaceUrl) && (
              <a
                href={((agent as any).hfUrl || (agent as any).huggingFaceUrl)!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-amber-400" />
                <span>🤗 Hugging Face Model</span>
              </a>
            )}

            {/* GitHub Repository Button */}
            {isValidGithubUrl(agent.repoUrl) && (
              <a
                href={agent.repoUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-semibold transition-colors shadow-md shadow-cyan-600/20 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>GitHub Repository</span>
              </a>
            )}

            {/* Live Demo Button */}
            {isValidWebUrl(agent.demoUrl) && (
              <a
                href={agent.demoUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold transition-colors shadow-md shadow-teal-600/20 cursor-pointer"
              >
                <span>Live Demo</span>
              </a>
            )}

            {/* Official Website / Documentation Button */}
            {isValidWebUrl(agent.websiteUrl) &&
             !isValidGithubUrl(agent.websiteUrl) &&
             !isValidHfUrl(agent.websiteUrl) && (
              <a
                href={agent.websiteUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>Official Website</span>
              </a>
            )}
          </div>
        </div>

        {/* Specifications Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Framework & Tech</p>
            <p className="text-sm font-bold text-cyan-300 mt-0.5">{agent.framework}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">GitHub Stars</p>
            <p className="text-sm font-bold text-amber-300 mt-0.5">{formatNumber(agent.stars)}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Downloads / Pulls</p>
            <p className="text-sm font-bold text-teal-300 mt-0.5">{formatNumber(agent.downloads)}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Category</p>
            <p className="text-sm font-bold text-emerald-300 mt-0.5">{agent.category}</p>
          </div>
        </div>
      </div>

      {/* Features & Supported Models */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Features list */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span>Key Features & Capabilities</span>
          </h3>

          <ul className="space-y-2.5 text-xs text-slate-300">
            {(agent.features || []).map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Supported Models */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-teal-400" />
            <span>Supported LLM Engines</span>
          </h3>

          <div className="flex flex-wrap gap-2">
            {agent.supportedModels.map((m) => (
              <span
                key={m}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-teal-500/30 text-teal-200 text-xs font-semibold"
              >
                {m}
              </span>
            ))}
          </div>

          {agent.docsUrl && (
            <div className="pt-4 border-t border-slate-800">
              <a
                href={agent.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:underline"
              >
                <span>Read Full Documentation</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Installation Command */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Terminal className="w-5 h-5 text-cyan-400" />
          <span>Installation & Launch Script</span>
        </h3>

        <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200">
          <button
            id="btn-copy-agent-install"
            onClick={handleCopy}
            className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-lg text-[11px] font-sans text-slate-300 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <pre className="pr-16 whitespace-pre-wrap">{agent.installation}</pre>
        </div>
      </div>

      {/* Reviews & Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400" />
            <span>Agent Reviews ({reviewsList.length})</span>
          </h3>

          <form onSubmit={handleAddReview} className="space-y-3 bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <textarea
              id="agent-review-textarea"
              rows={2}
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              placeholder="Leave feedback on agent autonomy, tool usage, or stability..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
            <button type="submit" className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white rounded-lg text-xs font-semibold">
              Post Review
            </button>
          </form>

          <div className="space-y-3">
            {reviewsList.map((rev) => (
              <div key={rev.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1 text-xs">
                <span className="font-bold text-slate-200">{rev.userName}</span>
                <p className="text-slate-300">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-teal-400" />
            <span>Community Discussion</span>
          </h3>

          <form onSubmit={handleAddComment} className="space-y-3 bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <textarea
              id="agent-comment-textarea"
              rows={2}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Ask a question or share setup tips..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            <button type="submit" className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white rounded-lg text-xs font-semibold">
              Post Comment
            </button>
          </form>

          <div className="space-y-3">
            {commentsList.map((comm) => (
              <div key={comm.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1 text-xs">
                <span className="font-bold text-slate-200">{comm.userName}</span>
                <p className="text-slate-300">{comm.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Machine-Readable AEO/GEO Agent Specifications Block */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 space-y-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-teal-400 font-extrabold uppercase tracking-wider text-xs">
            <Sparkles className="w-4 h-4" />
            <h2>{agent.name} — Autonomous Agent Architecture & AEO Insights</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="font-bold text-white block">Autonomous Specifications</span>
              <ul className="space-y-1 text-slate-300 list-disc list-inside">
                <li><strong>Agent Name:</strong> {agent.name}</li>
                <li><strong>Framework / Language:</strong> {agent.framework || 'Python / Node.js'}</li>
                <li><strong>Developer / Organization:</strong> {agent.company}</li>
                <li><strong>Domain Category:</strong> {agent.category}</li>
                <li><strong>Primary Tools:</strong> File System, Shell Execution, Browser, Code Editor</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="font-bold text-white block">Execution & Setup Overview</span>
              <p className="text-slate-300 leading-relaxed">
                {agent.name} executes multi-step autonomous workflows by leveraging LLM reasoning loops with tool calling. Install directly via GitHub or run with Docker / Python virtual environments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
