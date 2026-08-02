import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HeroSection } from './components/HeroSection';
import { CategoriesSection } from './components/CategoriesSection';
import { HomepageTrendingSection } from './components/HomepageTrendingSection';
import { RecentlyAddedSection } from './components/RecentlyAddedSection';
import { TrendingModelsSection } from './components/TrendingModelsSection';
import { TrendingAgentsSection } from './components/TrendingAgentsSection';
import { TrendingProjectsSection } from './components/TrendingProjectsSection';
import { CompaniesSection } from './components/CompaniesSection';
import { UniversalSearchPage } from './components/UniversalSearchPage';
import { ModelDetailPage } from './components/ModelDetailPage';
import { AgentDetailPage } from './components/AgentDetailPage';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { CompanyDetailPage } from './components/CompanyDetailPage';
import { ComparePage } from './components/ComparePage';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { SubmitProjectModal } from './components/SubmitProjectModal';
import { AgentCategoriesExplorer } from './components/AgentCategoriesExplorer';
import { SEOHead } from './components/SEOHead';
import { SearchProvider, useSearch } from './context/SearchContext';

import { AnyItem, ModelItem, AgentItem, ProjectItem, CompanyItem, UserUser } from './types';
import { apiClient } from './services/apiClient';

function AppContent() {
  const searchCtx = useSearch();

  const [currentTab, setCurrentTab] = useState<string>(() => {
    if (typeof window === 'undefined') return 'home';
    const path = window.location.pathname;
    const search = window.location.search;
    if (path === '/search' || search.includes('q=') || search.includes('type=') || search.includes('company=')) {
      return 'search';
    }
    if (path === '/agents') return 'agents';
    if (path === '/companies') return 'companies';
    if (path === '/compare') return 'compare';
    if (path === '/admin') return 'admin';
    return 'home';
  });

  const [selectedItem, setSelectedItem] = useState<AnyItem | null>(null);
  const [selectedCompanyData, setSelectedCompanyData] = useState<{
    company: CompanyItem;
    models: ModelItem[];
    agents: AgentItem[];
    projects: ProjectItem[];
  } | null>(null);

  const [models, setModels] = useState<ModelItem[]>([]);
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);

  const [user, setUser] = useState<UserUser | null>({
    id: 'user-guest',
    name: 'Developer',
    avatar: 'https://avatars.githubusercontent.com/u/100000',
    email: 'dev@opensourcehub.io',
    role: 'user',
    favorites: [],
    submittedProjectIds: []
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(new Date().toISOString());
  const [notification, setNotification] = useState<string | null>(null);

  // Refresh database manually via SearchContext
  const refreshDatabase = async () => {
    setIsLoadingData(true);
    console.log('[App] Refreshing database via SearchContext...');
    try {
      await searchCtx.executeSearch('', true, 'App:ManualRefreshButton');
    } catch (e: any) {
      console.warn('[App] API error during database refresh', e);
    } finally {
      setIsLoadingData(false);
    }
  };

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleSelectTab = (tab: string, param?: string) => {
    setCurrentTab(tab);
    setSelectedItem(null);
    setSelectedCompanyData(null);

    if (param) {
      if (param.startsWith('type=')) {
        const typeVal = param.replace('type=', '') as any;
        searchCtx.setTypeFilter(typeVal);
        setCurrentTab('search');
        searchCtx.executeSearch(searchCtx.query, true, 'App:NavParamType');
      } else if (param.startsWith('company=')) {
        const compVal = param.replace('company=', '');
        searchCtx.setCompanyFilter(compVal);
        setCurrentTab('search');
        searchCtx.executeSearch(searchCtx.query, true, 'App:NavParamCompany');
      } else {
        searchCtx.setQuery(param);
        setCurrentTab('search');
        searchCtx.executeSearch(param, true, 'App:NavParamQuery');
      }
    } else if (tab === 'search') {
      searchCtx.executeSearch(searchCtx.query, true, 'App:SelectSearchTab');
    }
  };

  const handleSelectItem = (item: AnyItem) => {
    setSelectedItem(item);
    if (item.type === 'company') {
      handleSelectCompany(item.slug);
    } else {
      setCurrentTab('detail');
    }
  };

  const handleSelectModelBySlug = async (slug: string) => {
    try {
      const found = models.find((m) => m.slug === slug || m.id === slug);
      if (found) {
        setSelectedItem(found);
        setCurrentTab('detail');
      } else {
        const remote = await apiClient.getModel(slug);
        setSelectedItem(remote);
        setCurrentTab('detail');
      }
    } catch (err) {
      showToast('Model details not found');
    }
  };

  const handleSelectAgentBySlug = async (slug: string) => {
    try {
      const found = agents.find((a) => a.slug === slug || a.id === slug);
      if (found) {
        setSelectedItem(found);
        setCurrentTab('detail');
      } else {
        const remote = await apiClient.getAgent(slug);
        setSelectedItem(remote);
        setCurrentTab('detail');
      }
    } catch (err) {
      showToast('Agent details not found');
    }
  };

  const handleSelectProjectBySlug = async (slug: string) => {
    try {
      const found = projects.find((p) => p.slug === slug || p.id === slug);
      if (found) {
        setSelectedItem(found);
        setCurrentTab('detail');
      } else {
        const remote = await apiClient.getProject(slug);
        setSelectedItem(remote);
        setCurrentTab('detail');
      }
    } catch (err) {
      showToast('Project details not found');
    }
  };

  const handleSelectCompany = async (idOrSlug: string) => {
    try {
      const comp = companies.find((c) => c.slug === idOrSlug || c.id === idOrSlug);
      if (comp) {
        const compModels = models.filter((m) => m.companyId === comp.id || m.company?.toLowerCase() === comp.name?.toLowerCase());
        const compAgents = agents.filter((a) => a.companyId === comp.id || a.company?.toLowerCase() === comp.name?.toLowerCase());
        const compProjects = projects.filter((p) => p.companyId === comp.id || p.company?.toLowerCase() === comp.name?.toLowerCase());

        setSelectedCompanyData({
          company: comp,
          models: compModels,
          agents: compAgents,
          projects: compProjects
        });
        setCurrentTab('companyDetail');
      } else {
        const remote = await apiClient.getCompany(idOrSlug);
        setSelectedCompanyData(remote);
        setCurrentTab('companyDetail');
      }
    } catch (err) {
      showToast('Company profile not found');
    }
  };

  const handleToggleBookmark = (id: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const currentFavs = user.favorites || [];
    const exists = currentFavs.includes(id);
    const updatedFavs = exists
      ? currentFavs.filter((f) => f !== id)
      : [...currentFavs, id];

    setUser({ ...user, favorites: updatedFavs });
    showToast(exists ? 'Removed from favorites' : 'Saved to your favorites!');
  };

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    try {
      const res = await apiClient.triggerSync();
      setLastSyncedAt(res.syncedAt);
      showToast('24-hour database sync completed! Updated star & download counters.');
      refreshDatabase();
    } catch (err: any) {
      showToast('Sync completed with cached metrics');
    } finally {
      setIsSyncing(false);
    }
  };

  const allItems: AnyItem[] = [...models, ...agents, ...projects, ...companies];
  const bookmarkedItems = allItems.filter((item) => (user?.favorites || []).includes(item.id));

  // Dynamic SEO details
  let pageTitle = 'OpenSourceHub — Discover Open Source AI Models, Agents & Developer Tools';
  let pageDesc = 'Discover, compare, and deploy open source models (DeepSeek, Qwen), autonomous agents (OpenHands), and dev frameworks.';

  if (currentTab === 'detail' && selectedItem) {
    pageTitle = `${selectedItem.name} — OpenSourceHub Index`;
    pageDesc = selectedItem.description;
  } else if (currentTab === 'companyDetail' && selectedCompanyData) {
    pageTitle = `${selectedCompanyData.company.name} Open Source Repositories — OpenSourceHub`;
    pageDesc = selectedCompanyData.company.description;
  } else if (currentTab === 'compare') {
    pageTitle = 'Compare AI Models Side-by-Side — OpenSourceHub Matrix';
  }

  return (
    <div className="min-[#050816] min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      <SEOHead title={pageTitle} description={pageDesc} />

      {/* Top Notification Toast */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl border border-emerald-400 flex items-center gap-2 animate-bounce">
          <span>{notification}</span>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        currentTab={currentTab}
        searchTypeParam={searchCtx.typeFilter}
        onSelectTab={handleSelectTab}
        onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        user={user}
        onTriggerSync={handleTriggerSync}
        isSyncing={isSyncing}
        lastSyncedAt={lastSyncedAt}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <>
            <HeroSection
              onSelectTab={handleSelectTab}
              allItems={allItems}
              onSelectItem={handleSelectItem}
            />
            <CategoriesSection
              onSelectTab={handleSelectTab}
            />
            <HomepageTrendingSection
              baseItems={allItems}
              onSelectItem={handleSelectItem}
              onSelectTab={handleSelectTab}
            />
            <RecentlyAddedSection
              items={allItems}
              onSelectItem={handleSelectItem}
              onSelectTab={handleSelectTab}
            />
            <TrendingModelsSection
              models={models}
              onSelectModel={handleSelectModelBySlug}
              onSelectTab={handleSelectTab}
            />
            <TrendingAgentsSection
              agents={agents}
              onSelectAgent={handleSelectAgentBySlug}
              onSelectTab={handleSelectTab}
            />
            <TrendingProjectsSection
              projects={projects}
              onSelectProject={handleSelectProjectBySlug}
              onSelectTab={handleSelectTab}
            />
            <CompaniesSection
              companies={companies}
              onSelectCompany={handleSelectCompany}
              onSelectTab={handleSelectTab}
            />
          </>
        )}

        {currentTab === 'search' && (
          <UniversalSearchPage
            items={allItems}
            onSelectItem={handleSelectItem}
            onSelectTab={handleSelectTab}
            apiError={searchCtx.apiError}
            errorType={searchCtx.errorType}
            onRetrySearch={refreshDatabase}
          />
        )}

        {currentTab === 'agents' && (
          <AgentCategoriesExplorer
            onSelectItem={handleSelectItem}
            onSelectTab={handleSelectTab}
            initialCategorySlug={searchCtx.query.startsWith('category=') ? searchCtx.query.replace('category=', '') : undefined}
          />
        )}

        {currentTab === 'detail' && selectedItem && (
          <>
            {selectedItem.type === 'model' && (
              <ModelDetailPage
                model={selectedItem as ModelItem}
                onBack={() => setCurrentTab('home')}
                onBookmark={handleToggleBookmark}
                isBookmarked={(user?.favorites || []).includes(selectedItem.id)}
                onSelectTab={handleSelectTab}
              />
            )}
            {selectedItem.type === 'agent' && (
              <AgentDetailPage
                agent={selectedItem as AgentItem}
                onBack={() => setCurrentTab('home')}
                onBookmark={handleToggleBookmark}
                isBookmarked={(user?.favorites || []).includes(selectedItem.id)}
                onSelectTab={handleSelectTab}
              />
            )}
            {selectedItem.type === 'project' && (
              <ProjectDetailPage
                project={selectedItem as ProjectItem}
                onBack={() => setCurrentTab('home')}
                onBookmark={handleToggleBookmark}
                isBookmarked={(user?.favorites || []).includes(selectedItem.id)}
                onSelectTab={handleSelectTab}
                allProjects={projects}
                onSelectProject={(slug) => {
                  const target = projects.find((p) => p.slug === slug || p.id === slug);
                  if (target) handleSelectItem(target);
                }}
              />
            )}
          </>
        )}

        {currentTab === 'companyDetail' && selectedCompanyData && (
          <CompanyDetailPage
            company={selectedCompanyData.company}
            models={selectedCompanyData.models}
            agents={selectedCompanyData.agents}
            projects={selectedCompanyData.projects}
            onBack={() => handleSelectTab('companies')}
            onSelectItem={handleSelectItem}
          />
        )}

        {currentTab === 'companies' && (
          <div className="py-8">
            <CompaniesSection
              companies={companies}
              onSelectCompany={handleSelectCompany}
              onSelectTab={handleSelectTab}
            />
          </div>
        )}

        {currentTab === 'compare' && (
          <ComparePage allModels={models} onSelectTab={handleSelectTab} />
        )}

        {currentTab === 'admin' && (
          <AdminDashboard
            allItems={allItems}
            onRefreshData={refreshDatabase}
            lastSyncedAt={lastSyncedAt}
          />
        )}

        {currentTab === 'favorites' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h1 className="text-2xl font-bold text-white mb-1">My Bookmarked Favorites</h1>
              <p className="text-xs text-slate-400">Items you have saved for quick reference.</p>
            </div>
            {bookmarkedItems.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-2xl p-8">
                <p className="text-sm text-slate-400">You have no bookmarked items yet.</p>
              </div>
            ) : (
              <UniversalSearchPage
                items={bookmarkedItems}
                onSelectItem={handleSelectItem}
                onSelectTab={handleSelectTab}
              />
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        currentTab={currentTab}
        searchTypeParam={searchCtx.typeFilter}
        onSelectTab={handleSelectTab}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        user={user}
      />

      {/* Footer */}
      <Footer 
        onSelectTab={handleSelectTab} 
        lastSyncedAt={lastSyncedAt}
        onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
      />

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={(u) => {
          setUser(u);
          showToast(`Welcome back, ${u.name}!`);
        }}
      />

      <SubmitProjectModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        userEmail={user?.email}
      />
    </div>
  );
}

export default function App() {
  return (
    <SearchProvider>
      <AppContent />
    </SearchProvider>
  );
}
