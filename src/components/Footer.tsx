import React from 'react';
import { Code2, Github, Globe, RefreshCw, Terminal, Layers } from 'lucide-react';

interface FooterProps {
  onSelectTab: (tab: string, param?: string) => void;
  lastSyncedAt: string;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab, lastSyncedAt }) => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-400 text-sm pt-12 pb-24 md:pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        {/* Brand Column */}
        <div className="space-y-3 md:col-span-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-base">OpenSourceHub</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            The open ecosystem platform index. Track open source AI models, autonomous agents, developer tools, and framework releases in real time.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>24h Auto Sync Active ({new Date(lastSyncedAt).toLocaleTimeString()})</span>
          </div>
        </div>

        {/* AI Models & Agents */}
        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">AI Index</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => onSelectTab('search', 'DeepSeek')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                DeepSeek-R1 & V3
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'Qwen')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                Alibaba Qwen 2.5 Series
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'GLM')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                Zhipu GLM-4 Models
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'OpenHands')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                OpenHands Agent
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'Claude Code')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                Claude Code CLI
              </button>
            </li>
          </ul>
        </div>

        {/* Developer Projects */}
        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Developer Tools</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => onSelectTab('search', 'Pingora')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                Cloudflare Pingora
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'PyTorch')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                PyTorch & TensorFlow
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'Kubernetes')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                Kubernetes & Infra
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'Lovable')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                Closed vs Open Source Comparison
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('compare')} className="hover:text-indigo-400 transition-colors cursor-pointer">
                Model Matrix Compare
              </button>
            </li>
          </ul>
        </div>

        {/* Runtimes & Ecosystem */}
        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Local Runtimes</h4>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300">Ollama</span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300">vLLM</span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300">LM Studio</span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300">Transformers</span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300">HuggingFace API</span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300">GitHub GraphQL</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>© 2026 OpenSourceHub. MIT Licensed Open Data Directory.</p>
        <div className="flex items-center gap-4">
          <a href="https://github.com" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-slate-300">
            <Github className="w-3.5 h-3.5" /> GitHub REST API
          </a>
          <a href="https://huggingface.co" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-slate-300">
            <Globe className="w-3.5 h-3.5" /> Hugging Face Hub
          </a>
        </div>
      </div>
    </footer>
  );
};
