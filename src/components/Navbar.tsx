import React, { useState } from 'react';
import {
  Code2,
  Search,
  PlusCircle,
  BarChart3,
  User,
  ShieldCheck,
  Cpu,
  Bot,
  FolderGit2,
  Building2,
  RefreshCw,
  Sparkles,
  Bookmark,
  Menu,
  X
} from 'lucide-react';
import { UserUser } from '../types';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string, param?: string) => void;
  onOpenSubmitModal: () => void;
  onOpenAuthModal: () => void;
  user: UserUser | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onTriggerSync: () => void;
  isSyncing: boolean;
  lastSyncedAt: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenSubmitModal,
  onOpenAuthModal,
  user,
  searchQuery,
  onSearchChange,
  onTriggerSync,
  isSyncing,
  lastSyncedAt
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: string, param?: string) => {
    onSelectTab(tab, param);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          id="nav-brand-logo"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Code2 className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 group-hover:text-cyan-300 transition-colors" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-indigo-300 transition-colors">
                OpenSource<span className="text-indigo-400">Hub</span>
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] sm:text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="hidden sm:inline">Live Data</span>
              </span>
            </div>
          </div>
        </button>

        {/* Search input in desktop navbar */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="nav-search-input"
            type="text"
            placeholder="Search DeepSeek, OpenHands, PyTorch, Lovable..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => {
              if (currentTab !== 'search') onSelectTab('search');
            }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-900/90 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all min-h-[44px]"
          />
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          <button
            id="nav-tab-models"
            onClick={() => handleNavClick('search', 'type=model')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'search' && searchQuery.includes('type=model')
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Cpu className="w-4 h-4 text-violet-400" />
            <span>Models</span>
          </button>

          <button
            id="nav-tab-agents"
            onClick={() => handleNavClick('agents')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'agents'
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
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
              currentTab === 'search' && searchQuery.includes('type=project')
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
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
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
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
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-pink-400" />
            <span>Compare</span>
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
          {/* Sync status button */}
          <button
            id="nav-sync-button"
            onClick={onTriggerSync}
            disabled={isSyncing}
            title="Trigger 24-hour database sync from GitHub & HuggingFace APIs"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer min-h-[44px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : '24h Sync'}</span>
          </button>

          {/* Submit button */}
          <button
            id="nav-submit-button"
            onClick={onOpenSubmitModal}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20 hover:from-indigo-500 hover:to-violet-500 transition-all cursor-pointer min-h-[44px]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit</span>
          </button>

          {/* User profile / login button */}
          {user ? (
            <div className="relative">
              <button
                id="nav-user-profile-button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center justify-center p-1 rounded-full border border-slate-700 hover:border-indigo-500 transition-colors cursor-pointer min-w-[44px] min-h-[44px]"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full bg-slate-800"
                  loading="lazy"
                />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 text-sm text-slate-200">
                  <div className="px-3 py-2 border-b border-slate-800">
                    <p className="font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user.email}</p>

                    <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {user.role.toUpperCase()}
                    </span>
                  </div>

                  <button
                    id="nav-user-menu-favorites"
                    onClick={() => {
                      setShowUserMenu(false);
                      handleNavClick('favorites');
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px]"
                  >
                    <Bookmark className="w-4 h-4 text-indigo-400" />
                    <span>My Favorites ({(user.favorites || []).length})</span>
                  </button>

                  {user.role === 'admin' && (
                    <button
                      id="nav-user-menu-admin"
                      onClick={() => {
                        setShowUserMenu(false);
                        handleNavClick('admin');
                      }}
                      className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer text-amber-300 min-h-[44px]"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}

                  <button
                    id="nav-user-menu-logout"
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenAuthModal();
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-white cursor-pointer min-h-[44px]"
                  >
                    <User className="w-4 h-4" />
                    <span>Switch Account</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              id="nav-login-button"
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-slate-600 transition-colors cursor-pointer min-h-[44px]"
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Sign In</span>
            </button>
          )}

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
          {/* Mobile Full-width Search Bar */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
            <input
              id="mobile-drawer-search-input"
              type="text"
              placeholder="Search DeepSeek, OpenHands, PyTorch..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => {
                if (currentTab !== 'search') onSelectTab('search');
              }}
              className="w-full pl-11 pr-4 py-3 text-base bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[48px]"
            />
          </div>

          {/* Navigation Links */}
          <div className="grid grid-cols-2 gap-2 text-sm font-semibold pt-2">
            <button
              onClick={() => handleNavClick('search', 'type=model')}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left min-h-[48px] ${
                currentTab === 'search' && searchQuery.includes('type=model')
                  ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <Cpu className="w-5 h-5 text-violet-400" />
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
                currentTab === 'search' && searchQuery.includes('type=project')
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
                  ? 'bg-pink-600/20 text-pink-300 border-pink-500/40'
                  : 'bg-slate-900/80 text-slate-200 border-slate-800'
              }`}
            >
              <BarChart3 className="w-5 h-5 text-pink-400" />
              <span>Compare</span>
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

          {/* Sync Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => {
                onTriggerSync();
                setIsMobileMenuOpen(false);
              }}
              disabled={isSyncing}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 min-h-[48px]"
            >
              <RefreshCw className={`w-4 h-4 text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : '24h Sync Database'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
