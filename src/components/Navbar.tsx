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
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-black/90 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          id="nav-brand-logo"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white text-black p-0.5 shadow-lg group-hover:scale-105 transition-transform flex items-center justify-center">
            <Code2 className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-zinc-300 transition-colors">
                OpenSource<span className="text-zinc-400">Hub</span>
              </span>
            </div>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          <button
            id="nav-tab-leaderboard"
            onClick={() => handleNavClick('leaderboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'leaderboard'
                ? 'bg-white text-black font-extrabold'
                : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Trophy className={`w-4 h-4 ${currentTab === 'leaderboard' ? 'text-black' : 'text-zinc-300'}`} />
            <span>AI Leaderboard</span>
          </button>

          <button
            id="nav-tab-models"
            onClick={() => handleNavClick('search', 'type=model')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'search' && searchTypeParam === 'model'
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Cpu className="w-4 h-4 text-zinc-300" />
            <span>Models</span>
          </button>

          <button
            id="nav-tab-agents"
            onClick={() => handleNavClick('agents')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'agents'
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Bot className="w-4 h-4 text-zinc-300" />
            <span>Agents</span>
          </button>

          <button
            id="nav-tab-projects"
            onClick={() => handleNavClick('search', 'type=project')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'search' && searchTypeParam === 'project'
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <FolderGit2 className="w-4 h-4 text-zinc-300" />
            <span>Projects</span>
          </button>

          <button
            id="nav-tab-companies"
            onClick={() => handleNavClick('companies')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'companies'
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Building2 className="w-4 h-4 text-zinc-300" />
            <span>Companies</span>
          </button>

          <button
            id="nav-tab-compare"
            onClick={() => handleNavClick('compare')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'compare'
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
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
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-zinc-300" />
            <span>Blog</span>
          </button>

          <button
            id="nav-tab-docs"
            onClick={() => handleNavClick('docs')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'docs'
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-zinc-300" />
            <span>Docs</span>
          </button>

          {user?.role === 'admin' && (
            <button
              id="nav-tab-admin"
              onClick={() => handleNavClick('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                currentTab === 'admin'
                  ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-zinc-300" />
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
