import React, { useState } from 'react';
import { ModelItem } from '../types';
import { BarChart3, X } from 'lucide-react';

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
    <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-slate-800">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200/90 rounded-xl p-6 shadow-2xs">
        <div>
          <div className="flex items-center gap-1.5 text-teal-700 text-xs font-semibold uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4 text-teal-600" />
            <span>Side-by-Side Model Matrix</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Compare AI Models</h1>
          <p className="text-slate-600 text-xs mt-1">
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
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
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
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-x-auto shadow-2xs">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="p-4 text-xs font-semibold uppercase text-slate-500 w-48">Feature / Metric</th>
              {selectedModels.map((m) => (
                <th key={m.id} className="p-4 text-sm font-bold text-slate-900 border-l border-slate-200 min-w-[200px]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <img src={m.logo} alt={m.name} className="w-6 h-6 object-contain rounded bg-white p-0.5 shrink-0 border border-slate-200" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 truncate leading-snug">{m.name}</p>
                        <p className="text-[10px] text-slate-500 font-normal truncate mt-0.5">{m.company}</p>
                      </div>
                    </div>
                    {selectedModels.length > 1 && (
                      <button
                        onClick={() => handleRemoveModel(m.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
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

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {/* Open / Closed */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">Open Source Status</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      m.isOpenSource ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {m.isOpenSource ? 'Open Weights' : 'Closed API'}
                  </span>
                </td>
              ))}
            </tr>

            {/* Sizes */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">Parameters / Sizes</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100 font-semibold text-teal-800">
                  {m.modelSizes.join(', ')}
                </td>
              ))}
            </tr>

            {/* Context Length */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">Context Window</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100 font-semibold text-slate-900">
                  {m.contextLength}
                </td>
              ))}
            </tr>

            {/* License */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">License</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100 font-medium text-slate-800">
                  {m.license}
                </td>
              ))}
            </tr>

            {/* MMLU */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">MMLU Score</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100">
                  <span className="font-bold text-slate-900 text-sm">
                    {m.benchmarks.mmlu ? `${m.benchmarks.mmlu}%` : 'N/A'}
                  </span>
                </td>
              ))}
            </tr>

            {/* HumanEval */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">HumanEval (Coding)</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100">
                  <span className="font-bold text-slate-900 text-sm">
                    {m.benchmarks.humanEval ? `${m.benchmarks.humanEval}%` : 'N/A'}
                  </span>
                </td>
              ))}
            </tr>

            {/* GSM8K */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">GSM8K (Math)</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100">
                  <span className="font-bold text-slate-900 text-sm">
                    {m.benchmarks.gsm8k ? `${m.benchmarks.gsm8k}%` : 'N/A'}
                  </span>
                </td>
              ))}
            </tr>

            {/* Speed */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">Inference Speed</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100 font-semibold text-slate-800">
                  {m.benchmarks.speedTokensSec ? `${m.benchmarks.speedTokensSec} tok/s` : 'N/A'}
                </td>
              ))}
            </tr>

            {/* Runtimes */}
            <tr className="hover:bg-slate-50/60">
              <td className="p-4 font-semibold text-slate-600">Supported Runtimes</td>
              {selectedModels.map((m) => (
                <td key={m.id} className="p-4 border-l border-slate-100">
                  <div className="flex flex-wrap gap-1">
                    {m.supportsOllama && <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px]">Ollama</span>}
                    {m.supportsVLLM && <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px]">vLLM</span>}
                    {m.supportsLMStudio && <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px]">LM Studio</span>}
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
