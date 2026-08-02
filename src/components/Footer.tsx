import React, { useState } from 'react';
import { 
  Code2, Github, Globe, RefreshCw, X, Shield, FileText, Mail, 
  Terminal, Sparkles, Send 
} from 'lucide-react';

interface FooterProps {
  onSelectTab: (tab: string, param?: string) => void;
  lastSyncedAt: string;
  onOpenSubmitModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  onSelectTab, 
  lastSyncedAt,
  onOpenSubmitModal
}) => {
  const [activeModal, setActiveModal] = useState<'about' | 'api' | 'privacy' | 'terms' | 'contact' | null>(null);

  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-400 text-sm pt-14 pb-24 md:pb-14 px-4 sm:px-6 lg:px-8 relative z-20">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
        
        {/* Brand Column */}
        <div className="space-y-3.5 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-500 flex items-center justify-center shadow-md shadow-emerald-600/30">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-white text-lg tracking-tight">OpenSourceHub</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
            The open ecosystem platform index. Track AI models, autonomous agents, developer tools, MCP servers, and framework releases in real time across GitHub and Hugging Face.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 w-fit">
            <Globe className="w-3.5 h-3.5 text-teal-400" />
            <span>Updated Daily Index</span>
          </div>
        </div>

        {/* AI Index Links */}
        <div>
          <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">AI Index</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => onSelectTab('search', 'DeepSeek')} className="hover:text-teal-400 transition-colors cursor-pointer">
                DeepSeek-R1 & V3
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'Qwen')} className="hover:text-teal-400 transition-colors cursor-pointer">
                Alibaba Qwen 2.5 Series
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'GLM')} className="hover:text-teal-400 transition-colors cursor-pointer">
                Zhipu GLM-4 Models
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'OpenHands')} className="hover:text-teal-400 transition-colors cursor-pointer">
                OpenHands Agent
              </button>
            </li>
            <li>
              <button onClick={() => onSelectTab('search', 'Claude Code')} className="hover:text-teal-400 transition-colors cursor-pointer">
                Claude Code CLI
              </button>
            </li>
          </ul>
        </div>

        {/* Navigation & Actions */}
        <div>
          <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Navigation & Platform</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => setActiveModal('about')} className="hover:text-teal-400 transition-colors cursor-pointer">
                About OpenSourceHub
              </button>
            </li>
            <li>
              <button onClick={() => setActiveModal('api')} className="hover:text-teal-400 transition-colors cursor-pointer">
                REST & GraphQL API
              </button>
            </li>
            <li>
              <button 
                onClick={() => {
                  if (onOpenSubmitModal) onOpenSubmitModal();
                  else onSelectTab('search');
                }} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-teal-300 font-semibold flex items-center gap-1"
              >
                <Send className="w-3 h-3 text-teal-400" /> Submit Project
              </button>
            </li>
            <li>
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noreferrer" 
                className="hover:text-teal-400 transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <Github className="w-3 h-3" /> GitHub Index Repo
              </a>
            </li>
          </ul>
        </div>

        {/* Legal & Contact */}
        <div>
          <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Legal & Contact</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => setActiveModal('privacy')} className="hover:text-teal-400 transition-colors cursor-pointer">
                Privacy Policy
              </button>
            </li>
            <li>
              <button onClick={() => setActiveModal('terms')} className="hover:text-teal-400 transition-colors cursor-pointer">
                Terms of Service
              </button>
            </li>
            <li>
              <button onClick={() => setActiveModal('contact')} className="hover:text-teal-400 transition-colors cursor-pointer">
                Contact & Support
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
        <p>© 2026 OpenSourceHub. MIT Licensed Open Data Directory.</p>
        <div className="flex items-center gap-5">
          <a href="https://github.com" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-slate-200 transition-colors">
            <Github className="w-3.5 h-3.5 text-slate-400" /> GitHub REST API
          </a>
          <a href="https://huggingface.co" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-slate-200 transition-colors">
            <Globe className="w-3.5 h-3.5 text-amber-400" /> Hugging Face Hub
          </a>
        </div>
      </div>

      {/* About / API / Privacy / Terms / Contact Dialog Modals */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800/80 hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            {activeModal === 'about' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-teal-400">
                  <Sparkles className="w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">About OpenSourceHub</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  OpenSourceHub is a real-time index for open source AI models, autonomous coding agents, MCP servers, frameworks, and developer tools. We aggregate live open weights and repositories from GitHub and Hugging Face to provide developers with instant search, matrix comparisons, and benchmarking.
                </p>
              </div>
            )}

            {activeModal === 'api' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Terminal className="w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">OpenSourceHub REST API</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Access live index data programmatically:
                </p>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-teal-300 space-y-1">
                  <p>GET /api/items?type=model</p>
                  <p>GET /api/search?q=deepseek</p>
                  <p>GET /api/companies/google</p>
                </div>
                <p className="text-[11px] text-slate-400">All responses are MIT-licensed JSON format.</p>
              </div>
            )}

            {activeModal === 'privacy' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Shield className="w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">Privacy Policy</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  OpenSourceHub does not sell or share user data. We store minimal local preferences for bookmarks and search filters in your browser context. Data indexed from GitHub and Hugging Face consists solely of publicly available open source metadata.
                </p>
              </div>
            )}

            {activeModal === 'terms' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-amber-400">
                  <FileText className="w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">Terms of Service</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  OpenSourceHub is provided under the open-source MIT license. Project metrics and descriptions are updated via automated GitHub and Hugging Face public APIs.
                </p>
              </div>
            )}

            {activeModal === 'contact' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-teal-400">
                  <Mail className="w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">Contact & Support</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Have a suggestion or want your AI repository indexed?
                </p>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-200">
                  <p className="font-semibold text-white">Email Support:</p>
                  <p className="text-teal-400 font-mono">support@opensourcehub.dev</p>
                </div>
              </div>
            )}

            <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
