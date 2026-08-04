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
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          id="nav-brand-logo"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-400 p-0.5 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Code2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 group-hover:text-teal-300 transition-colors" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                OpenSource<span className="text-emerald-400">Hub</span>
              </span>
            </div>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          <button
            id="nav-tab-models"
            onClick={() => handleNavClick('search', 'type=model')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'search' && searchTypeParam === 'model'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Cpu className="w-4 h-4 text-teal-400" />
            <span>Models</span>
          </button>

          <button
            id="nav-tab-agents"
            onClick={() => handleNavClick('agents')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'agents'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Bot className="w-4 h-4 text-cyan-400" />
            <span>Agents</span>
          </button>

          <button
            id="nav-tab-projects"
            onClick={() => handleNavClick('search', 'type=project')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'search' && searchTypeParam === 'project'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <FolderGit2 className="w-4 h-4 text-emerald-400" />
            <span>Projects</span>
          </button>

          <button
            id="nav-tab-companies"
            onClick={() => handleNavClick('companies')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'companies'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4 text-amber-400" />
            <span>Companies</span>
          </button>

          <button
            id="nav-tab-compare"
            onClick={() => handleNavClick('compare')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'compare'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-teal-400" />
            <span>Compare</span>
          </button>

          <button
            id="nav-tab-blog"
            onClick={() => handleNavClick('blog')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'blog'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Blog</span>
          </button>

          <button
            id="nav-tab-docs"
            onClick={() => handleNavClick('docs')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'docs'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>Docs</span>
          </button>

          {user?.role === 'admin' && (
            <button
              id="nav-tab-admin"
              onClick={() => handleNavClick('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                currentTab === 'admin'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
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
            className="lg:hidden flex items-center justify-center p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900 border border-slate-800 min-w-[44px] min-h-[44px] cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950 p-4 space-y-4 animate-in slide-in-from-top duration-200">
          {/* Navigation Links */}
          <div className="grid grid-cols-2 gap-2 text-sm font-semibold pt-2">
            <button
              onClick={() => handleNavClick('search', 'type=model')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'search' && searchTypeParam === 'model'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <Cpu className="w-5 h-5 text-teal-400" />
              <span>AI Models</span>
            </button>

            <button
              onClick={() => handleNavClick('agents')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'agents'
                  ? 'bg-cyan-600/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <Bot className="w-5 h-5 text-cyan-400" />
              <span>Agents</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'type=project')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'search' && searchTypeParam === 'project'
                  ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <FolderGit2 className="w-5 h-5 text-emerald-400" />
              <span>Projects</span>
            </button>

            <button
              onClick={() => handleNavClick('companies')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'companies'
                  ? 'bg-amber-600/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <Building2 className="w-5 h-5 text-amber-400" />
              <span>Companies</span>
            </button>

            <button
              onClick={() => handleNavClick('compare')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'compare'
                  ? 'bg-teal-600/20 text-teal-300 border-teal-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <BarChart3 className="w-5 h-5 text-teal-400" />
              <span>Compare</span>
            </button>

            <button
              onClick={() => handleNavClick('blog')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'blog'
                  ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <span>Blog</span>
            </button>

            {user?.role === 'admin' && (
              <button
                onClick={() => handleNavClick('admin')}
                className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                  currentTab === 'admin'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-900/80 text-slate-200 border-slate-800'
                }`}
              >
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
