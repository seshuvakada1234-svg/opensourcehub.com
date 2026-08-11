import React, { useState, useEffect } from 'react';
import {
  Zap,
  Coins,
  Gauge,
  Layers,
  Unlock,
  Code2,
  PenTool,
  Search,
  Image as ImageIcon,
  Video,
  Mic,
  Volume2,
  Lock,
  ArrowUpDown,
  ExternalLink,
  SlidersHorizontal,
  Copy,
  Check,
  Sparkles,
  Terminal,
  Server,
  RefreshCw,
  Cpu,
  BarChart3,
  Globe,
  Filter,
  CheckCircle2,
  ArrowRight,
  Database,
  FileText
} from 'lucide-react';
import { LeaderboardModel, ModalityType } from '../types/leaderboard';
import { leaderboardService } from '../services/leaderboardService';

interface AILeaderboardPageProps {
  onSelectModel?: (modelId: string) => void;
  onSelectTab?: (tab: string, param?: string) => void;
}

export const AILeaderboardPage: React.FC<AILeaderboardPageProps> = ({
  onSelectModel,
  onSelectTab
}) => {
  const [activeSubTab, setActiveSubTab] = useState<string>('all');
  const [activeModality, setActiveModality] = useState<ModalityType>('llm');
  const [openSourceFilter, setOpenSourceFilter] = useState<'all' | 'open' | 'proprietary'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>('all');
  
  const [models, setModels] = useState<LeaderboardModel[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFromApi, setIsFromApi] = useState<boolean>(false);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Sorting
  const [sortField, setSortField] = useState<string>('rank');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Compare selection
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  // Dynamic Highlights derived strictly from Real Live Models
  const quickHighlights = React.useMemo(() => {
    if (!models || models.length === 0) return [];

    const topReasoning = [...models].sort((a, b) => (b.scores?.reasoning || 0) - (a.scores?.reasoning || 0))[0];
    const top10 = models.slice(0, 10);
    const cheapestTop10 = [...top10].filter(m => m.pricePer1MTokens > 0).sort((a, b) => (a.pricePer1MTokens || 0) - (b.pricePer1MTokens || 0))[0] || top10[0];
    const fastest = [...models].filter(m => (m.throughputCS || 0) > 0).sort((a, b) => (b.throughputCS || 0) - (a.throughputCS || 0))[0] || models[0];
    const longestContext = [...models].sort((a, b) => {
      const parseCtx = (s: string) => s.includes('M') ? parseFloat(s) * 1e6 : (s.includes('k') ? parseFloat(s) * 1e3 : parseFloat(s) || 0);
      return parseCtx(b.contextLength || '') - parseCtx(a.contextLength || '');
    })[0];
    const openWeights = models.filter(m => m.isOpenSource);
    const bestOpen = [...openWeights].sort((a, b) => (b.scores?.llmStatsScore || 0) - (a.scores?.llmStatsScore || 0))[0] || models[0];

    return [
      {
        id: 'reasoning-lead',
        badgeText: 'leads on reasoning',
        modelName: topReasoning?.name || '—',
        statValue: `${(topReasoning?.scores?.reasoning || 0).toFixed(1)}%`,
        metricLabel: 'reasoning score',
        iconName: 'Zap'
      },
      {
        id: 'cheapest-top10',
        badgeText: 'cheapest in top 10',
        modelName: cheapestTop10?.name || '—',
        statValue: cheapestTop10?.pricePer1MTokens ? `$${cheapestTop10.pricePer1MTokens.toFixed(2)}` : 'Free',
        metricLabel: '/M tok',
        iconName: 'Coins'
      },
      {
        id: 'fastest-output',
        badgeText: 'fastest output',
        modelName: fastest?.name || '—',
        statValue: fastest?.throughputCS ? `${fastest.throughputCS}` : '—',
        metricLabel: fastest?.throughputCS ? 'tok/s' : 'speed',
        iconName: 'Gauge'
      },
      {
        id: 'longest-context',
        badgeText: 'longest context',
        modelName: longestContext?.name || '—',
        statValue: longestContext?.contextLength || '128k',
        metricLabel: 'tokens',
        iconName: 'Layers'
      },
      {
        id: 'best-open-weights',
        badgeText: 'best open-weights',
        modelName: bestOpen?.name || '—',
        statValue: `${(bestOpen?.scores?.llmStatsScore || 0).toFixed(1)}%`,
        metricLabel: 'LLM Stats Score',
        iconName: 'Unlock'
      }
    ];
  }, [models]);

  // Dynamic Category Cards derived strictly from Real Live Models
  const categoryCards = React.useMemo(() => {
    if (!models || models.length === 0) return [];

    const codingModels = models.filter(m => (m.scores?.coding || 0) > 0);
    const topCoding = [...codingModels].sort((a, b) => (b.scores?.coding || 0) - (a.scores?.coding || 0))[0];

    const writingModels = models.filter(m => (m.scores?.writing || 0) > 0);
    const topWriting = [...writingModels].sort((a, b) => (b.scores?.writing || 0) - (a.scores?.writing || 0))[0];

    const researchModels = models.filter(m => (m.scores?.research || 0) > 0);
    const topResearch = [...researchModels].sort((a, b) => (b.scores?.research || 0) - (a.scores?.research || 0))[0];

    const imageModels = models.filter(m => m.inModalities?.includes('image') || m.modality === 'image');
    const topImage = [...imageModels].sort((a, b) => (b.scores?.llmStatsScore || 0) - (a.scores?.llmStatsScore || 0))[0];

    return [
      {
        id: 'cat-coding',
        title: 'Best AI for Coding',
        description: 'Code generation, debugging & refactoring benchmarks',
        categoryKey: 'coding',
        iconName: 'Code2',
        modelCount: codingModels.length,
        topModel: topCoding ? `${topCoding.name} (${topCoding.scores?.coding.toFixed(1)})` : '—'
      },
      {
        id: 'cat-writing',
        title: 'Best AI for Writing',
        description: 'Content creation, tone adjustment & creative writing',
        categoryKey: 'writing',
        iconName: 'PenTool',
        modelCount: writingModels.length,
        topModel: topWriting ? `${topWriting.name} (${topWriting.scores?.writing.toFixed(1)})` : '—'
      },
      {
        id: 'cat-research',
        title: 'Best AI for Research',
        description: 'Multi-step analysis, scientific reasoning & synthesis',
        categoryKey: 'research',
        iconName: 'Search',
        modelCount: researchModels.length,
        topModel: topResearch ? `${topResearch.name} (${topResearch.scores?.research.toFixed(1)})` : '—'
      },
      {
        id: 'cat-image',
        title: 'Best AI for Image Generation',
        description: 'Photorealistic text-to-image & prompt alignment',
        categoryKey: 'image',
        iconName: 'Image',
        modelCount: imageModels.length,
        topModel: topImage ? `${topImage.name}` : '—'
      }
    ];
  }, [models]);

  useEffect(() => {
    fetchModels();
  }, [activeModality, openSourceFilter, searchQuery, selectedCategoryKey]);

  const fetchModels = async () => {
    setIsLoading(true);
    try {
      const res = await leaderboardService.getModels({
        modality: activeModality,
        category: selectedCategoryKey,
        search: searchQuery,
        openSourceFilter: openSourceFilter,
        limit: 100
      });
      setModels(res.models);
      setTotalCount(res.total);
      setIsFromApi(res.fromApi);
    } catch (err) {
      console.error('[AILeaderboardPage] Error loading leaderboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortedModels = [...models].sort((a, b) => {
    let valA: any = a[sortField as keyof LeaderboardModel];
    let valB: any = b[sortField as keyof LeaderboardModel];

    if (sortField === 'score') {
      if (selectedCategoryKey === 'coding') {
        valA = a.scores?.coding ?? 0;
        valB = b.scores?.coding ?? 0;
      } else if (selectedCategoryKey === 'writing') {
        valA = a.scores?.writing ?? 0;
        valB = b.scores?.writing ?? 0;
      } else if (selectedCategoryKey === 'research') {
        valA = a.scores?.research ?? 0;
        valB = b.scores?.research ?? 0;
      } else if (selectedCategoryKey === 'math') {
        valA = a.scores?.math ?? 0;
        valB = b.scores?.math ?? 0;
      } else if (selectedCategoryKey === 'reasoning') {
        valA = a.scores?.reasoning ?? 0;
        valB = b.scores?.reasoning ?? 0;
      } else if (selectedCategoryKey === 'agent') {
        valA = a.scores?.agent ?? 0;
        valB = b.scores?.agent ?? 0;
      } else {
        valA = a.scores?.llmStatsScore ?? 0;
        valB = b.scores?.llmStatsScore ?? 0;
      }
    } else if (sortField === 'reasoning') {
      valA = a.scores?.reasoning ?? 0;
      valB = b.scores?.reasoning ?? 0;
    } else if (sortField === 'coding') {
      valA = a.scores?.coding ?? 0;
      valB = b.scores?.coding ?? 0;
    } else if (sortField === 'price') {
      valA = a.pricePer1MTokens ?? a.imageSpecs?.pricePerImage ?? 0;
      valB = b.pricePer1MTokens ?? b.imageSpecs?.pricePerImage ?? 0;
    } else if (sortField === 'throughput') {
      valA = a.throughputCS ?? 0;
      valB = b.throughputCS ?? 0;
    } else if (sortField === 'latency') {
      valA = a.latencySec ?? a.imageSpecs?.latencySec ?? 0;
      valB = b.latencySec ?? b.imageSpecs?.latencySec ?? 0;
    } else if (sortField === 'textToImageElo') {
      valA = a.imageSpecs?.textToImageElo ?? 0;
      valB = b.imageSpecs?.textToImageElo ?? 0;
    }

    if (valA === valB) return 0;
    if (sortOrder === 'asc') return valA > valB ? 1 : -1;
    return valA < valB ? 1 : -1;
  });

  const toggleCompareModel = (id: string) => {
    setSelectedForCompare(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id].slice(0, 4)
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Top Banner Announcement */}
      <div className="bg-slate-900 border-b border-slate-800 text-xs py-2 px-4 text-center flex items-center justify-center gap-3">
        {isFromApi ? (
          <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            LLM STATS LIVE
          </span>
        ) : (
          <span className="bg-amber-500/10 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-wider flex items-center gap-1.5" title="Serving cached static baseline dataset">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            CACHED BASELINE DATA
          </span>
        )}
        <span className="text-slate-300 hidden sm:inline">
          {isFromApi
            ? "Continuous real-time benchmarks, latency, pricing & throughput metrics for 300+ AI models."
            : "Displaying cached benchmark snapshot. Configure LLM_STATS_API_KEY for live data."}
        </span>
        <span className="text-slate-300 font-mono text-[11px] font-semibold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
          {isFromApi ? "Source Verified" : "Fallback Mode"}
        </span>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Navigation Sub-Tabs Bar */}
        <div className="flex items-center gap-1 overflow-x-auto pb-3 border-b border-slate-800 scrollbar-none text-xs sm:text-sm font-medium text-slate-400">
          <button
            onClick={() => { setActiveSubTab('all'); setSelectedCategoryKey('all'); }}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              activeSubTab === 'all' && selectedCategoryKey === 'all'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                : 'hover:text-white hover:bg-slate-900'
            }`}
          >
            AI Leaderboards
          </button>
          <button
            onClick={() => { setActiveSubTab('llm'); setActiveModality('llm'); }}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              activeSubTab === 'llm'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                : 'hover:text-white hover:bg-slate-900'
            }`}
          >
            LLM Leaderboard
          </button>
          <button
            onClick={() => { setActiveSubTab('open'); setOpenSourceFilter('open'); setActiveModality('llm'); }}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              activeSubTab === 'open' || openSourceFilter === 'open'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                : 'hover:text-white hover:bg-slate-900'
            }`}
          >
            Open LLM Leaderboard
          </button>
          <span className="text-slate-800 px-1">|</span>
          <button
            onClick={() => { setSelectedCategoryKey('coding'); setActiveModality('llm'); }}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategoryKey === 'coding' ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold' : 'hover:text-white hover:bg-slate-900'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Coding</span>
          </button>
          <button
            onClick={() => { setSelectedCategoryKey('writing'); setActiveModality('llm'); }}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategoryKey === 'writing' ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold' : 'hover:text-white hover:bg-slate-900'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Writing</span>
          </button>
          <button
            onClick={() => { setSelectedCategoryKey('research'); setActiveModality('llm'); }}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategoryKey === 'research' ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold' : 'hover:text-white hover:bg-slate-900'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Research</span>
          </button>
          <button
            onClick={() => { setSelectedCategoryKey('math'); setActiveModality('llm'); }}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCategoryKey === 'math' ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold' : 'hover:text-white hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Math</span>
          </button>
        </div>

        {/* Content View Routing */}
        <div className="py-6 space-y-8">
            {/* Title Header */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
                <span>
                  {selectedCategoryKey === 'coding'
                    ? 'Best AI for Coding in 2026'
                    : selectedCategoryKey === 'writing'
                    ? 'Best AI for Writing in 2026'
                    : selectedCategoryKey === 'research'
                    ? 'Best AI for Research in 2026'
                    : selectedCategoryKey === 'image'
                    ? 'Best AI for Image Generation in 2026'
                    : 'AI Leaderboard'}
                </span>
                <span className="text-xs font-semibold text-emerald-400 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  Compare 300+ Top AI Models
                </span>
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm max-w-3xl leading-relaxed">
                {selectedCategoryKey === 'coding'
                  ? 'Compare the best AI for coding, ranked by live arena results and benchmark performance across code generation, debugging, and software engineering.'
                  : selectedCategoryKey === 'writing'
                  ? 'Compare the best AI for content creation, tone adjustment, and creative writing.'
                  : selectedCategoryKey === 'research'
                  ? 'Compare the best AI for multi-step analysis, scientific reasoning, and synthesis.'
                  : selectedCategoryKey === 'image'
                  ? 'Compare top photorealistic text-to-image and prompt alignment models.'
                  : 'Independent rankings of GPT, Claude, Gemini, Llama, DeepSeek and 300+ AI models — composite LLM Stats Score, updated continuously from public benchmarks and live API metrics.'}
              </p>
            </div>

            {/* Quick Highlight Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {quickHighlights.map(hl => (
                <div key={hl.id} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 transition-all space-y-1 group">
                  <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                    {hl.iconName === 'Zap' && <Zap className="w-3.5 h-3.5 text-amber-400" />}
                    {hl.iconName === 'Coins' && <Coins className="w-3.5 h-3.5 text-emerald-400" />}
                    {hl.iconName === 'Gauge' && <Gauge className="w-3.5 h-3.5 text-teal-400" />}
                    {hl.iconName === 'Layers' && <Layers className="w-3.5 h-3.5 text-cyan-400" />}
                    {hl.iconName === 'Unlock' && <Unlock className="w-3.5 h-3.5 text-indigo-400" />}
                    <span>{hl.badgeText}</span>
                  </div>
                  <div className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors truncate">{hl.modelName}</div>
                  <div className="text-xs text-slate-400">
                    <span className="text-emerald-400 font-extrabold mr-1">{hl.statValue}</span>
                    <span>{hl.metricLabel}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Category Focus Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categoryCards.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => {
                    if (cat.categoryKey === 'image') {
                      setActiveModality('image');
                    } else {
                      setActiveModality('llm');
                      setSelectedCategoryKey(cat.categoryKey);
                    }
                  }}
                  className={`p-4 rounded-xl border text-left transition-all group cursor-pointer ${
                    selectedCategoryKey === cat.categoryKey || (cat.categoryKey === 'image' && activeModality === 'image')
                      ? 'bg-zinc-900 border-white shadow-lg'
                      : 'bg-zinc-950/80 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 rounded-lg bg-zinc-800 text-white group-hover:bg-zinc-700 transition-colors">
                      {cat.iconName === 'Code2' && <Code2 className="w-4 h-4 text-white" />}
                      {cat.iconName === 'PenTool' && <PenTool className="w-4 h-4 text-white" />}
                      {cat.iconName === 'Search' && <Search className="w-4 h-4 text-white" />}
                      {cat.iconName === 'Image' && <ImageIcon className="w-4 h-4 text-white" />}
                    </div>
                    <span className="text-[11px] text-zinc-500 font-mono">{cat.modelCount} models</span>
                  </div>
                  <h3 className="font-semibold text-sm text-white group-hover:text-zinc-200 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{cat.description}</p>
                </button>
              ))}
            </div>

            {/* Modalities Selection Tabs & Filters Bar */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                {/* Modality Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none text-xs font-semibold">
                  <button
                    onClick={() => { setActiveModality('llm'); setSelectedCategoryKey('all'); }}
                    className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                      activeModality === 'llm'
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>LLM</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${activeModality === 'llm' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-400'}`}>337</span>
                  </button>

                  <button
                    onClick={() => { setActiveModality('image'); setSelectedCategoryKey('all'); }}
                    className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                      activeModality === 'image'
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Image Generation</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${activeModality === 'image' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-400'}`}>24</span>
                  </button>

                  <button
                    onClick={() => { setActiveModality('video'); setSelectedCategoryKey('all'); }}
                    className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                      activeModality === 'video'
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Video Generation</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${activeModality === 'video' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-400'}`}>28</span>
                  </button>

                  <button
                    onClick={() => { setActiveModality('tts'); setSelectedCategoryKey('all'); }}
                    className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                      activeModality === 'tts'
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Text-to-Speech</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${activeModality === 'tts' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-400'}`}>21</span>
                  </button>

                  <button
                    onClick={() => { setActiveModality('stt'); setSelectedCategoryKey('all'); }}
                    className={`px-3.5 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                      activeModality === 'stt'
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Speech-to-Text</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${activeModality === 'stt' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-400'}`}>13</span>
                  </button>
                </div>

                {/* Filter & Search Toolbar */}
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  {/* Search input */}
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Search models, providers..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                    />
                  </div>

                  {/* Open source selector */}
                  <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs font-medium">
                    <button
                      onClick={() => setOpenSourceFilter('all')}
                      className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        openSourceFilter === 'all' ? 'bg-white text-black font-bold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setOpenSourceFilter('open')}
                      className={`px-2.5 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
                        openSourceFilter === 'open' ? 'bg-white text-black font-bold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Unlock className="w-3 h-3" />
                      <span>Open</span>
                    </button>
                    <button
                      onClick={() => setOpenSourceFilter('proprietary')}
                      className={`px-2.5 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
                        openSourceFilter === 'proprietary' ? 'bg-white text-black font-bold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>Closed</span>
                    </button>
                  </div>

                  {/* Compare trigger button if items selected */}
                  {selectedForCompare.length > 0 && (
                    <button
                      onClick={() => onSelectTab && onSelectTab('compare')}
                      className="bg-white hover:bg-zinc-200 text-black text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                      <span>Compare ({selectedForCompare.length})</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Category Subtitle Description */}
              <div className="text-xs text-zinc-400 flex items-center justify-between flex-wrap gap-2">
                <div>
                  {activeModality === 'llm' && 'Text-in, text-out AI models. Sort by reasoning, coding, throughput, latency, or blended price.'}
                  {activeModality === 'image' && 'Text-to-image and image-editing AI models, ranked by arena rating, latency, and per-image price.'}
                  {activeModality === 'video' && 'Generative video AI models ranked by motion coherence, resolution, fps, and price per second.'}
                  {activeModality === 'tts' && 'Natural voice speech synthesis models ranked by MOS score, sample rate, latency, and pricing.'}
                  {activeModality === 'stt' && 'Speech recognition and transcription models ranked by Word Error Rate (WER %) and latency.'}
                </div>
                <div className="text-zinc-500 text-[11px] font-mono">
                  Showing {sortedModels.length} results
                </div>
              </div>
            </div>

            {/* Table Container */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden shadow-xl">
              {isLoading ? (
                <div className="p-16 text-center text-zinc-500 space-y-3">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-white" />
                  <p className="text-xs">Loading live model statistics...</p>
                </div>
              ) : sortedModels.length === 0 ? (
                <div className="p-12 text-center text-zinc-500 space-y-2">
                  <p className="text-sm">No models found matching current filters.</p>
                  <button
                    onClick={() => { setSearchQuery(''); setOpenSourceFilter('all'); setSelectedCategoryKey('all'); }}
                    className="text-xs text-white underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : activeModality === 'llm' ? (
                /* ================= LLM TABLE ================= */
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-3 text-center w-10">RANK</th>
                        <th className="py-3 px-4 min-w-[200px]">MODEL</th>
                        <th className="py-3 px-2 text-center">IN</th>
                        <th className="py-3 px-2 text-center">OUT</th>
                        <th className="py-3 px-2 text-center">OPEN</th>
                        <th className="py-3 px-3 text-right">PARAMS</th>
                        <th className="py-3 px-3 text-right">CONTEXT</th>
                        <th
                          onClick={() => handleSort('price')}
                          className="py-3 px-3 text-right cursor-pointer hover:text-white transition-colors"
                        >
                          <div className="flex items-center justify-end gap-1">
                            <span>PRICE</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort('throughput')}
                          className="py-3 px-3 text-right cursor-pointer hover:text-white transition-colors"
                        >
                          <div className="flex items-center justify-end gap-1">
                            <span>THROUGHPUT</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort('latency')}
                          className="py-3 px-3 text-right cursor-pointer hover:text-white transition-colors"
                        >
                          <div className="flex items-center justify-end gap-1">
                            <span>LATENCY</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort('score')}
                          className="py-3 px-3 text-right cursor-pointer hover:text-white transition-colors text-white font-extrabold"
                        >
                          <div className="flex items-center justify-end gap-1">
                            <span>
                              {selectedCategoryKey === 'coding'
                                ? 'CODE RATING'
                                : selectedCategoryKey === 'writing'
                                ? 'WRITING SCORE'
                                : selectedCategoryKey === 'research'
                                ? 'RESEARCH SCORE'
                                : selectedCategoryKey === 'math'
                                ? 'MATH SCORE'
                                : 'LLM STATS SCORE'}
                            </span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort('reasoning')}
                          className="py-3 px-3 text-right cursor-pointer hover:text-white transition-colors text-zinc-300"
                        >
                          <div className="flex items-center justify-end gap-1">
                            <span>REASONING</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th
                          onClick={() => handleSort('coding')}
                          className="py-3 px-3 text-right cursor-pointer hover:text-white transition-colors"
                        >
                          <div className="flex items-center justify-end gap-1">
                            <span>CODING</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 font-sans">
                      {sortedModels.map((m, idx) => (
                        <tr
                          key={m.id}
                          className="hover:bg-zinc-900/80 transition-colors group cursor-pointer"
                        >
                          <td className="py-3 px-3 text-center text-zinc-500 font-mono text-xs">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4 font-medium text-white">
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={selectedForCompare.includes(m.id)}
                                onChange={() => toggleCompareModel(m.id)}
                                onClick={e => e.stopPropagation()}
                                className="rounded border-zinc-700 bg-zinc-900 text-white focus:ring-0 cursor-pointer"
                              />
                              <div className="w-6 h-6 rounded-md bg-slate-900 border border-slate-700/60 p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                                {m.organization?.logo ? (
                                  <img
                                    src={m.organization.logo}
                                    alt={m.organization.name}
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none';
                                      if ((e.target as HTMLElement).nextElementSibling) {
                                        ((e.target as HTMLElement).nextElementSibling as HTMLElement).style.display = 'block';
                                      }
                                    }}
                                  />
                                ) : null}
                                <span className={m.organization?.logo ? "hidden text-[10px] font-extrabold text-slate-300" : "text-[10px] font-extrabold text-slate-300"}>
                                  {(m.organization?.name || m.provider || 'A').charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="truncate">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-white group-hover:text-zinc-200 transition-colors">
                                    {m.name}
                                  </span>
                                  {m.badge === 'NEW' && (
                                    <span className="bg-white text-black text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase">
                                      NEW
                                    </span>
                                  )}
                                  {m.badge === 'UNRELEASED' && (
                                    <span className="bg-zinc-800 text-zinc-300 border border-zinc-700 text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase">
                                      UNRELEASED
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-zinc-500 font-mono">{m.provider}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center text-zinc-400">
                            <div className="flex items-center justify-center gap-1.5">
                              {m.inModalities?.includes('text') && <FileText className="w-3.5 h-3.5 text-slate-300" title="Text in" />}
                              {m.inModalities?.includes('image') && <ImageIcon className="w-3.5 h-3.5 text-cyan-400" title="Vision in" />}
                              {m.inModalities?.includes('video') && <Video className="w-3.5 h-3.5 text-purple-400" title="Video in" />}
                              {m.inModalities?.includes('audio') && <Volume2 className="w-3.5 h-3.5 text-emerald-400" title="Audio in" />}
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center text-zinc-400">
                            <div className="flex items-center justify-center gap-1.5">
                              {m.outModalities?.includes('text') && <FileText className="w-3.5 h-3.5 text-slate-300" title="Text out" />}
                              {m.outModalities?.includes('image') && <ImageIcon className="w-3.5 h-3.5 text-cyan-400" title="Image out" />}
                              {m.outModalities?.includes('video') && <Video className="w-3.5 h-3.5 text-purple-400" title="Video out" />}
                              {m.outModalities?.includes('audio') && <Volume2 className="w-3.5 h-3.5 text-emerald-400" title="Audio out" />}
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center">
                            {m.isOpenSource ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" title="Open Weights">
                                <Unlock className="w-3 h-3 text-emerald-400" />
                                <span>Open</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700/80" title="Proprietary">
                                <Lock className="w-3 h-3 text-slate-400" />
                                <span>Closed</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-zinc-400 text-xs">
                            {m.params || '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-zinc-400 text-xs">
                            {m.contextLength || '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-zinc-300 text-xs">
                            ${m.pricePer1MTokens?.toFixed(2) || '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs">
                            {m.throughputCS ? (
                              <span className="px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-200 border border-zinc-700 font-bold">
                                {m.throughputCS} c/s
                              </span>
                            ) : (
                              <span className="text-zinc-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs">
                            {m.latencySec ? (
                              <span className="px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-300 border border-zinc-700">
                                {m.latencySec.toFixed(2)} s
                              </span>
                            ) : (
                              <span className="text-zinc-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs font-extrabold text-white">
                            {selectedCategoryKey === 'coding'
                              ? m.scores.coding.toFixed(1)
                              : selectedCategoryKey === 'writing'
                              ? m.scores.writing.toFixed(1)
                              : selectedCategoryKey === 'research'
                              ? m.scores.research.toFixed(1)
                              : selectedCategoryKey === 'math'
                              ? m.scores.math.toFixed(1)
                              : selectedCategoryKey === 'reasoning'
                              ? m.scores.reasoning.toFixed(1)
                              : selectedCategoryKey === 'agent'
                              ? m.scores.agent.toFixed(1)
                              : m.scores.llmStatsScore.toFixed(1)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 font-extrabold border border-zinc-700">
                              {m.scores.reasoning.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs text-zinc-300">
                            {m.scores.coding ? m.scores.coding.toFixed(1) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : activeModality === 'image' ? (
                /* ================= IMAGE GENERATION TABLE ================= */
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4 min-w-[200px]">MODEL</th>
                        <th className="py-3 px-2 text-center">IN</th>
                        <th className="py-3 px-2 text-center">OUT</th>
                        <th className="py-3 px-3 text-center">RESOLUTION</th>
                        <th className="py-3 px-3 text-right">PRICE</th>
                        <th className="py-3 px-3 text-right">SPEED</th>
                        <th className="py-3 px-3 text-right">LATENCY</th>
                        <th className="py-3 px-3 text-right text-white">TEXT → IMAGE</th>
                        <th className="py-3 px-3 text-right text-white">IMAGE → IMAGE</th>
                        <th className="py-3 px-4 text-left">PROVIDER</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 font-sans">
                      {sortedModels.map((m) => (
                        <tr key={m.id} className="hover:bg-zinc-900/80 transition-colors">
                          <td className="py-3 px-4 font-semibold text-white">
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded bg-slate-900 border border-slate-700/60 p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                                {m.organization?.logo ? (
                                  <img
                                    src={m.organization.logo}
                                    alt={m.organization.name}
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none';
                                      if ((e.target as HTMLElement).nextElementSibling) {
                                        ((e.target as HTMLElement).nextElementSibling as HTMLElement).style.display = 'block';
                                      }
                                    }}
                                  />
                                ) : null}
                                <span className={m.organization?.logo ? "hidden text-[9px] font-extrabold text-slate-300" : "text-[9px] font-extrabold text-slate-300"}>
                                  {(m.organization?.name || m.provider || 'A').charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <span>{m.name}</span>
                              {m.badge && (
                                <span className="bg-white text-black text-[9px] font-bold px-1.5 py-0.2 rounded">
                                  {m.badge}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <FileText className="w-3.5 h-3.5 text-slate-300 mx-auto" title="Text in" />
                          </td>
                          <td className="py-3 px-2 text-center">
                            <ImageIcon className="w-3.5 h-3.5 text-cyan-400 mx-auto" title="Image out" />
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-zinc-400">
                            {m.imageSpecs?.resolution || '2K'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-zinc-300">
                            ${m.imageSpecs?.pricePerImage.toFixed(4) || '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-bold border border-zinc-700">
                              {m.imageSpecs?.speedPerMin || '—'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                              {m.imageSpecs?.latencySec.toFixed(2)}s
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-white font-extrabold border border-zinc-700">
                              {m.imageSpecs?.textToImageElo ?? '—'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono">
                            {m.imageSpecs?.imageToImageElo ? (
                              <span className="px-2 py-0.5 rounded bg-zinc-800 text-white font-extrabold border border-zinc-700">
                                {m.imageSpecs.imageToImageElo.toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-zinc-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-zinc-400 text-xs">
                            {m.provider}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* ================= VIDEO / AUDIO GENERIC TABLE ================= */
                <div className="p-8 text-center space-y-4">
                  <div className="text-lg font-bold text-white">
                    {activeModality.toUpperCase()} Benchmark Rankings
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
                    {sortedModels.map(m => (
                      <div key={m.id} className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2">
                        <div className="font-bold text-white flex items-center justify-between">
                          <span>{m.name}</span>
                          <span className="text-xs text-zinc-400 font-mono">{m.provider}</span>
                        </div>
                        <div className="text-xs text-zinc-400 flex items-center justify-between">
                          <span>LLM Stats Score:</span>
                          <span className="font-extrabold text-white font-mono">{m.scores.llmStatsScore}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
      </div>
    </div>
  );
};
