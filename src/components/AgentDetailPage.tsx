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
  MessageSquare,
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
    <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-slate-800">
      {/* Back button */}
      <button
        id="btn-back-from-agent"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explorer</span>
      </button>

      {/* Hero Card */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0">
              <img src={agent.logo} alt={agent.name} className="w-full h-full object-contain" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {agent.name}
                </h1>

                <span
                  className={`px-2.5 py-0.5 text-xs font-medium rounded uppercase tracking-wide border ${
                    agent.isOpenSource
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {agent.isOpenSource ? 'Open Source Agent' : 'Closed Source'}
                </span>

                {/* Source Badges */}
                {isValidHfUrl((agent as any).hfUrl || (agent as any).huggingFaceUrl) && (
                  <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium flex items-center gap-1">
                    <span>🤗 Hugging Face</span>
                  </span>
                )}

                {isValidGithubUrl(agent.repoUrl) && (
                  <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium flex items-center gap-1">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 font-medium">
                Developed by{' '}
                <button
                  onClick={() => onSelectTab('companies', agent.companyId)}
                  className="hover:underline font-semibold text-teal-700"
                >
                  {agent.company}
                </button>
              </p>

              <p className="text-slate-600 text-sm max-w-3xl leading-relaxed">
                {agent.fullDescription || agent.description}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              id={`btn-bookmark-agent-${agent.id}`}
              onClick={() => onBookmark(agent.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-teal-50 text-teal-700 border-teal-300 font-semibold'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isBookmarked ? 'Bookmarked' : 'Save'}</span>
            </button>

            {/* Hugging Face Button */}
            {isValidHfUrl((agent as any).hfUrl || (agent as any).huggingFaceUrl) && (
              <a
                href={((agent as any).hfUrl || (agent as any).huggingFaceUrl)!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5 text-amber-700" />
                <span>Hugging Face</span>
              </a>
            )}

            {/* GitHub Repository Button */}
            {isValidGithubUrl(agent.repoUrl) && (
              <a
                href={agent.repoUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>GitHub Repo</span>
              </a>
            )}

            {/* Live Demo Button */}
            {isValidWebUrl(agent.demoUrl) && (
              <a
                href={agent.demoUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <span>Live Demo</span>
              </a>
            )}

            {/* Official Website Button */}
            {isValidWebUrl(agent.websiteUrl) &&
             !isValidGithubUrl(agent.websiteUrl) &&
             !isValidHfUrl(agent.websiteUrl) && (
              <a
                href={agent.websiteUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-teal-600" />
                <span>Website</span>
              </a>
            )}
          </div>
        </div>

        {/* Specifications Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Framework & Tech</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{agent.framework}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">GitHub Stars</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{formatNumber(agent.stars)}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Downloads / Pulls</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{formatNumber(agent.downloads)}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Category</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{agent.category}</p>
          </div>
        </div>
      </div>

      {/* Features & Supported Models */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Features list */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>Key Features & Capabilities</span>
          </h3>

          <ul className="space-y-2 text-xs text-slate-700">
            {(agent.features || []).map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Supported Models */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <span>Supported LLM Engines</span>
          </h3>

          <div className="flex flex-wrap gap-2">
            {agent.supportedModels.map((m) => (
              <span
                key={m}
                className="px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold"
              >
                {m}
              </span>
            ))}
          </div>

          {agent.docsUrl && (
            <div className="pt-4 border-t border-slate-100">
              <a
                href={agent.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
              >
                <span>Read Full Documentation</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Installation Command */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-4 shadow-2xs">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-teal-600" />
          <span>Installation & Launch Script</span>
        </h3>

        <div className="relative bg-slate-900 rounded-lg p-4 font-mono text-xs text-slate-200">
          <button
            id="btn-copy-agent-install"
            onClick={handleCopy}
            className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-slate-800 border border-slate-700 hover:border-slate-600 rounded text-[11px] font-sans text-slate-300 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <pre className="pr-16 whitespace-pre-wrap">{agent.installation}</pre>
        </div>
      </div>

      {/* Reviews & Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Agent Reviews ({reviewsList.length})</span>
          </h3>

          <form onSubmit={handleAddReview} className="space-y-3 bg-slate-50 border border-slate-200 p-4 rounded-lg">
            <textarea
              id="agent-review-textarea"
              rows={2}
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              placeholder="Leave feedback on agent autonomy, tool usage, or stability..."
              className="w-full bg-white border border-slate-200 rounded-md p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            <button type="submit" className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-semibold cursor-pointer">
              Post Review
            </button>
          </form>

          <div className="space-y-2.5">
            {reviewsList.map((rev) => (
              <div key={rev.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1 text-xs">
                <span className="font-bold text-slate-900">{rev.userName}</span>
                <p className="text-slate-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-teal-600" />
            <span>Community Discussion</span>
          </h3>

          <form onSubmit={handleAddComment} className="space-y-3 bg-slate-50 border border-slate-200 p-4 rounded-lg">
            <textarea
              id="agent-comment-textarea"
              rows={2}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Ask a question or share setup tips..."
              className="w-full bg-white border border-slate-200 rounded-md p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            <button type="submit" className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-semibold cursor-pointer">
              Post Comment
            </button>
          </form>

          <div className="space-y-2.5">
            {commentsList.map((comm) => (
              <div key={comm.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1 text-xs">
                <span className="font-bold text-slate-900">{comm.userName}</span>
                <p className="text-slate-600">{comm.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
