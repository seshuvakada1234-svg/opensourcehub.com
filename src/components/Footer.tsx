import React, { useState } from 'react';
import { 
  Code2, X, Shield, FileText, Mail, 
  Sparkles, BookOpen, Layers, HelpCircle, Trophy, Flame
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
    <footer className="border-t border-slate-200/90 bg-white text-slate-600 text-sm pt-12 pb-20 md:pb-12 px-4 sm:px-6 lg:px-8 relative z-20">
      <div className="max-w-[1350px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        
        {/* Brand Column */}
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs">
              <Code2 className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="font-bold text-slate-900 text-base tracking-tight">OpenSourceHub</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed max-w-md font-normal">
            OpenSourceHub indexes publicly available open-source AI models, GitHub repositories, Hugging Face model cards, datasets, MCP servers, developer tools, and agent frameworks.
          </p>
          <p className="text-xs text-slate-500 font-normal leading-relaxed max-w-md">
            Empowering developers, researchers, and engineers to discover sovereign open-source AI.
          </p>
        </div>

        {/* Navigation & Platform */}
        <nav aria-label="Platform Navigation">
          <h4 className="font-semibold text-slate-900 mb-3 text-xs uppercase tracking-wider">Navigation</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button 
                onClick={() => onSelectTab('trending')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5 font-medium"
              >
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                GitHub Trending
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('benchmarks')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5 font-medium"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                AI Leaderboard & Benchmarks
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('about')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                About OpenSourceHub
              </button>
            </li>
            <li>
              <button 
                onClick={handleCategoriesClick} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Layers className="w-3.5 h-3.5 text-teal-600" />
                Explore Categories
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('blog')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                Blog & Insights
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('docs')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <HelpCircle className="w-3.5 h-3.5 text-teal-600" />
                Documentation
              </button>
            </li>
          </ul>
        </nav>

        {/* Legal & Contact */}
        <nav aria-label="Legal & Support Navigation">
          <h4 className="font-semibold text-slate-900 mb-3 text-xs uppercase tracking-wider">Legal & Contact</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button 
                onClick={() => onSelectTab('privacy')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5 text-slate-500" />
                Privacy Policy
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('terms')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                Terms of Service
              </button>
            </li>
            <li>
              <button 
                onClick={() => onSelectTab('contact')} 
                className="hover:text-teal-700 text-slate-600 transition-colors cursor-pointer text-left flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                Contact Us
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* Disclaimer Row */}
      <div className="max-w-[1350px] mx-auto pt-5 border-t border-slate-100 pb-5 text-xs text-slate-500 leading-relaxed">
        <p className="max-w-4xl">
          OpenSourceHub is an independent search and discovery platform. Data is aggregated from public sources including GitHub, Hugging Face, PyPI, and npm. Product names, logos, and trademarks remain the property of their respective owners.
        </p>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1350px] mx-auto pt-5 border-t border-slate-100 flex flex-col lg:flex-row items-start lg:items-center justify-between text-xs text-slate-500 gap-4">
        <div>
          <p className="font-medium text-slate-700">© 2026 OpenSourceHub. All rights reserved.</p>
        </div>

        {/* Public navigation links */}
        <nav aria-label="Footer Quick Links" className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs">
          <button onClick={() => onSelectTab('about')} className="hover:text-slate-900 transition-colors cursor-pointer">
            About
          </button>
          <span className="text-slate-300">•</span>
          <button onClick={handleCategoriesClick} className="hover:text-slate-900 transition-colors cursor-pointer">
            Categories
          </button>
          <span className="text-slate-300">•</span>
          <button onClick={() => onSelectTab('docs')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Documentation
          </button>
          <span className="text-slate-300">•</span>
          <button onClick={() => onSelectTab('privacy')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Privacy
          </button>
          <span className="text-slate-300">•</span>
          <button onClick={() => onSelectTab('terms')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Terms
          </button>
          <span className="text-slate-300">•</span>
          <button onClick={() => onSelectTab('contact')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Contact
          </button>
        </nav>
      </div>

      {/* Modal Fallback */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl relative text-left">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            {activeModal === 'contact' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-900">
                  <Mail className="w-5 h-5 text-teal-600" />
                  <h3 className="text-lg font-bold">Contact OpenSourceHub</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Have questions, feedback, or technical inquiries? Reach out directly:
                </p>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-2.5">
                  <div>
                    <p className="font-semibold text-slate-900">General & Business Inquiries:</p>
                    <a href="mailto:contact@opensourcehub.in" className="text-teal-700 font-mono underline block mt-0.5">contact@opensourcehub.in</a>
                  </div>
                  <div className="pt-2 border-t border-slate-200">
                    <p className="font-semibold text-slate-900">Technical Support & Assistance:</p>
                    <a href="mailto:support@opensourcehub.in" className="text-teal-700 font-mono underline block mt-0.5">support@opensourcehub.in</a>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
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
