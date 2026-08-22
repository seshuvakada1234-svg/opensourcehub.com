import React from 'react';
import { Home, Search, Cpu, FolderGit2, User } from 'lucide-react';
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
  const isSearchAll = currentTab === 'search' && searchTypeParam === 'all';
  const isModels = currentTab === 'search' && searchTypeParam === 'model';
  const isProjects = currentTab === 'search' && searchTypeParam === 'project';
  const isFavorites = currentTab === 'favorites';

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-slate-200 backdrop-blur-md px-2 py-1.5 flex justify-around items-center text-xs font-medium shadow-md">
      {/* 🏠 Home */}
      <button
        id="mobile-nav-home"
        onClick={() => onSelectTab('home')}
        className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-lg transition-colors min-h-[44px] justify-center cursor-pointer ${
          isHome ? 'text-teal-700 bg-teal-50 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <Home className="w-4 h-4" />
        <span className="text-[10px]">Home</span>
      </button>

      {/* 🔍 Search */}
      <button
        id="mobile-nav-search"
        onClick={() => onSelectTab('search')}
        className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-lg transition-colors min-h-[44px] justify-center cursor-pointer ${
          isSearchAll ? 'text-teal-700 bg-teal-50 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <Search className="w-4 h-4" />
        <span className="text-[10px]">Search</span>
      </button>

      {/* 🤖 Models */}
      <button
        id="mobile-nav-models"
        onClick={() => onSelectTab('search', 'type=model')}
        className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-lg transition-colors min-h-[44px] justify-center cursor-pointer ${
          isModels ? 'text-teal-700 bg-teal-50 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <Cpu className="w-4 h-4" />
        <span className="text-[10px]">Models</span>
      </button>

      {/* 📁 Projects */}
      <button
        id="mobile-nav-projects"
        onClick={() => onSelectTab('search', 'type=project')}
        className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-lg transition-colors min-h-[44px] justify-center cursor-pointer ${
          isProjects ? 'text-teal-700 bg-teal-50 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        <FolderGit2 className="w-4 h-4" />
        <span className="text-[10px]">Projects</span>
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
        className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-lg transition-colors min-h-[44px] justify-center cursor-pointer ${
          isFavorites ? 'text-teal-700 bg-teal-50 font-bold' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        {user ? (
          <img src={user.avatar} alt={user.name} className="w-4 h-4 rounded-full border border-slate-200" loading="lazy" />
        ) : (
          <User className="w-4 h-4" />
        )}
        <span className="text-[10px]">{user ? 'Saved' : 'Profile'}</span>
      </button>
    </nav>
  );
};
