import React, { useState } from 'react';
import {
  Code2,
  PlusCircle,
  BarChart3,
  User,
  ShieldCheck,
  Cpu,
  Bot,
  FolderGit2,
  Building2,
  RefreshCw,
  Bookmark,
  BookOpen,
  Trophy,
  Menu,
  X
} from 'lucide-react';
import { UserUser } from '../types';

interface NavbarProps {
  currentTab: string;
  searchTypeParam?: string;
  onSelectTab: (tab: string, param?: string) => void;
  onOpenSubmitModal: () => void;
  onOpenAuthModal: () => void;
  user: UserUser | null;
  onTriggerSync: () => void;
  isSyncing: boolean;
  lastSyncedAt: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  searchTypeParam = 'all',
  onSelectTab,
  onOpenSubmitModal,
  onOpenAuthModal,
  user,
  onTriggerSync,
  isSyncing,
  lastSyncedAt
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isHomepage = currentTab === 'home';

  const handleNavClick = (tab: string, param?: string) => {
    onSelectTab(tab, param);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          id="nav-brand-logo"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 p-1.5 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform flex items-center justify-center font-black">
            <Code2 className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                OpenSource<span className="text-emerald-400">Hub</span>
              </span>
            </div>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold">
          <button
            id="nav-tab-leaderboard"
            onClick={() => handleNavClick('leaderboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              currentTab === 'leaderboard'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold shadow-sm shadow-amber-500/10'
                : 'text-slate-300 hover:text-amber-300 hover:bg-slate-800/60'
            }`}
          >
            <Trophy className={`w-4 h-4 ${currentTab === 'leaderboard' ? 'text-amber-400' : 'text-amber-400/80'}`} />
            <span>AI Leaderboard</span>
          </button>

          <button
            id="nav-tab-models"
            onClick={() => handleNavClick('search', 'type=model')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              currentTab === 'search' && searchTypeParam === 'model'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>Models</span>
          </button>

          <button
            id="nav-tab-agents"
            onClick={() => handleNavClick('agents')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              currentTab === 'agents'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Bot className="w-4 h-4 text-cyan-400" />
            <span>Agents</span>
          </button>

          <button
            id="nav-tab-projects"
            onClick={() => handleNavClick('search', 'type=project')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              currentTab === 'search' && searchTypeParam === 'project'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FolderGit2 className="w-4 h-4 text-teal-400" />
            <span>Projects</span>
          </button>

          <button
            id="nav-tab-companies"
            onClick={() => handleNavClick('companies')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              currentTab === 'companies'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Building2 className="w-4 h-4 text-indigo-400" />
            <span>Companies</span>
          </button>

          <button
            id="nav-tab-compare"
            onClick={() => handleNavClick('compare')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              currentTab === 'compare'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-zinc-300" />
            <span>Compare</span>
          </button>

          <button
            id="nav-tab-blog"
            onClick={() => handleNavClick('blog')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'blog'
                ? 'bg-slate-800 text-white border border-slate-700 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4 text-purple-400" />
            <span>Blog</span>
          </button>

          <button
            id="nav-tab-docs"
            onClick={() => handleNavClick('docs')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'docs'
                ? 'bg-slate-800 text-white border border-slate-700 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4 text-sky-400" />
            <span>Docs</span>
          </button>

          {user?.role === 'admin' && (
            <button
              id="nav-tab-admin"
              onClick={() => handleNavClick('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                currentTab === 'admin'
                  ? 'bg-slate-800 text-white border border-slate-700 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Admin</span>
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Hamburger Menu Toggle Button for Mobile/Tablet */}
          <button
            id="nav-mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden flex items-center justify-center p-2 rounded-xl text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 min-w-[44px] min-h-[44px] cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-800 bg-black p-4 space-y-4 animate-in slide-in-from-top duration-200">
          {/* Navigation Links */}
          <div className="grid grid-cols-2 gap-2 text-sm font-semibold pt-2">
            <button
              onClick={() => handleNavClick('leaderboard')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'leaderboard'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
              }`}
            >
              <Trophy className="w-5 h-5 text-white" />
              <span>AI Leaderboard</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'type=model')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'search' && searchTypeParam === 'model'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
              }`}
            >
              <Cpu className="w-5 h-5 text-white" />
              <span>AI Models</span>
            </button>

            <button
              onClick={() => handleNavClick('agents')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'agents'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
              }`}
            >
              <Bot className="w-5 h-5 text-white" />
              <span>Agents</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'type=project')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'search' && searchTypeParam === 'project'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
              }`}
            >
              <FolderGit2 className="w-5 h-5 text-white" />
              <span>Projects</span>
            </button>

            <button
              onClick={() => handleNavClick('companies')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'companies'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
              }`}
            >
              <Building2 className="w-5 h-5 text-white" />
              <span>Companies</span>
            </button>

            <button
              onClick={() => handleNavClick('compare')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'compare'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
              }`}
            >
              <BarChart3 className="w-5 h-5 text-white" />
              <span>Compare</span>
            </button>

            <button
              onClick={() => handleNavClick('blog')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'blog'
                  ? 'bg-zinc-800 text-white border-zinc-600'
                  : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
              }`}
            >
              <BookOpen className="w-5 h-5 text-white" />
              <span>Blog</span>
            </button>

            {user?.role === 'admin' && (
              <button
                onClick={() => handleNavClick('admin')}
                className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                  currentTab === 'admin'
                    ? 'bg-zinc-800 text-white border-zinc-600'
                    : 'bg-zinc-900/80 text-zinc-200 border-zinc-800'
                }`}
              >
                <ShieldCheck className="w-5 h-5 text-white" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
