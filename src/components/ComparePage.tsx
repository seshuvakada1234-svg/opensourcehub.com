import React, { useState } from 'react';
import { ModelItem, AnyItem } from '../types';
import { formatNumber } from '../lib/utils';
import { BarChart3, Plus, X, Zap, Cpu, Check, AlertCircle, Shield, CheckCircle2 } from 'lucide-react';

interface ComparePageProps {
  allModels: ModelItem[];
  onSelectTab: (tab: string, param?: string) => void;
}

export const ComparePage: React.FC<ComparePageProps> = ({ allModels, onSelectTab }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    allModels.slice(0, 3).map((m) => m.id)
  );

  const selectedModels = selectedIds
    .map((id) => allModels.find((m) => m.id === id))
    .filter(Boolean) as ModelItem[];

  const handleAddModel = (id: string) => {
    if (selectedIds.length >= 4) return;
    if (!selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleRemoveModel = (id: string) => {
    if (selectedIds.length <= 1) return;
    setSelectedIds(selectedIds.filter((i) => i !== id));
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>Side-by-Side Model Matrix</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Compare AI Models</h1>
          <p className="text-slate-400 text-xs mt-1">
            Compare parameters, context length, benchmarks, speed, and local runtimes across open weights.
          </p>
        </div>

        {/* Model Selector dropdown */}
        <div className="flex items-center gap-2">
          {selectedIds.length < 4 && (
            <select
              id="compare-add-select"
              onChange={(e) => {
                if (e.target.value) handleAddModel(e.target.value);
                e.target.value = '';
              }}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="">+ Add Model to Matrix...</option>
              {allModels
                .filter((m) => !selectedIds.includes(m.id))
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.company})
                  </option>
                ))}
            </select>
          )}
        </div>
      </div>

      {/* Matrix Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-x-auto shadow-2xl">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950">
              <th className="p-4 text-xs font-bold uppercase text-slate-500 w-48">Feature / Metric</th>
              {selectedModels.map((m) => (
                <th key={m.id} className="p-4 text-sm font-bold text-white border-l border-slate-800 min-w-[200px]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <img src={m.logo} alt={m.name} className="w-6 h-6 object-contain rounded bg-slate-900 p-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-extrabold text-teal-300 line-clamp-2 break-words leading-snug">{m.name}</p>
                        <p className="text-[10px] text-slate-400 font-normal truncate mt-0.5">{m.company}</p>
                      </div>
                    </div>
                    {selectedModels.length > 1 && (
                      <button
                        onClick={() => handleRemoveModel(m.id)}
                        className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                        title="Remove"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
            {/* Open / Closed */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">Open Source Status</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      m.isOpenSource ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {m.isOpenSource ? 'Open Weights' : 'Closed API'}
                  </span>
                </td>
              ))}
            </tr>

            {/* Sizes */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">Parameters / Sizes</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80 font-bold text-cyan-300">
                  {m.modelSizes.join(', ')}
                </td>
              ))}
            </tr>

            {/* Context Length */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">Context Window</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80 font-bold text-teal-300">
                  {m.contextLength}
                </td>
              ))}
            </tr>

            {/* License */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">License</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80 font-medium text-slate-200">
                  {m.license}
                </td>
              ))}
            </tr>

            {/* MMLU */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">MMLU Score</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80">
                  <span className="font-extrabold text-emerald-400 text-sm">
                    {m.benchmarks.mmlu ? `${m.benchmarks.mmlu}%` : 'N/A'}
                  </span>
                </td>
              ))}
            </tr>

            {/* HumanEval */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">HumanEval (Coding)</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80">
                  <span className="font-extrabold text-cyan-400 text-sm">
                    {m.benchmarks.humanEval ? `${m.benchmarks.humanEval}%` : 'N/A'}
                  </span>
                </td>
              ))}
            </tr>

            {/* GSM8K */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">GSM8K (Math)</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80">
                  <span className="font-extrabold text-emerald-400 text-sm">
                    {m.benchmarks.gsm8k ? `${m.benchmarks.gsm8k}%` : 'N/A'}
                  </span>
                </td>
              ))}
            </tr>

            {/* Speed */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">Inference Speed</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80 font-bold text-amber-300">
                  {m.benchmarks.speedTokensSec ? `${m.benchmarks.speedTokensSec} tok/s` : 'N/A'}
                </td>
              ))}
            </tr>

            {/* Runtimes */}
            <tr className="hover:bg-slate-950/40">
              <td className="p-4 font-semibold text-slate-400">Supported Runtimes</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-800/80">
                  <div className="flex flex-wrap gap-1">
                    {m.supportsOllama && <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px]">Ollama</span>}
                    {m.supportsVLLM && <span className="px-1.5 py-0.5 rounded bg-teal-950 text-teal-300 text-[10px]">vLLM</span>}
                    {m.supportsLMStudio && <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px]">LM Studio</span>}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
