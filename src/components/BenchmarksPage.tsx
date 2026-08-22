import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
  ExternalLink,
  Brain,
  Code2,
  Calculator,
  Layers,
  Sparkles,
  RefreshCw,
  HelpCircle,
  Zap,
  DollarSign,
  ArrowLeft,
  ShieldCheck,
  Globe,
  AlertTriangle,
  Bug,
  Database,
  CheckCircle2
} from 'lucide-react';
import { LLMStatsModel, LLMStatsLeaderboardResponse } from '../types';
import { apiClient } from '../services/apiClient';

interface BenchmarksPageProps {
  onSelectTab: (tab: string, param?: string) => void;
  onSelectModel?: (slugOrName: string) => void;
}

type SortField = 'score' | 'name' | 'speed' | 'latency' | 'price' | 'context' | 'reasoning' | 'coding' | 'math';
type BenchmarkFilter = 'all' | 'open' | 'reasoning' | 'coding' | 'math' | 'speed' | 'cost';

// Format context window token numbers cleanly (e.g. 1048576 -> 1M, 262144 -> 256k)
function formatContextWindow(tokens?: number): string {
  if (!tokens || tokens <= 0) return '—';
  if (tokens >= 1000000) {
    if (tokens === 1048576 || Math.abs(tokens - 1000000) < 50000) return '1M';
    if (tokens === 2097152 || Math.abs(tokens - 2000000) < 50000) return '2M';
    const m = tokens / 1000000;
    return `${m.toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (tokens === 262144) return '256k';
  if (tokens === 131072) return '128k';
  if (tokens === 65536) return '64k';
  if (tokens === 32768) return '32k';
  if (tokens >= 1000) {
    return `${Math.round(tokens / 1000)}k`;
  }
  return `${tokens}`;
}

export const BenchmarksPage: React.FC<BenchmarksPageProps> = ({
  onSelectTab,
  onSelectModel
}) => {
  const [leaderboardData, setLeaderboardData] = useState<LLMStatsLeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<BenchmarkFilter>('all');
  const [sortField, setSortField] = useState<SortField>('score');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [showDebug, setShowDebug] = useState<boolean>(false);

  // Check URL query for ?debug=leaderboard
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('debug') === 'leaderboard' || urlParams.get('debug') === 'true') {
        setShowDebug(true);
      }
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      try {
        const res = await apiClient.getLeaderboard();
        if (isMounted && res) {
          setLeaderboardData(res);
        }
      } catch (err) {
        console.warn('[BenchmarksPage] Failed to load leaderboard:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await apiClient.getLeaderboard(true);
      if (res) {
        setLeaderboardData(res);
      }
    } catch (e) {
      console.warn('Refresh leaderboard error:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  const modelsList = leaderboardData?.models || [];
  const isErrorState = !isLoading && (leaderboardData?.status === 'error' || (modelsList.length === 0 && !isLoading));

  // Category filter selection handler: updates category filter AND sets the appropriate default sort
  const handleFilterChange = (filter: BenchmarkFilter) => {
    setSelectedFilter(filter);
    if (filter === 'reasoning') {
      setSortField('reasoning');
      setSortAsc(false); // Highest reasoning score first
    } else if (filter === 'coding') {
      setSortField('coding');
      setSortAsc(false); // Highest coding score first
    } else if (filter === 'math') {
      setSortField('math');
      setSortAsc(false); // Highest math score first
    } else if (filter === 'speed') {
      setSortField('speed');
      setSortAsc(false); // Highest throughput (tokens/s) first
    } else if (filter === 'cost') {
      setSortField('price');
      setSortAsc(true); // Lowest cost ($/M tokens) first
    } else if (filter === 'open') {
      setSortField('score');
      setSortAsc(false);
    } else {
      setSortField('score');
      setSortAsc(false);
    }
  };

  // Filter & Sort
  const processedModels = useMemo(() => {
    let result = [...modelsList];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q) ||
          (m.organization && m.organization.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedFilter === 'open') {
      result = result.filter((m) => m.isOpenWeight === true);
    } else if (selectedFilter === 'reasoning') {
      result = result.filter((m) => m.reasoning !== undefined);
    } else if (selectedFilter === 'coding') {
      result = result.filter((m) => m.coding !== undefined);
    } else if (selectedFilter === 'math') {
      result = result.filter((m) => m.math !== undefined);
    } else if (selectedFilter === 'speed') {
      result = result.filter((m) => m.speed !== undefined && m.speed > 0);
    } else if (selectedFilter === 'cost') {
      result = result.filter((m) => m.inputPricePerMillion !== undefined);
    }

    // Sorting
    result.sort((a, b) => {
      let valA: any;
      let valB: any;

      switch (sortField) {
        case 'name':
          valA = a.name.toLowerCase();
          valB = b.name.toLowerCase();
          break;
        case 'speed':
          valA = a.speed !== undefined && a.speed > 0 ? a.speed : -1;
          valB = b.speed !== undefined && b.speed > 0 ? b.speed : -1;
          break;
        case 'latency':
          valA = a.latency !== undefined && a.latency > 0 ? a.latency : 999999;
          valB = b.latency !== undefined && b.latency > 0 ? b.latency : 999999;
          break;
        case 'price':
          if (sortAsc) {
            valA = a.inputPricePerMillion !== undefined ? a.inputPricePerMillion : 999999;
            valB = b.inputPricePerMillion !== undefined ? b.inputPricePerMillion : 999999;
          } else {
            valA = a.inputPricePerMillion !== undefined ? a.inputPricePerMillion : -1;
            valB = b.inputPricePerMillion !== undefined ? b.inputPricePerMillion : -1;
          }
          break;
        case 'context':
          valA = a.context || 0;
          valB = b.context || 0;
          break;
        case 'reasoning':
          valA = a.reasoning !== undefined ? a.reasoning : -1;
          valB = b.reasoning !== undefined ? b.reasoning : -1;
          break;
        case 'coding':
          valA = a.coding !== undefined ? a.coding : -1;
          valB = b.coding !== undefined ? b.coding : -1;
          break;
        case 'math':
          valA = a.math !== undefined ? a.math : -1;
          valB = b.math !== undefined ? b.math : -1;
          break;
        case 'score':
        default:
          valA = a.score !== undefined ? a.score : -1;
          valB = b.score !== undefined ? b.score : -1;
          break;
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });

    return result;
  }, [modelsList, searchQuery, selectedFilter, sortField, sortAsc]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === 'price' || field === 'latency');
    }
  };

  const handleModelClick = (modelName: string) => {
    if (onSelectModel) {
      onSelectModel(modelName);
    } else {
      onSelectTab('models', modelName);
    }
  };

  // Format Sync Timestamp
  const formatSyncTime = (isoString?: string) => {
    if (!isoString) return 'Not available';
    try {
      const date = new Date(isoString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      });
    } catch {
      return isoString;
    }
  };

  // Get specific error message from error type
  const getErrorMessage = () => {
    if (leaderboardData?.errorType === 'auth') return 'LLM Stats API authentication failed';
    if (leaderboardData?.errorType === 'forbidden') return 'LLM Stats API access denied';
    if (leaderboardData?.errorType === 'rate_limit') return 'LLM Stats API rate limit reached';
    if (leaderboardData?.errorType === 'server') return 'LLM Stats service temporarily unavailable';
    return leaderboardData?.error || 'Unable to reach LLM Stats';
  };

  return (
    <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-slate-800">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between">
        <button
          id="btn-back-to-home"
          onClick={() => onSelectTab('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        {/* Developer Debug View Toggle */}
        <button
          id="btn-toggle-debug"
          onClick={() => setShowDebug(!showDebug)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
            showDebug
              ? 'bg-amber-50 text-amber-800 border-amber-300'
              : 'bg-white text-slate-500 border-slate-200 hover:text-slate-700'
          }`}
          title="Toggle developer debug details for LLM Stats API"
        >
          <Bug className="w-3 h-3 text-amber-600" />
          <span>{showDebug ? 'Hide Debug' : 'Debug (?debug=leaderboard)'}</span>
        </button>
      </div>

      {/* Developer Debug Section (?debug=leaderboard) */}
      {showDebug && (
        <div id="leaderboard-debug-panel" className="bg-slate-900 text-slate-100 rounded-xl p-5 border border-slate-800 text-xs shadow-lg space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-teal-400" />
              <span className="font-bold text-white text-sm">LLM Stats API Developer Diagnostics</span>
            </div>
            <span className="px-2 py-0.5 rounded bg-teal-900/80 text-teal-300 font-semibold text-[10px]">
              SECRET SECURE (SERVER-SIDE)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="p-2.5 rounded bg-slate-800/80 border border-slate-700">
              <span className="text-slate-400 block text-[10px] uppercase">API Status</span>
              <span className={`font-bold text-xs ${leaderboardData?.status === 'fresh' ? 'text-emerald-400' : leaderboardData?.status === 'stale' ? 'text-amber-400' : 'text-rose-400'}`}>
                {leaderboardData?.debug?.apiStatus?.toUpperCase() || (leaderboardData?.status === 'error' ? 'ERROR' : 'READY')}
              </span>
            </div>
            <div className="p-2.5 rounded bg-slate-800/80 border border-slate-700">
              <span className="text-slate-400 block text-[10px] uppercase">HTTP Status</span>
              <span className="font-bold text-xs text-white">
                {leaderboardData?.debug?.httpStatus || 200}
              </span>
            </div>
            <div className="p-2.5 rounded bg-slate-800/80 border border-slate-700">
              <span className="text-slate-400 block text-[10px] uppercase">Models Received</span>
              <span className="font-bold text-xs text-white">
                {leaderboardData?.debug?.totalModelsReceived ?? modelsList.length} total ({processedModels.length} shown)
              </span>
            </div>
            <div className="p-2.5 rounded bg-slate-800/80 border border-slate-700">
              <span className="text-slate-400 block text-[10px] uppercase">Cache Status</span>
              <span className="font-bold text-xs text-teal-300">
                {leaderboardData?.debug?.cacheStatus ? `${leaderboardData.debug.cacheStatus.toUpperCase()} (24h KV)` : 'DIRECT'}
              </span>
            </div>
          </div>

          <div className="space-y-1 pt-1 text-[11px] text-slate-300">
            <div>
              <strong className="text-slate-400">Endpoint:</strong> {leaderboardData?.debug?.endpointUsed || 'https://api.llm-stats.com/stats/v1/models'}
            </div>
            <div>
              <strong className="text-slate-400">Last Successful Sync:</strong> {formatSyncTime(leaderboardData?.retrievedAt)}
            </div>
            {leaderboardData?.debug?.responseFields && leaderboardData.debug.responseFields.length > 0 && (
              <div>
                <strong className="text-slate-400">API Response Fields:</strong>{' '}
                <span className="text-slate-300 break-all">{leaderboardData.debug.responseFields.join(', ')}</span>
              </div>
            )}
            {leaderboardData?.error && (
              <div className="text-rose-400">
                <strong className="text-rose-300">API Error:</strong> {leaderboardData.error}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hero Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
                <Trophy className="w-3.5 h-3.5 text-teal-600" />
                <span>Verified LLM Benchmark Leaderboard</span>
              </span>
              <a
                href="https://llm-stats.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700 transition-colors"
              >
                <span>Source: <strong className="font-semibold text-slate-700">LLM Stats</strong></span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              Model Benchmark & Performance Leaderboard
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              Standardized benchmark evaluations, live inference speeds, and API token pricing retrieved directly from <strong>LLM Stats</strong> across open-weight and frontier models.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <button
              id="btn-refresh-benchmarks-page"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Latest'}</span>
            </button>

            <a
              href="https://llm-stats.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <span>Visit LLM Stats</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Dynamic Model Counts & Source Attribution */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
            <p className="text-slate-500 text-[11px] font-semibold uppercase">Evaluated Models</p>
            <p className="text-lg font-bold text-slate-900 mt-0.5">
              {isLoading ? '...' : `${modelsList.length} Models`}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
            <p className="text-slate-500 text-[11px] font-semibold uppercase">Open Weights</p>
            <p className="text-lg font-bold text-emerald-600 mt-0.5">
              {isLoading ? '...' : `${modelsList.filter((m) => m.isOpenWeight).length} Open`}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
            <p className="text-slate-500 text-[11px] font-semibold uppercase">Data Freshness</p>
            <p className="text-xs font-bold text-slate-900 mt-1 truncate" title={formatSyncTime(leaderboardData?.retrievedAt)}>
              {leaderboardData?.status === 'stale'
                ? `Cached (${formatSyncTime(leaderboardData?.retrievedAt)})`
                : leaderboardData?.status === 'error'
                ? 'Unavailable'
                : `Synced ${formatSyncTime(leaderboardData?.retrievedAt)}`}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
            <p className="text-slate-500 text-[11px] font-semibold uppercase">Source Provider</p>
            <p className="text-lg font-bold text-teal-700 mt-0.5">LLM Stats</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by model name, organization (Meta, DeepSeek, Anthropic, Qwen, Google, xAI)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/70 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Category:
          </span>

          {[
            { id: 'all', label: 'All Models', icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'open', label: 'Open Weights', icon: <Globe className="w-3.5 h-3.5 text-emerald-600" /> },
            { id: 'reasoning', label: 'Reasoning (GPQA)', icon: <Brain className="w-3.5 h-3.5 text-purple-600" /> },
            { id: 'coding', label: 'Coding (SWE-bench)', icon: <Code2 className="w-3.5 h-3.5 text-blue-600" /> },
            { id: 'math', label: 'Math (AIME / GSM8K)', icon: <Calculator className="w-3.5 h-3.5 text-rose-600" /> },
            { id: 'speed', label: 'Fastest Speed', icon: <Zap className="w-3.5 h-3.5 text-amber-500" /> },
            { id: 'cost', label: 'Lowest Cost', icon: <DollarSign className="w-3.5 h-3.5 text-teal-600" /> }
          ].map((tab) => {
            const isSelected = selectedFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleFilterChange(tab.id as BenchmarkFilter)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs font-semibold'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Leaderboard Content */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw className="w-6 h-6 text-teal-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Loading verified benchmark scores from LLM Stats...</p>
          </div>
        ) : isErrorState ? (
          /* Error / Empty State When LLM Stats API is Unavailable */
          <div className="p-12 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Live leaderboard unavailable</h3>
              <p className="text-xs text-rose-700 font-medium mt-1">
                {getErrorMessage()}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Connect a valid LLM Stats API source to display verified data.
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={handleRefresh}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
              </button>
            </div>
          </div>
        ) : processedModels.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No models match your query</p>
            <p className="text-xs text-slate-500">Try adjusting your search terms or category filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-slate-600 font-semibold select-none">
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-left ${
                      sortField === 'name' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Model & Provider</span>
                      {sortField === 'name' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-right ${
                      sortField === 'score' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('score')}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>LLM Score</span>
                      {sortField === 'score' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-right ${
                      sortField === 'reasoning' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('reasoning')}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Reasoning</span>
                      {sortField === 'reasoning' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-right ${
                      sortField === 'coding' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('coding')}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Coding</span>
                      {sortField === 'coding' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-right ${
                      sortField === 'math' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('math')}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Math</span>
                      {sortField === 'math' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-right ${
                      sortField === 'speed' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('speed')}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Speed</span>
                      {sortField === 'speed' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-right ${
                      sortField === 'price' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('price')}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Input $/M</span>
                      {sortField === 'price' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th
                    className={`py-3 px-4 cursor-pointer select-none transition-colors text-right ${
                      sortField === 'context' ? 'bg-teal-50/90 text-teal-900 font-bold border-b-2 border-teal-600' : 'hover:text-slate-900 text-slate-600'
                    }`}
                    onClick={() => handleSort('context')}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Context</span>
                      {sortField === 'context' ? (
                        sortAsc ? <ArrowUp className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" /> : <ArrowDown className="w-3.5 h-3.5 text-teal-700 shrink-0 stroke-[2.5]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                      )}
                    </div>
                  </th>
                  <th className="py-3 px-4 text-center">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {processedModels.map((m, idx) => {
                  const rank = idx + 1;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => handleModelClick(m.name)}
                      className="hover:bg-teal-50/30 transition-colors cursor-pointer group"
                    >
                      {/* Rank */}
                      <td className="py-3.5 px-4 text-center font-bold">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs border ${
                            rank === 1
                              ? 'bg-amber-100 text-amber-900 border-amber-300 font-extrabold shadow-2xs'
                              : rank === 2
                              ? 'bg-slate-100 text-slate-800 border-slate-300 font-bold'
                              : rank === 3
                              ? 'bg-amber-50 text-amber-800 border-amber-200 font-bold'
                              : 'bg-slate-50 text-slate-600 border-slate-200 font-medium'
                          }`}
                        >
                          {rank}
                        </span>
                      </td>

                      {/* Model & Provider */}
                      <td className={`py-3.5 px-4 ${sortField === 'name' ? 'bg-teal-50/40 font-medium' : ''}`}>
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-teal-700 transition-colors">
                            {m.name}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                            <span className="font-medium text-slate-600">{m.organization || 'Community'}</span>
                            {m.parameters && <span>• {m.parameters}B</span>}
                            <span>• {m.license}</span>
                          </div>
                        </div>
                      </td>

                      {/* Score */}
                      <td className={`py-3.5 px-4 text-right font-bold text-sm ${sortField === 'score' ? 'bg-teal-50/60 text-teal-950 font-extrabold' : 'text-slate-900'}`}>
                        {m.score !== undefined ? m.score.toFixed(1) : '—'}
                      </td>

                      {/* Reasoning */}
                      <td className={`py-3.5 px-4 text-right ${sortField === 'reasoning' ? 'bg-teal-50/60 text-teal-950 font-bold text-sm' : 'font-medium text-slate-700'}`}>
                        {m.reasoning !== undefined ? m.reasoning.toFixed(1) : '—'}
                      </td>

                      {/* Coding */}
                      <td className={`py-3.5 px-4 text-right ${sortField === 'coding' ? 'bg-teal-50/60 text-teal-950 font-bold text-sm' : 'font-medium text-slate-700'}`}>
                        {m.coding !== undefined ? m.coding.toFixed(1) : '—'}
                      </td>

                      {/* Math */}
                      <td className={`py-3.5 px-4 text-right ${sortField === 'math' ? 'bg-teal-50/60 text-teal-950 font-bold text-sm' : 'font-medium text-slate-700'}`}>
                        {m.math !== undefined ? m.math.toFixed(1) : '—'}
                      </td>

                      {/* Speed */}
                      <td className={`py-3.5 px-4 text-right font-mono text-[11px] ${sortField === 'speed' ? 'bg-teal-50/60 text-teal-950 font-bold' : 'text-slate-700'}`}>
                        {m.speed ? `${m.speed} t/s` : '—'}
                      </td>

                      {/* Price */}
                      <td className={`py-3.5 px-4 text-right font-mono text-[11px] ${sortField === 'price' ? 'bg-teal-50/60 text-teal-950 font-bold' : 'text-slate-700'}`}>
                        {m.inputPricePerMillion !== undefined ? `$${m.inputPricePerMillion.toFixed(2)}` : '—'}
                      </td>

                      {/* Context */}
                      <td className={`py-3.5 px-4 text-right font-mono text-[11px] ${sortField === 'context' ? 'bg-teal-50/60 text-teal-950 font-bold' : 'text-slate-700'}`}>
                        {formatContextWindow(m.context)}
                      </td>

                      {/* Type Badge */}
                      <td className="py-3.5 px-4 text-center">
                        {m.isOpenWeight ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Open Weight
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                            Proprietary
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer Notes & Methodology */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 text-xs text-slate-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
          <span>
            Data is retrieved from <strong>LLM Stats</strong> via verified benchmark evaluations, live model latency probes, and standardized pricing metrics.
          </span>
        </div>
        <a
          href="https://llm-stats.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-teal-700 hover:text-teal-900 hover:underline inline-flex items-center gap-1 shrink-0"
        >
          <span>Source: LLM Stats</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
