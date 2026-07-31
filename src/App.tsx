import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HeroSection } from './components/HeroSection';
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

import { AnyItem, ModelItem, AgentItem, ProjectItem, CompanyItem, UserUser } from './types';
import { INITIAL_USER, INITIAL_MODELS, INITIAL_AGENTS, INITIAL_PROJECTS, INITIAL_COMPANIES } from './data/mockDatabase';
import { apiClient } from './services/apiClient';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchTypeParam, setSearchTypeParam] = useState<string>('all');
  const [searchCompanyParam, setSearchCompanyParam] = useState<string>('');

  const [selectedItem, setSelectedItem] = useState<AnyItem | null>(null);
  const [selectedCompanyData, setSelectedCompanyData] = useState<{
    company: CompanyItem;
    models: ModelItem[];
    agents: AgentItem[];
    projects: ProjectItem[];
  } | null>(null);

  const [models, setModels] = useState<ModelItem[]>(INITIAL_MODELS);
  const [agents, setAgents] = useState<AgentItem[]>(INITIAL_AGENTS);
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [companies, setCompanies] = useState<CompanyItem[]>(INITIAL_COMPANIES);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);

  const [user, setUser] = useState<UserUser | null>(INITIAL_USER);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(new Date().toISOString());
  const [notification, setNotification] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiErrorType, setApiErrorType] = useState<'network' | 'server' | 'api' | null>(null);

  // Fetch initial dataset from backend API
  const refreshDatabase = async () => {
    setIsLoadingData(true);
    console.log('[App] Refreshing database from API...');
    try {
      const res = await apiClient.search({ q: '' });
      console.log(`[App] refreshDatabase received ${res.items?.length || 0} items. Error: ${res.apiError || 'None'}`);

      if (res.apiError) {
        setApiError(res.apiError);
        setApiErrorType(res.errorType || 'api');
      } else {
        setApiError(null);
        setApiErrorType(null);
      }

      if (res.items && res.items.length > 0) {
        const m = res.items.filter((i) => i.type === 'model') as ModelItem[];
        const a = res.items.filter((i) => i.type === 'agent') as AgentItem[];
        const p = res.items.filter((i) => i.type === 'project') as ProjectItem[];
        const c = res.items.filter((i) => i.type === 'company') as CompanyItem[];

        setModels(m);
        setAgents(a);
        setProjects(p);
        setCompanies(c);
      }
      if (res.lastSyncedAt) {
        setLastSyncedAt(res.lastSyncedAt);
      }
    } catch (e: any) {
      console.warn('[App] API error during database refresh', e);
      setApiError(`API Error: ${e?.message || 'Failed to fetch search index from Cloudflare Worker backend.'}`);
      setApiErrorType('network');
      // Fallback to static seeds if server offline
      setModels(INITIAL_MODELS);
      setAgents(INITIAL_AGENTS);
      setProjects(INITIAL_PROJECTS);
      setCompanies(INITIAL_COMPANIES);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    refreshDatabase();
  }, []);

  // Live search triggering effect when searchQuery changes
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const timer = setTimeout(async () => {
      console.log(`[App] Triggering search effect for query: "${searchQuery}"`);
      try {
        const res = await apiClient.search({ q: searchQuery });
        console.log(`[App] Search API returned ${res.items?.length || 0} items for "${searchQuery}". Error: ${res.apiError || 'None'}`);

        if (res.apiError) {
          setApiError(res.apiError);
          setApiErrorType(res.errorType || 'api');
        } else {
          setApiError(null);
          setApiErrorType(null);
        }

        if (res.items && res.items.length > 0) {
          const m = res.items.filter((i) => i.type === 'model') as ModelItem[];
          const a = res.items.filter((i) => i.type === 'agent') as AgentItem[];
          const p = res.items.filter((i) => i.type === 'project') as ProjectItem[];
          const c = res.items.filter((i) => i.type === 'company') as CompanyItem[];

          setModels((prev) => {
            const map = new Map(prev.map((item) => [item.id, item]));
            m.forEach((item) => map.set(item.id, item));
            return Array.from(map.values());
          });
          setAgents((prev) => {
            const map = new Map(prev.map((item) => [item.id, item]));
            a.forEach((item) => map.set(item.id, item));
            return Array.from(map.values());
          });
          setProjects((prev) => {
            const map = new Map(prev.map((item) => [item.id, item]));
            p.forEach((item) => map.set(item.id, item));
            return Array.from(map.values());
          });
          setCompanies((prev) => {
            const map = new Map(prev.map((item) => [item.id, item]));
            c.forEach((item) => map.set(item.id, item));
            return Array.from(map.values());
          });
        }
      } catch (err: any) {
        console.error('[App Search Client Error] Live search query failed:', err);
        setApiError(`Network Error: ${err?.message || 'Failed to connect to Cloudflare Worker API'}`);
        setApiErrorType('network');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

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
        setSearchTypeParam(param.replace('type=', ''));
        setCurrentTab('search');
      } else if (param.startsWith('company=')) {
        setSearchCompanyParam(param.replace('company=', ''));
        setCurrentTab('search');
      } else {
        setSearchQuery(param);
        setCurrentTab('search');
      }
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
        const compModels = models.filter((m) => m.companyId === comp.id || m.company.toLowerCase() === comp.name.toLowerCase());
        const compAgents = agents.filter((a) => a.companyId === comp.id || a.company.toLowerCase() === comp.name.toLowerCase());
        const compProjects = projects.filter((p) => p.companyId === comp.id || p.company.toLowerCase() === comp.name.toLowerCase());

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

    const exists = user.favorites.includes(id);
    const updatedFavs = exists
      ? user.favorites.filter((f) => f !== id)
      : [...user.favorites, id];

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
  const bookmarkedItems = allItems.filter((item) => user?.favorites.includes(item.id));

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
    <div className="min-[#090d16] min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      <SEOHead title={pageTitle} description={pageDesc} />

      {/* Top Notification Toast */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-indigo-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl border border-indigo-400 flex items-center gap-2 animate-bounce">
          <span>{notification}</span>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        user={user}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (currentTab !== 'search') setCurrentTab('search');
        }}
        onTriggerSync={handleTriggerSync}
        isSyncing={isSyncing}
        lastSyncedAt={lastSyncedAt}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <>
            <HeroSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectTab={handleSelectTab}
              trendingTags={['DeepSeek-R1', 'OpenHands', 'Pingora', 'Qwen 2.5', 'Claude Code', 'Lovable', 'PyTorch']}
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
            initialQuery={searchQuery}
            initialType={searchTypeParam}
            initialCompany={searchCompanyParam}
            items={allItems}
            onSelectItem={handleSelectItem}
            onSelectTab={handleSelectTab}
            apiError={apiError}
            errorType={apiErrorType}
            onRetrySearch={refreshDatabase}
          />
        )}

        {currentTab === 'agents' && (
          <AgentCategoriesExplorer
            onSelectItem={handleSelectItem}
            onSelectTab={handleSelectTab}
            initialCategorySlug={searchQuery.startsWith('category=') ? searchQuery.replace('category=', '') : undefined}
          />
        )}

        {currentTab === 'detail' && selectedItem && (
          <>
            {selectedItem.type === 'model' && (
              <ModelDetailPage
                model={selectedItem as ModelItem}
                onBack={() => setCurrentTab('home')}
                onBookmark={handleToggleBookmark}
                isBookmarked={user?.favorites.includes(selectedItem.id) || false}
                onSelectTab={handleSelectTab}
              />
            )}
            {selectedItem.type === 'agent' && (
              <AgentDetailPage
                agent={selectedItem as AgentItem}
                onBack={() => setCurrentTab('home')}
                onBookmark={handleToggleBookmark}
                isBookmarked={user?.favorites.includes(selectedItem.id) || false}
                onSelectTab={handleSelectTab}
              />
            )}
            {selectedItem.type === 'project' && (
              <ProjectDetailPage
                project={selectedItem as ProjectItem}
                onBack={() => setCurrentTab('home')}
                onBookmark={handleToggleBookmark}
                isBookmarked={user?.favorites.includes(selectedItem.id) || false}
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
        searchTypeParam={searchTypeParam}
        onSelectTab={handleSelectTab}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        user={user}
      />

      {/* Footer */}
      <Footer onSelectTab={handleSelectTab} lastSyncedAt={lastSyncedAt} />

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
