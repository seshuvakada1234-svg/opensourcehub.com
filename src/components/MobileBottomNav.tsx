import React from 'react';
import { Home, Search, Cpu, FolderGit2, User, Bookmark, Trophy } from 'lucide-react';
import { UserUser } from '../types';

interface MobileBottomNavProps {
  currentTab: string;
  searchTypeParam: string;
  onSelectTab: (tab: string, param?: string) => void;
  onOpenAuthModal: () => void;
  user: UserUser | null;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  searchTypeParam,
  onSelectTab,
  onOpenAuthModal,
  user
}) => {
  const isHome = currentTab === 'home';
  const isLeaderboard = currentTab === 'leaderboard';
  const isSearchAll = currentTab === 'search' && searchTypeParam === 'all';
  const isModels = currentTab === 'search' && searchTypeParam === 'model';
  const isProjects = currentTab === 'search' && searchTypeParam === 'project';
  const isFavorites = currentTab === 'favorites';

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 border-t border-zinc-800/90 backdrop-blur-md px-2 py-1.5 flex justify-around items-center text-xs font-medium shadow-2xl">
      {/* 🏠 Home */}
      <button
        id="mobile-nav-home"
        onClick={() => onSelectTab('home')}
        className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all min-h-[48px] justify-center cursor-pointer ${
          isHome ? 'text-indigo-400 bg-indigo-500/10 font-bold' : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px]">Home</span>
      </button>

      {/* 🏆 Leaderboard */}
      <button
        id="mobile-nav-leaderboard"
        onClick={() => onSelectTab('leaderboard')}
        className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all min-h-[48px] justify-center cursor-pointer ${
          isLeaderboard ? 'text-amber-400 bg-amber-500/10 font-bold' : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        <Trophy className="w-5 h-5" />
        <span className="text-[10px]">Rankings</span>
      </button>

      {/* 🔍 Search */}
      <button
        id="mobile-nav-search"
        onClick={() => onSelectTab('search')}
        className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all min-h-[48px] justify-center cursor-pointer ${
          isSearchAll ? 'text-indigo-400 bg-indigo-500/10 font-bold' : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        <Search className="w-5 h-5" />
        <span className="text-[10px]">Search</span>
      </button>

      {/* 🤖 Models */}
      <button
        id="mobile-nav-models"
        onClick={() => onSelectTab('search', 'type=model')}
        className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all min-h-[48px] justify-center cursor-pointer ${
          isModels ? 'text-indigo-400 bg-indigo-500/10 font-bold' : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        <Cpu className="w-5 h-5" />
        <span className="text-[10px]">Models</span>
      </button>

      {/* 👤 Profile / Saved */}
      <button
        id="mobile-nav-profile"
        onClick={() => {
          if (user) {
            onSelectTab('favorites');
          } else {
            onOpenAuthModal();
          }
        }}
        className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all min-h-[48px] justify-center cursor-pointer ${
          isFavorites ? 'text-indigo-400 bg-indigo-500/10 font-bold' : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        {user ? (
          <img src={user.avatar} alt={user.name} className="w-5 h-5 rounded-full border border-zinc-700" loading="lazy" />
        ) : (
          <User className="w-5 h-5" />
        )}
        <span className="text-[10px]">{user ? 'Saved' : 'Profile'}</span>
      </button>
    </nav>
  );
};
