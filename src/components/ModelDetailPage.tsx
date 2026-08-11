import React, { useState, useEffect } from 'react';
import { ModelItem } from '../types';
import { formatNumber, formatDate, isValidGithubUrl, isValidHfUrl, isValidWebUrl } from '../lib/utils';
import {
  Cpu,
  Download,
  Heart,
  Clock,
  Shield,
  Layers,
  Terminal,
  Copy,
  Check,
  ExternalLink,
  Star,
  MessageSquare,
  Sparkles,
  Zap,
  Bookmark,
  ArrowLeft,
  Share2,
  CheckCircle2,
  AlertCircle,
  FolderGit2,
  Globe
} from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { StarHistoryChart } from './StarHistoryChart';

interface ModelDetailProps {
  model: ModelItem;
  onBack: () => void;
  onBookmark: (id: string) => void;
  isBookmarked: boolean;
  onSelectTab: (tab: string, param?: string) => void;
}

export const ModelDetailPage: React.FC<ModelDetailProps> = ({
  model,
  onBack,
  onBookmark,
  isBookmarked,
  onSelectTab
}) => {
  const [activeTab, setActiveTab] = useState<'ollama' | 'vllm' | 'python' | 'docker'>('ollama');
  const [copied, setCopied] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [reviewsList, setReviewsList] = useState(model.reviews || []);
  const [commentsList, setCommentsList] = useState(model.comments || []);
  const [aiInsight, setAiInsight] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [liveCard, setLiveCard] = useState<string | null>(null);
  const [isLoadingLiveCard, setIsLoadingLiveCard] = useState(false);

  useEffect(() => {
    if (model.hfUrl && model.hfUrl.includes('huggingface.co')) {
      const modelId = model.hfUrl.replace('https://huggingface.co/', '');
      setIsLoadingLiveCard(true);
      apiClient.getHuggingFaceDetails(modelId)
        .then((res) => {
          if (res.card && res.card !== 'No official data available.') {
            setLiveCard(res.card);
          }
        })
        .catch((err) => console.warn('HuggingFace card load error', err))
        .finally(() => setIsLoadingLiveCard(false));
    }
  }, [model.hfUrl]);

  const getCommand = () => {
    if (activeTab === 'ollama') return model.installation.ollama || `ollama run ${model.slug}`;
    if (activeTab === 'vllm') return model.installation.vllm || `vllm serve ${model.hfUrl || model.slug}`;
    if (activeTab === 'python') return model.installation.python || `pip install transformers torch`;
    return model.installation.docker || `docker run -d --gpus all -p 8000:8000 vllm/vllm-openai:latest --model ${model.slug}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCommand());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;
    try {
      const added = await apiClient.addReview(model.id, newRating, newReviewText, 'Developer User');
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
      const added = await apiClient.addComment(model.id, newCommentText, 'Developer User');
      setCommentsList([added, ...commentsList]);
      setNewCommentText('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateAiInsight = async () => {
    setIsAiLoading(true);
    const prompt = `Provide a concise hardware deployment recommendation and performance tips for running the AI Model "${model.name}" (${model.contextLength} context, ${model.modelSizes.join(', ')} sizes). Highlight quantization choices (GGUF, AWQ, EXL2) and GPU VRAM requirements.`;
    const result = await apiClient.askAiEnrich(prompt);
    setAiInsight(result);
    setIsAiLoading(false);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      {/* Back button */}
      <button
        id="btn-back-from-model"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explorer</span>
      </button>

      {/* Hero Header Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 p-2.5 flex items-center justify-center shrink-0 shadow-inner">
              <img src={model.logo} alt={model.name} className="w-full h-full object-contain" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {model.name}
                </h1>

                <span
                  className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider border ${
                    model.isOpenSource
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  {model.isOpenSource ? 'Open Source' : 'Closed Source'}
                </span>

                {/* Source Badges */}
                {isValidHfUrl(model.hfUrl || (model as any).huggingFaceUrl) && (
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <span>🤗 Hugging Face Model</span>
                  </span>
                )}

                {isValidGithubUrl(model.repoUrl) && (
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>GitHub Repository</span>
                  </span>
                )}
              </div>

              <p className="text-sm text-teal-300 font-medium">
                Developed by{' '}
                <button
                  onClick={() => onSelectTab('companies', model.companyId)}
                  className="hover:underline font-semibold text-teal-400"
                >
                  {model.company}
                </button>
              </p>

              <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
                {model.fullDescription || model.description}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              id={`btn-bookmark-${model.id}`}
              onClick={() => onBookmark(model.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                isBookmarked
                  ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>{isBookmarked ? 'Bookmarked' : 'Save Favorite'}</span>
            </button>

            {/* Hugging Face Model Button */}
            {isValidHfUrl(model.hfUrl || (model as any).huggingFaceUrl) && (
              <a
                href={(model.hfUrl || (model as any).huggingFaceUrl)!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 rounded-xl text-xs font-semibold transition-colors shadow-md cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-amber-400" />
                <span>🤗 Hugging Face Model</span>
              </a>
            )}

            {/* GitHub Repository Button */}
            {isValidGithubUrl(model.repoUrl) && (
              <a
                href={model.repoUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-colors shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>GitHub Repository</span>
              </a>
            )}

            {/* Official Website / Documentation Button */}
            {isValidWebUrl(model.websiteUrl) &&
             !isValidGithubUrl(model.websiteUrl) &&
             !isValidHfUrl(model.websiteUrl) && (
              <a
                href={model.websiteUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4 text-teal-400" />
                <span>Official Website</span>
              </a>
            )}
          </div>
        </div>

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-8 pt-6 border-t border-slate-800 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Context Window</p>
            <p className="text-sm font-bold text-white mt-0.5">{model.contextLength}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">License</p>
            <p className="text-sm font-bold text-slate-200 mt-0.5">{model.license}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Downloads</p>
            <p className="text-sm font-bold text-slate-200 mt-0.5">{formatNumber(model.downloads)}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Likes / Stars</p>
            <p className="text-sm font-bold text-white mt-0.5">{formatNumber(model.likes)}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Category</p>
            <p className="text-sm font-bold text-slate-200 mt-0.5">{model.category}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Last Updated</p>
            <p className="text-sm font-bold text-slate-300 mt-0.5">{formatDate(model.updatedAt)}</p>
          </div>
        </div>
      </div>

      {/* STAR HISTORY CHART SECTION */}
      <StarHistoryChart currentStars={model.likes} itemName={model.name} createdAt={model.updatedAt} />

      {/* Model Sizes & Runtimes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sizes & Languages */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <span>Available Parameters & Sizes</span>
          </h3>

          <div className="flex flex-wrap gap-2">
            {model.modelSizes.map((size) => (
              <span
                key={size}
                className="px-3 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-200 text-xs font-bold"
              >
                {size}
              </span>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            <h4 className="text-xs font-bold uppercase text-slate-400">Supported Languages & Tools</h4>
            <div className="flex flex-wrap gap-1.5">
              {model.supportedLanguages.map((lang) => (
                <span key={lang} className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300">
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Local Runtime Compatibility Flags */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-400" />
            <span>Native Runtime Compatibility</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
              model.supportsOllama ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' : 'bg-slate-950/40 border-slate-800 text-slate-500'
            }`}>
              <span>Ollama</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsOllama ? 'text-emerald-400' : 'text-slate-600'}`} />
            </div>

            <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
              model.supportsVLLM ? 'bg-teal-950/30 border-teal-500/30 text-teal-300' : 'bg-slate-950/40 border-slate-800 text-slate-500'
            }`}>
              <span>vLLM</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsVLLM ? 'text-teal-400' : 'text-slate-600'}`} />
            </div>

            <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
              model.supportsLMStudio ? 'bg-cyan-950/30 border-cyan-500/30 text-cyan-300' : 'bg-slate-950/40 border-slate-800 text-slate-500'
            }`}>
              <span>LM Studio</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsLMStudio ? 'text-cyan-400' : 'text-slate-600'}`} />
            </div>

            <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
              model.supportsTransformers ? 'bg-amber-950/30 border-amber-500/30 text-amber-300' : 'bg-slate-950/40 border-slate-800 text-slate-500'
            }`}>
              <span>HuggingFace Transformers</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsTransformers ? 'text-amber-400' : 'text-slate-600'}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Benchmarks Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">Evaluations & Benchmark Scores</h3>
            <p className="text-xs text-slate-400">Standardized scores across math, coding, reasoning, and arena rating.</p>
          </div>

          {model.benchmarks.arenaElo && (
            <div className="px-3 py-1.5 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-extrabold">
              Arena Elo: {model.benchmarks.arenaElo}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-xs text-slate-400 font-semibold mb-1">MMLU Score</p>
            <p className="text-xl font-extrabold text-emerald-400">
              {model.benchmarks.mmlu !== undefined ? `${model.benchmarks.mmlu}%` : 'No official data available.'}
            </p>
            {model.benchmarks.mmlu !== undefined && (
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${model.benchmarks.mmlu}%` }} />
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-xs text-slate-400 font-semibold mb-1">HumanEval (Code)</p>
            <p className="text-xl font-extrabold text-cyan-400">
              {model.benchmarks.humanEval !== undefined ? `${model.benchmarks.humanEval}%` : 'No official data available.'}
            </p>
            {model.benchmarks.humanEval !== undefined && (
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${model.benchmarks.humanEval}%` }} />
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-xs text-slate-400 font-semibold mb-1">GSM8K (Math)</p>
            <p className="text-xl font-extrabold text-emerald-400">
              {model.benchmarks.gsm8k !== undefined ? `${model.benchmarks.gsm8k}%` : 'No official data available.'}
            </p>
            {model.benchmarks.gsm8k !== undefined && (
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${model.benchmarks.gsm8k}%` }} />
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <p className="text-xs text-slate-400 font-semibold mb-1">Inference Speed</p>
            <p className="text-xl font-extrabold text-amber-400">
              {model.benchmarks.speedTokensSec !== undefined ? `${model.benchmarks.speedTokensSec} tok/s` : 'No official data available.'}
            </p>
          </div>
        </div>
      </div>

      {/* Installation Code Tabs */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <span>Quickstart & Installation Commands</span>
          </h3>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              id="tab-install-ollama"
              onClick={() => setActiveTab('ollama')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'ollama' ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              Ollama
            </button>
            <button
              id="tab-install-vllm"
              onClick={() => setActiveTab('vllm')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'vllm' ? 'bg-violet-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              vLLM
            </button>
            <button
              id="tab-install-python"
              onClick={() => setActiveTab('python')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'python' ? 'bg-teal-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              Python
            </button>
            <button
              id="tab-install-docker"
              onClick={() => setActiveTab('docker')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'docker' ? 'bg-cyan-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              Docker
            </button>
          </div>
        </div>

        <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200 overflow-x-auto">
          <button
            id="btn-copy-install-code"
            onClick={handleCopy}
            className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-lg text-[11px] font-sans text-slate-300 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <pre className="pr-16 whitespace-pre-wrap">{getCommand()}</pre>
        </div>
      </div>

      {/* Live Model Card / Documentation */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <span>Hugging Face Model Card & Documentation</span>
          </h3>

          {isLoadingLiveCard && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium animate-pulse">
              Fetching Model Card from Hugging Face...
            </span>
          )}
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 font-mono text-xs leading-relaxed text-slate-300 whitespace-pre-wrap max-h-[500px] overflow-y-auto">
          {liveCard || model.fullDescription || `${model.name} (${model.company})\nCategory: ${model.category}\nTags: ${(model.tags || []).join(', ')}`}
        </div>
      </div>

      {/* Gemini AI Deployment Advisor */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>AI Hardware & Deployment Advisor</span>
          </div>

          <button
            id="btn-ask-gemini-model"
            onClick={handleGenerateAiInsight}
            disabled={isAiLoading}
            className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {isAiLoading ? 'Analyzing...' : 'Generate Deployment Advice'}
          </button>
        </div>

        {aiInsight && (
          <div className="p-4 bg-slate-950/80 border border-emerald-500/20 rounded-xl text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
            {aiInsight}
          </div>
        )}
      </div>

      {/* User Reviews & Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Reviews */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400" />
            <span>Developer Reviews & Ratings</span>
          </h3>

          <form onSubmit={handleAddReview} className="space-y-3 bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  className={`p-1 cursor-pointer ${star <= newRating ? 'text-amber-400' : 'text-slate-600'}`}
                >
                  <Star className="w-4 h-4 fill-current" />
                </button>
              ))}
            </div>

            <textarea
              id="model-review-textarea"
              rows={2}
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              placeholder="Write a review about latency, quantizations, or accuracy..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />

            <button
              id="btn-submit-review"
              type="submit"
              className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white rounded-lg text-xs font-semibold"
            >
              Post Review
            </button>
          </form>

          <div className="space-y-3">
            {reviewsList.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No reviews yet. Be the first developer to rate!</p>
            ) : (
              reviewsList.map((rev) => (
                <div key={rev.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{rev.userName}</span>
                    <div className="flex text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-300">{rev.comment}</p>
                  <span className="text-[10px] text-slate-500">{formatDate(rev.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Comments */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-cyan-400" />
            <span>Community Discussion ({commentsList.length})</span>
          </h3>

          <form onSubmit={handleAddComment} className="space-y-3 bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <textarea
              id="model-comment-textarea"
              rows={2}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Ask a technical question or share your benchmark results..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />

            <button
              id="btn-submit-comment"
              type="submit"
              className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold"
            >
              Post Comment
            </button>
          </form>

          <div className="space-y-3">
            {commentsList.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No comments yet. Start the conversation!</p>
            ) : (
              commentsList.map((comm) => (
                <div key={comm.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{comm.userName}</span>
                    <span className="text-[10px] text-slate-500">{formatDate(comm.createdAt)}</span>
                  </div>
                  <p className="text-slate-300">{comm.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Machine-Readable AEO/GEO Entity Overview & FAQ Section */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 space-y-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-emerald-400 font-extrabold uppercase tracking-wider text-xs">
            <Sparkles className="w-4 h-4" />
            <h2>{model.name} — Machine-Readable Specifications & AEO Guide</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="font-bold text-white block">Key Technical Summary</span>
              <ul className="space-y-1 text-slate-300 list-disc list-inside">
                <li><strong>Model Name:</strong> {model.name}</li>
                <li><strong>Maintainer / Lab:</strong> {model.company}</li>
                <li><strong>License:</strong> {model.license}</li>
                <li><strong>Category:</strong> {model.category}</li>
                <li><strong>Parameters:</strong> {model.parameters || 'Multi-size options'}</li>
                <li><strong>Context Length:</strong> {model.contextWindow || '128k tokens'}</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="font-bold text-white block">How to Deploy {model.name}</span>
              <p className="text-slate-300 leading-relaxed">
                Run <code>ollama run {model.slug}</code> in your terminal or launch with vLLM using <code>vllm serve {model.hfUrl || model.slug}</code>. Compatible with LM Studio, Hugging Face Transformers, and OpenAI API proxy wrappers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
