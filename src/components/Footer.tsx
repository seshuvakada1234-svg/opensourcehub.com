import React, { useState } from 'react';
import { 
  Code2, X, Shield, FileText, Mail, 
  Sparkles, BookOpen, Layers, HelpCircle
} from 'lucide-react';

interface FooterProps {
  onSelectTab: (tab: string, param?: string) => void;
  lastSyncedAt: string;
  onOpenSubmitModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  onSelectTab
}) => {
  const [activeModal, setActiveModal] = useState<'about' | 'docs' | 'privacy' | 'terms' | 'contact' | null>(null);

  const handleCategoriesClick = () => {
    onSelectTab('agents');
  };

  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-400 text-sm pt-14 pb-24 md:pb-14 px-4 sm:px-6 lg:px-8 relative z-20">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        
        {/* Brand Column */}
        <div className="space-y-3.5 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-500 flex items-center justify-center shadow-md shadow-emerald-600/30">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-white text-lg tracking-tight">OpenSourceHub</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-md">
            OpenSourceHub indexes publicly available open-source AI models, GitHub repositories, Hugging Face model cards, datasets, MCP servers, developer tools, and agent frameworks.
          </p>
          <p className="text-xs text-teal-400 font-medium leading-relaxed max-w-md">
            Empowering developers, researchers, and engineers to discover sovereign open-source AI.
          </p>
        </div>

        {/* Navigation & Platform */}
        <nav aria-label="Platform Navigation">
          <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Navigation</h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <button 
                onClick={() => onSelectTab('about')} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                About OpenSourceHub
              </button>
            </li>
            <li>
              <button 
                onClick={handleCategoriesClick} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                Explore Categories
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('blog')} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                Blog & Insights
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('docs')} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                Documentation
              </button>
            </li>
          </ul>
        </nav>

        {/* Legal & Contact */}
        <nav aria-label="Legal & Support Navigation">
          <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Legal & Contact</h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <button 
                onClick={() => onSelectTab('privacy')} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Privacy Policy
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('terms')} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                Terms of Service
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('contact')} 
                className="hover:text-teal-400 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 text-teal-400" />
                Contact Us
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* Disclaimer Row */}
      <div className="max-w-[1600px] mx-auto pt-6 border-t border-slate-800/60 pb-6 text-xs text-slate-400 leading-relaxed">
        <p className="max-w-4xl">
          OpenSourceHub is an independent search and discovery platform. Data is aggregated from public sources including GitHub, Hugging Face, PyPI, and npm. Product names, logos, and trademarks remain the property of their respective owners.
        </p>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1600px] mx-auto pt-6 border-t border-slate-800/60 flex flex-col lg:flex-row items-start lg:items-center justify-between text-xs text-slate-400 gap-6">
        <div className="space-y-1">
          <p className="font-semibold text-slate-200">© 2026 OpenSourceHub. All rights reserved.</p>
        </div>

        {/* Public navigation links */}
        <nav aria-label="Footer Quick Links" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <button onClick={() => onSelectTab('about')} className="hover:text-teal-300 transition-colors cursor-pointer">
            About OpenSourceHub
          </button>
          <span className="text-slate-700">•</span>
          <button onClick={handleCategoriesClick} className="hover:text-teal-300 transition-colors cursor-pointer">
            Explore Categories
          </button>
          <span className="text-slate-700">•</span>
          <button onClick={() => onSelectTab('docs')} className="hover:text-teal-300 transition-colors cursor-pointer">
            Documentation
          </button>
          <span className="text-slate-700">•</span>
          <button onClick={() => onSelectTab('privacy')} className="hover:text-teal-300 transition-colors cursor-pointer">
            Privacy Policy
          </button>
          <span className="text-slate-700">•</span>
          <button onClick={() => onSelectTab('terms')} className="hover:text-teal-300 transition-colors cursor-pointer">
            Terms of Service
          </button>
          <span className="text-slate-700">•</span>
          <button onClick={() => onSelectTab('contact')} className="hover:text-teal-300 transition-colors cursor-pointer">
            Contact Us
          </button>
        </nav>
      </div>

      {/* Quick Modal Fallback */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-left">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            {activeModal === 'contact' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-teal-400">
                  <Mail className="w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">Contact OpenSourceHub</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Have questions, feedback, or technical inquiries? Reach out directly via our official email addresses:
                </p>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-200 space-y-2.5">
                  <div>
                    <p className="font-semibold text-white">General & Business Inquiries:</p>
                    <a href="mailto:contact@opensourcehub.in" className="text-teal-400 font-mono hover:underline block mt-0.5">contact@opensourcehub.in</a>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80">
                    <p className="font-semibold text-white">Technical Support & Assistance:</p>
                    <a href="mailto:support@opensourcehub.in" className="text-teal-400 font-mono hover:underline block mt-0.5">support@opensourcehub.in</a>
                  </div>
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
