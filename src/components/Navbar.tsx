import React, { useState } from 'react';
import {
  Code2,
  BarChart3,
  ShieldCheck,
  Cpu,
  Bot,
  FolderGit2,
  Building2,
  RefreshCw,
  Bookmark,
  BookOpen,
  Menu,
  X,
  Search,
  Database,
  Wrench,
  Sparkles,
  ExternalLink,
  Trophy,
  Flame
} from 'lucide-react';
import { UserUser } from '../types';

interface NavbarProps {
  currentTab: string;
  searchTypeParam?: string;
  onSelectTab: (tab: string, param?: string) => void;
  onOpenSubmitModal?: () => void;
  onOpenAuthModal?: () => void;
  user: UserUser | null;
  onTriggerSync: () => void;
  isSyncing: boolean;
  lastSyncedAt: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  searchTypeParam = 'all',
  onSelectTab,
  user,
  onTriggerSync,
  isSyncing,
  lastSyncedAt
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: string, param?: string) => {
    onSelectTab(tab, param);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md text-slate-800">
      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-3">
        
        {/* Brand Logo */}
        <button
          id="nav-brand-logo"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white p-1.5 shadow-xs group-hover:bg-teal-700 transition-colors flex items-center justify-center font-black">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <div className="flex items-center">
            <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-teal-700 transition-colors">
              OpenSource<span className="text-teal-600">Hub</span>
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1 text-[13px] font-medium text-slate-600">
          <button
            id="nav-tab-home"
            onClick={() => handleNavClick('home')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
              currentTab === 'home'
                ? 'text-teal-700 font-semibold bg-teal-50/80'
                : 'hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            Home
          </button>

          <button
            id="nav-tab-models"
            onClick={() => handleNavClick('search', 'type=model')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
              currentTab === 'search' && searchTypeParam === 'model'
                ? 'text-teal-700 font-semibold bg-teal-50/80'
                : 'hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            AI Models
          </button>

          <button
            id="nav-tab-llms"
            onClick={() => handleNavClick('search', 'LLM')}
            className="px-2.5 py-1.5 rounded-md transition-colors cursor-pointer hover:text-slate-900 hover:bg-slate-100/70"
          >
            LLMs
          </button>

          <button
            id="nav-tab-agents"
            onClick={() => handleNavClick('agents')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
              currentTab === 'agents'
                ? 'text-teal-700 font-semibold bg-teal-50/80'
                : 'hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            Agents
          </button>

          <button
            id="nav-tab-trending"
            onClick={() => handleNavClick('trending')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              currentTab === 'trending'
                ? 'text-teal-700 font-semibold bg-teal-50/80'
                : 'hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
            <span>Trending</span>
          </button>

          <button
            id="nav-tab-mcp"
            onClick={() => handleNavClick('search', 'MCP')}
            className="px-2.5 py-1.5 rounded-md transition-colors cursor-pointer hover:text-slate-900 hover:bg-slate-100/70"
          >
            MCP Servers
          </button>

          <button
            id="nav-tab-datasets"
            onClick={() => handleNavClick('search', 'Dataset')}
            className="px-2.5 py-1.5 rounded-md transition-colors cursor-pointer hover:text-slate-900 hover:bg-slate-100/70"
          >
            Datasets
          </button>

          <button
            id="nav-tab-tools"
            onClick={() => handleNavClick('search', 'Developer Tools')}
            className="px-2.5 py-1.5 rounded-md transition-colors cursor-pointer hover:text-slate-900 hover:bg-slate-100/70"
          >
            Developer Tools
          </button>

          <button
            id="nav-tab-compare"
            onClick={() => handleNavClick('compare')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
              currentTab === 'compare'
                ? 'text-teal-700 font-semibold bg-teal-50/80'
                : 'hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            Compare
          </button>

          <button
            id="nav-tab-benchmarks"
            onClick={() => handleNavClick('benchmarks')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 ${
              currentTab === 'benchmarks'
                ? 'text-teal-700 font-semibold bg-teal-50/80'
                : 'hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>Leaderboard</span>
          </button>

          <button
            id="nav-tab-blog"
            onClick={() => handleNavClick('blog')}
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
              currentTab === 'blog'
                ? 'text-teal-700 font-semibold bg-teal-50/80'
                : 'hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            Blog
          </button>
        </nav>

        {/* Medium Screen Nav Links */}
        <nav className="hidden md:flex xl:hidden items-center gap-1 text-[13px] font-medium text-slate-600">
          <button
            onClick={() => handleNavClick('search', 'type=model')}
            className="px-2 py-1 rounded-md hover:text-slate-900 hover:bg-slate-100/70 cursor-pointer"
          >
            Models
          </button>
          <button
            onClick={() => handleNavClick('benchmarks')}
            className="px-2 py-1 rounded-md hover:text-slate-900 hover:bg-slate-100/70 cursor-pointer flex items-center gap-1"
          >
            <Trophy className="w-3 h-3 text-amber-500" />
            <span>Leaderboard</span>
          </button>
          <button
            onClick={() => handleNavClick('agents')}
            className="px-2 py-1 rounded-md hover:text-slate-900 hover:bg-slate-100/70 cursor-pointer"
          >
            Agents
          </button>
          <button
            onClick={() => handleNavClick('trending')}
            className={`px-2 py-1 rounded-md hover:text-slate-900 hover:bg-slate-100/70 cursor-pointer flex items-center gap-1 ${
              currentTab === 'trending' ? 'text-teal-700 font-semibold bg-teal-50/80' : ''
            }`}
          >
            <Flame className="w-3 h-3 text-amber-500" />
            <span>Trending</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Quick Search trigger */}
          <button
            id="nav-quick-search"
            onClick={() => handleNavClick('search')}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-medium border border-slate-200 transition-all cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <span>Search directory...</span>
            <kbd className="hidden sm:inline text-[10px] bg-white border border-slate-300 text-slate-500 px-1 py-0.2 rounded font-mono shadow-2xs">
              /
            </kbd>
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            id="nav-mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="xl:hidden flex items-center justify-center p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 min-w-[38px] min-h-[38px] cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white p-4 space-y-4 shadow-lg animate-in slide-in-from-top duration-200">
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <button
              onClick={() => handleNavClick('home')}
              className={`p-2.5 rounded-lg border text-left flex items-center gap-2 ${
                currentTab === 'home'
                  ? 'bg-teal-50 border-teal-200 text-teal-800 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>Home</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'type=model')}
              className={`p-2.5 rounded-lg border text-left flex items-center gap-2 ${
                currentTab === 'search' && searchTypeParam === 'model'
                  ? 'bg-teal-50 border-teal-200 text-teal-800 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Cpu className="w-4 h-4 text-teal-600" />
              <span>AI Models</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'LLM')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-left hover:bg-slate-100"
            >
              <span>LLMs</span>
            </button>

            <button
              onClick={() => handleNavClick('agents')}
              className={`p-2.5 rounded-lg border text-left flex items-center gap-2 ${
                currentTab === 'agents'
                  ? 'bg-teal-50 border-teal-200 text-teal-800 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Bot className="w-4 h-4 text-teal-600" />
              <span>Agents</span>
            </button>

            <button
              onClick={() => handleNavClick('trending')}
              className={`p-2.5 rounded-lg border text-left flex items-center gap-2 ${
                currentTab === 'trending'
                  ? 'bg-teal-50 border-teal-200 text-teal-800 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-500" />
              <span>GitHub Trending</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'MCP')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-left hover:bg-slate-100"
            >
              <span>MCP Servers</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'Dataset')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-left hover:bg-slate-100"
            >
              <span>Datasets</span>
            </button>

            <button
              onClick={() => handleNavClick('search', 'Developer Tools')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-left hover:bg-slate-100"
            >
              <span>Developer Tools</span>
            </button>

            <button
              onClick={() => handleNavClick('compare')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-left hover:bg-slate-100"
            >
              <span>Compare</span>
            </button>

            <button
              onClick={() => handleNavClick('benchmarks')}
              className={`p-2.5 rounded-lg border text-left flex items-center gap-2 ${
                currentTab === 'benchmarks'
                  ? 'bg-teal-50 border-teal-200 text-teal-800 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Leaderboard</span>
            </button>

            <button
              onClick={() => handleNavClick('blog')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-left hover:bg-slate-100"
            >
              <span>Blog</span>
            </button>
          </div>

          {user?.role === 'admin' && (
            <div className="pt-2 border-t border-slate-200 flex">
              <button
                onClick={() => handleNavClick('admin')}
                className="w-full py-2.5 px-3 bg-slate-100 border border-slate-200 text-slate-800 rounded-lg text-xs font-medium flex items-center justify-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                <span>Admin Panel</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
