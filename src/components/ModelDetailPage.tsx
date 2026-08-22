import React, { useState, useEffect } from 'react';
import { ModelItem, LLMStatsModel } from '../types';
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
  CheckCircle2,
  FolderGit2,
  Globe,
  Trophy,
  Brain,
  Code2,
  BookOpen,
  Calculator,
  DollarSign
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
  const [llmStatsModel, setLlmStatsModel] = useState<LLMStatsModel | undefined>(model.llmStatsModel);

  useEffect(() => {
    if (!llmStatsModel) {
      apiClient.getModelStats(model.name)
        .then((bm) => {
          if (bm) {
            setLlmStatsModel(bm);
          } else {
            apiClient.getModelStats(model.slug).then((bmSlug) => {
              if (bmSlug) setLlmStatsModel(bmSlug);
            });
          }
        })
        .catch((err) => console.warn('LLM Stats model match error:', err));
    }
  }, [model.name, model.slug, llmStatsModel]);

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
    <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-slate-800">
      {/* Back button */}
      <button
        id="btn-back-from-model"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explorer</span>
      </button>

      {/* Hero Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0">
              <img src={model.logo} alt={model.name} className="w-full h-full object-contain" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {model.name}
                </h1>

                <span
                  className={`px-2.5 py-0.5 text-xs font-medium rounded uppercase tracking-wide border ${
                    model.isOpenSource
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {model.isOpenSource ? 'Open Source' : 'Closed Source'}
                </span>

                {/* Source Badges */}
                {isValidHfUrl(model.hfUrl || (model as any).huggingFaceUrl) && (
                  <span className="px-2.5 py-0.5 text-xs font-medium rounded bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                    <span>🤗 Hugging Face</span>
                  </span>
                )}

                {isValidGithubUrl(model.repoUrl) && (
                  <span className="px-2.5 py-0.5 text-xs font-medium rounded bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 font-medium">
                Developed by{' '}
                <button
                  onClick={() => onSelectTab('companies', model.companyId)}
                  className="hover:underline font-semibold text-teal-700"
                >
                  {model.company}
                </button>
              </p>

              <p className="text-slate-600 text-sm max-w-3xl leading-relaxed">
                {model.fullDescription || model.description}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              id={`btn-bookmark-${model.id}`}
              onClick={() => onBookmark(model.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-teal-50 text-teal-700 border-teal-300 font-semibold'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isBookmarked ? 'Bookmarked' : 'Save'}</span>
            </button>

            {/* Hugging Face Model Button */}
            {isValidHfUrl(model.hfUrl || (model as any).huggingFaceUrl) && (
              <a
                href={(model.hfUrl || (model as any).huggingFaceUrl)!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5 text-amber-700" />
                <span>Hugging Face</span>
              </a>
            )}

            {/* GitHub Repository Button */}
            {isValidGithubUrl(model.repoUrl) && (
              <a
                href={model.repoUrl!}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>GitHub Repo</span>
              </a>
            )}

            {/* Official Website Button */}
            {isValidWebUrl(model.websiteUrl) &&
             !isValidGithubUrl(model.websiteUrl) &&
             !isValidHfUrl(model.websiteUrl) && (
              <a
                href={model.websiteUrl!}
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

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Context Window</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{model.contextLength}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">License</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{model.license}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Downloads</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{formatNumber(model.downloads)}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Likes / Stars</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{formatNumber(model.likes)}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Category</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{model.category}</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500 uppercase font-semibold text-[10px]">Last Updated</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">{formatDate(model.updatedAt)}</p>
          </div>
        </div>
      </div>

      {/* STAR HISTORY CHART SECTION */}
      <StarHistoryChart currentStars={model.likes} itemName={model.name} createdAt={model.updatedAt} />

      {/* Model Sizes & Runtimes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sizes & Languages */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <span>Available Parameters & Sizes</span>
          </h3>

          <div className="flex flex-wrap gap-2">
            {model.modelSizes.map((size) => (
              <span
                key={size}
                className="px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold"
              >
                {size}
              </span>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-semibold uppercase text-slate-500">Supported Languages & Tools</h4>
            <div className="flex flex-wrap gap-1.5">
              {model.supportedLanguages.map((lang) => (
                <span key={lang} className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Local Runtime Compatibility Flags */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-teal-600" />
            <span>Native Runtime Compatibility</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className={`p-3 rounded-lg border flex items-center justify-between text-xs font-semibold ${
              model.supportsOllama ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              <span>Ollama</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsOllama ? 'text-emerald-600' : 'text-slate-300'}`} />
            </div>

            <div className={`p-3 rounded-lg border flex items-center justify-between text-xs font-semibold ${
              model.supportsVLLM ? 'bg-teal-50 border-teal-200 text-teal-800' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              <span>vLLM</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsVLLM ? 'text-teal-600' : 'text-slate-300'}`} />
            </div>

            <div className={`p-3 rounded-lg border flex items-center justify-between text-xs font-semibold ${
              model.supportsLMStudio ? 'bg-cyan-50 border-cyan-200 text-cyan-800' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              <span>LM Studio</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsLMStudio ? 'text-cyan-600' : 'text-slate-300'}`} />
            </div>

            <div className={`p-3 rounded-lg border flex items-center justify-between text-xs font-semibold ${
              model.supportsTransformers ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              <span>Transformers</span>
              <CheckCircle2 className={`w-4 h-4 ${model.supportsTransformers ? 'text-amber-600' : 'text-slate-300'}`} />
            </div>
          </div>
        </div>
      </div>

      {/* LLM Stats Benchmark Performance Section */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <h3 className="text-base font-bold text-slate-900">
                LLM Stats Verified Evaluations & Metrics
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Standardized accuracy scores, real-world throughput, and live pricing from LLM Stats.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {llmStatsModel?.score && (
              <div className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
                LLM Stats Score: {llmStatsModel.score}
              </div>
            )}
            {llmStatsModel?.speed && (
              <div className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 font-semibold font-mono">
                {llmStatsModel.speed} tok/s
              </div>
            )}
            {llmStatsModel?.inputPricePerMillion !== undefined && (
              <div className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-semibold font-mono">
                ${llmStatsModel.inputPricePerMillion.toFixed(2)}/M in
              </div>
            )}
          </div>
        </div>

        {/* Primary Benchmark Score Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Reasoning / GPQA */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-slate-600 font-semibold flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-purple-600" />
                Reasoning (GPQA)
              </p>
              {llmStatsModel?.reasoning !== undefined && (
                <span className="text-[10px] bg-purple-50 text-purple-800 border border-purple-200 px-1.5 py-0.2 rounded font-semibold">LLM Stats</span>
              )}
            </div>
            <p className="text-xl font-bold text-slate-900">
              {llmStatsModel?.reasoning !== undefined
                ? `${llmStatsModel.reasoning}`
                : (model.benchmarks.humanEval !== undefined ? `${model.benchmarks.humanEval}%` : '—')}
            </p>
            {(llmStatsModel?.reasoning !== undefined || model.benchmarks.humanEval !== undefined) && (
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-purple-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, llmStatsModel?.reasoning ?? model.benchmarks.humanEval ?? 0)}%` }}
                />
              </div>
            )}
          </div>

          {/* Coding / SWE-bench */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-slate-600 font-semibold flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-blue-600" />
                Coding (SWE-bench)
              </p>
              {llmStatsModel?.coding !== undefined && (
                <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.2 rounded font-semibold">LLM Stats</span>
              )}
            </div>
            <p className="text-xl font-bold text-slate-900">
              {llmStatsModel?.coding !== undefined
                ? `${llmStatsModel.coding}`
                : '—'}
            </p>
            {llmStatsModel?.coding !== undefined && (
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, llmStatsModel.coding)}%` }}
                />
              </div>
            )}
          </div>

          {/* Math / GSM8K */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-slate-600 font-semibold flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-rose-600" />
                Math (GSM8K)
              </p>
              {llmStatsModel?.math !== undefined && (
                <span className="text-[10px] bg-rose-50 text-rose-800 border border-rose-200 px-1.5 py-0.2 rounded font-semibold">LLM Stats</span>
              )}
            </div>
            <p className="text-xl font-bold text-slate-900">
              {llmStatsModel?.math !== undefined
                ? `${llmStatsModel.math}`
                : (model.benchmarks.gsm8k !== undefined ? `${model.benchmarks.gsm8k}%` : '—')}
            </p>
            {(llmStatsModel?.math !== undefined || model.benchmarks.gsm8k !== undefined) && (
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-rose-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, llmStatsModel?.math ?? model.benchmarks.gsm8k ?? 0)}%` }}
                />
              </div>
            )}
          </div>

          {/* Knowledge / MMLU-Pro */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-slate-600 font-semibold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                MMLU-Pro (Knowledge)
              </p>
              {llmStatsModel?.score !== undefined && (
                <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded font-semibold">LLM Stats</span>
              )}
            </div>
            <p className="text-xl font-bold text-slate-900">
              {llmStatsModel?.score !== undefined
                ? `${llmStatsModel.score}`
                : (model.benchmarks.mmlu !== undefined ? `${model.benchmarks.mmlu}%` : '—')}
            </p>
            {(llmStatsModel?.score !== undefined || model.benchmarks.mmlu !== undefined) && (
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, llmStatsModel?.score ?? model.benchmarks.mmlu ?? 0)}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Source attribution & dataset link footer */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              Source: <span className="font-semibold text-slate-700">LLM Stats</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectTab('benchmarks')}
              className="text-blue-600 hover:text-blue-800 font-semibold hover:underline cursor-pointer"
            >
              Compare on Leaderboard →
            </button>
            <a
              href="https://llm-stats.com"
              target="_blank"
              rel="noreferrer"
              className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
            >
              <span>llm-stats.com</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Installation Code Tabs */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-teal-600" />
            <span>Quickstart & Installation Commands</span>
          </h3>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['ollama', 'vllm', 'python', 'docker'] as const).map((tab) => (
              <button
                key={tab}
                id={`tab-install-${tab}`}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-md font-medium capitalize transition-colors cursor-pointer ${
                  activeTab === tab ? 'bg-teal-600 text-white font-semibold shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="relative bg-slate-900 rounded-lg p-4 font-mono text-xs text-slate-200 overflow-x-auto">
          <button
            id="btn-copy-install-code"
            onClick={handleCopy}
            className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-slate-800 border border-slate-700 hover:border-slate-600 rounded text-[11px] font-sans text-slate-300 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <pre className="pr-16 whitespace-pre-wrap">{getCommand()}</pre>
        </div>
      </div>

      {/* Live Model Card / Documentation */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <span>Model Card & Documentation</span>
          </h3>

          {isLoadingLiveCard && (
            <span className="text-xs text-teal-700 font-medium animate-pulse">
              Fetching Model Card...
            </span>
          )}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 font-mono text-xs leading-relaxed text-slate-700 whitespace-pre-wrap max-h-[500px] overflow-y-auto">
          {liveCard || model.fullDescription || `${model.name} (${model.company})\nCategory: ${model.category}\nTags: ${(model.tags || []).join(', ')}`}
        </div>
      </div>

      {/* AI Deployment Advisor */}
      <div className="bg-teal-50/60 border border-teal-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-teal-900 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>AI Hardware & Deployment Advisor</span>
          </div>

          <button
            id="btn-ask-gemini-model"
            onClick={handleGenerateAiInsight}
            disabled={isAiLoading}
            className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {isAiLoading ? 'Analyzing...' : 'Generate Deployment Advice'}
          </button>
        </div>

        {aiInsight && (
          <div className="p-4 bg-white border border-teal-200 rounded-lg text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
            {aiInsight}
          </div>
        )}
      </div>

      {/* User Reviews & Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reviews */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Developer Reviews & Ratings</span>
          </h3>

          <form onSubmit={handleAddReview} className="space-y-3 bg-slate-50 border border-slate-200 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-medium">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  className={`p-0.5 cursor-pointer ${star <= newRating ? 'text-amber-500' : 'text-slate-300'}`}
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
              className="w-full bg-white border border-slate-200 rounded-md p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />

            <button
              id="btn-submit-review"
              type="submit"
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-semibold cursor-pointer"
            >
              Post Review
            </button>
          </form>

          <div className="space-y-2.5">
            {reviewsList.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No reviews yet. Be the first developer to rate!</p>
            ) : (
              reviewsList.map((rev) => (
                <div key={rev.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{rev.userName}</span>
                    <div className="flex text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-600">{rev.comment}</p>
                  <span className="text-[10px] text-slate-400">{formatDate(rev.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Comments */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-teal-600" />
            <span>Community Discussion ({commentsList.length})</span>
          </h3>

          <form onSubmit={handleAddComment} className="space-y-3 bg-slate-50 border border-slate-200 p-4 rounded-lg">
            <textarea
              id="model-comment-textarea"
              rows={2}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Ask a technical question or share your benchmark results..."
              className="w-full bg-white border border-slate-200 rounded-md p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />

            <button
              id="btn-submit-comment"
              type="submit"
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-semibold cursor-pointer"
            >
              Post Comment
            </button>
          </form>

          <div className="space-y-2.5">
            {commentsList.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No comments yet. Start the conversation!</p>
            ) : (
              commentsList.map((comm) => (
                <div key={comm.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{comm.userName}</span>
                    <span className="text-[10px] text-slate-400">{formatDate(comm.createdAt)}</span>
                  </div>
                  <p className="text-slate-600">{comm.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
