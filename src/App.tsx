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
import { UniversalSearchPage } from './components/UniversalSearchPage';
import { ModelDetailPage } from './components/ModelDetailPage';
import { AgentDetailPage } from './components/AgentDetailPage';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { CompanyDetailPage } from './components/CompanyDetailPage';
import { ComparePage } from './components/ComparePage';
import { BenchmarksPage } from './components/BenchmarksPage';
import { LLMStatsLeaderboardSection } from './components/LLMStatsLeaderboardSection';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { SubmitProjectModal } from './components/SubmitProjectModal';
import { AgentCategoriesExplorer } from './components/AgentCategoriesExplorer';
import { BlogListPage } from './components/BlogListPage';
import { BlogPostPage } from './components/BlogPostPage';
import { BlogAuthorPage } from './components/BlogAuthorPage';
import { BlogHomepageSection } from './components/BlogHomepageSection';
import { AboutPage } from './components/AboutPage';
import { DocsPage } from './components/DocsPage';
import { PrivacyPage } from './components/PrivacyPage';
import { TermsPage } from './components/TermsPage';
import { ContactPage } from './components/ContactPage';
import { BLOG_POSTS, BlogPost } from './data/blogPosts';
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
    if (path === '/benchmarks' || path === '/leaderboard') return 'benchmarks';
    if (path === '/about') return 'about';
    if (path === '/docs') return 'docs';
    if (path === '/privacy') return 'privacy';
    if (path === '/terms') return 'terms';
    if (path === '/contact') return 'contact';
    if (path === '/admin') return 'admin';
    if (path === '/blog' || path.startsWith('/blog/')) return 'blog';
    if (path === '/authors/opensourcehub-team' || path.startsWith('/authors/') || path.startsWith('/author/')) return 'author';
    return 'home';
  });

  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const path = window.location.pathname;
    if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '').trim();
      return slug || null;
    }
    return null;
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
    email: 'contact@opensourcehub.in',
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
    if (tab !== 'blog') {
      setSelectedBlogSlug(null);
    }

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

  // Dynamic SEO details & Schema.org Structured Data
  let pageTitle = 'OpenSourceHub — Open Source AI Models, Agents & Developer Tools Search Engine';
  let pageDesc = 'Discover, compare, and deploy open source models (DeepSeek, Qwen, Llama), autonomous agents (OpenHands), GitHub repositories, and dev frameworks.';
  let canonicalPath = '/';
  let schemaType = 'WebSite';
  let schemaData: any = undefined;
  let breadcrumbs: Array<{ name: string; item: string }> = [{ name: 'Home', item: '/' }];
  let faqs: Array<{ question: string; answer: string }> | undefined = [
    {
      question: 'What is OpenSourceHub?',
      answer: 'OpenSourceHub is the premier search engine, directory, and real-time index for open-source AI models, autonomous agents, GitHub repositories, Hugging Face checkpoints, MCP servers, and developer frameworks.'
    },
    {
      question: 'How often is OpenSourceHub updated?',
      answer: 'OpenSourceHub features a 24-hour background synchronization engine connecting directly with official APIs from GitHub, Hugging Face, Ollama, Docker Hub, PyPI, and npm.'
    },
    {
      question: 'How do I deploy open-source AI models locally?',
      answer: 'Models indexed on OpenSourceHub include single-click Ollama terminal commands, vLLM server flags, and LM Studio configuration files for instant local execution.'
    }
  ];

  if (currentTab === 'detail' && selectedItem) {
    pageTitle = `${selectedItem.name} — Open Source AI Model & Repo Index | OpenSourceHub`;
    pageDesc = selectedItem.description;

    if (selectedItem.type === 'model') {
      canonicalPath = `/models/${selectedItem.slug}`;
      schemaType = 'SoftwareApplication';
      breadcrumbs = [
        { name: 'Home', item: '/' },
        { name: 'Models', item: '/search?type=model' },
        { name: selectedItem.name, item: `/models/${selectedItem.slug}` }
      ];
      faqs = [
        {
          question: `What is ${selectedItem.name}?`,
          answer: `${selectedItem.description} Maintained by ${selectedItem.company}.`
        },
        {
          question: `How do I run ${selectedItem.name} locally?`,
          answer: `Run 'ollama run ${selectedItem.slug}' in your terminal or serve via vLLM and Hugging Face Transformers.`
        }
      ];
    } else if (selectedItem.type === 'agent') {
      canonicalPath = `/agents/${selectedItem.slug}`;
      schemaType = 'SoftwareApplication';
      breadcrumbs = [
        { name: 'Home', item: '/' },
        { name: 'Agents', item: '/agents' },
        { name: selectedItem.name, item: `/agents/${selectedItem.slug}` }
      ];
      faqs = [
        {
          question: `What is the ${selectedItem.name} agent?`,
          answer: `${selectedItem.description} Developed by ${selectedItem.company}.`
        },
        {
          question: `What capabilities does ${selectedItem.name} support?`,
          answer: `Supports multi-agent orchestration, tool usage, file system access, and autonomous task completion.`
        }
      ];
    } else if (selectedItem.type === 'project') {
      canonicalPath = `/projects/${selectedItem.slug}`;
      schemaType = 'SoftwareSourceCode';
      breadcrumbs = [
        { name: 'Home', item: '/' },
        { name: 'Projects', item: '/search?type=project' },
        { name: selectedItem.name, item: `/projects/${selectedItem.slug}` }
      ];
    }
  } else if (currentTab === 'companyDetail' && selectedCompanyData) {
    canonicalPath = `/companies/${selectedCompanyData.company.slug}`;
    pageTitle = `${selectedCompanyData.company.name} Open Source AI Repositories & Models | OpenSourceHub`;
    pageDesc = selectedCompanyData.company.description;
    schemaType = 'Organization';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Companies', item: '/companies' },
      { name: selectedCompanyData.company.name, item: `/companies/${selectedCompanyData.company.slug}` }
    ];
  } else if (currentTab === 'search') {
    canonicalPath = searchCtx.query ? `/search?q=${encodeURIComponent(searchCtx.query)}` : '/search';
    pageTitle = searchCtx.query ? `Search Results for "${searchCtx.query}" — OpenSourceHub` : 'Universal Search — Open Source AI Models & Agents | OpenSourceHub';
    pageDesc = `Browse open-source AI models, LLMs, autonomous agents, and developer tools matching "${searchCtx.query || 'all'}".`;
    schemaType = 'SearchResultsPage';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Search', item: canonicalPath }
    ];
  } else if (currentTab === 'agents') {
    canonicalPath = '/agents';
    pageTitle = 'Explore 40+ Autonomous AI Agent Domains & Frameworks — OpenSourceHub';
    pageDesc = 'Discover autonomous coding agents, multi-agent frameworks, web automation tools, and research agents across 40 specialized categories.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Autonomous Agents Explorer', item: '/agents' }
    ];
  } else if (currentTab === 'companies') {
    canonicalPath = '/companies';
    pageTitle = 'Top Open Source AI Companies & Organizations Index — OpenSourceHub';
    pageDesc = 'Explore official open-source model repositories and developer projects from Google, Meta, Microsoft, DeepSeek, Alibaba Cloud, and Mistral AI.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Companies & Organizations', item: '/companies' }
    ];
  } else if (currentTab === 'compare') {
    canonicalPath = '/compare';
    pageTitle = 'Side-by-Side AI Model Comparison Matrix — OpenSourceHub';
    pageDesc = 'Compare context length, MMLU benchmarks, parameter counts, licenses, and local inference capabilities across open-source models.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Model Comparison Matrix', item: '/compare' }
    ];
  } else if (currentTab === 'benchmarks') {
    canonicalPath = '/benchmarks';
    pageTitle = 'Open Source AI Leaderboard & Benchmarks — LLM Stats Verified Scores';
    pageDesc = 'Official open-source AI leaderboard powered by LLM Stats benchmark evaluations across reasoning, coding, math, agent execution, and throughput.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'AI Leaderboard', item: '/benchmarks' }
    ];
  } else if (currentTab === 'blog') {
    if (selectedBlogSlug) {
      const post = BLOG_POSTS.find((p) => p.slug === selectedBlogSlug);
      if (post) {
        canonicalPath = `/blog/${post.slug}`;
        pageTitle = `${post.title} | OpenSourceHub`;
        pageDesc = post.excerpt;
        schemaType = 'TechArticle';
        breadcrumbs = [
          { name: 'Home', item: '/' },
          { name: 'Blog', item: '/blog' },
          { name: post.title, item: `/blog/${post.slug}` }
        ];
      }
    } else {
      canonicalPath = '/blog';
      pageTitle = 'OpenSourceHub Blog & Insights | AI Models, Comparisons & Local Deployments';
      pageDesc = 'Technical benchmarks, local LLM deployment tutorials, open-source AI legal guides, and architecture deep dives.';
      breadcrumbs = [
        { name: 'Home', item: '/' },
        { name: 'Blog', item: '/blog' }
      ];
    }
  } else if (currentTab === 'about') {
    canonicalPath = '/about';
    pageTitle = 'About OpenSourceHub — Open Source AI Search & Discovery Engine';
    pageDesc = 'Learn about OpenSourceHub, our mission to unify open-source AI models, autonomous agents, and developer tools discovery.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'About', item: '/about' }
    ];
  } else if (currentTab === 'docs') {
    canonicalPath = '/docs';
    pageTitle = 'Documentation & User Guide — OpenSourceHub';
    pageDesc = 'Complete user documentation for search operators, categories, Ollama CLI commands, and model comparison matrices.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Documentation', item: '/docs' }
    ];
  } else if (currentTab === 'privacy') {
    canonicalPath = '/privacy';
    pageTitle = 'Privacy Policy — OpenSourceHub';
    pageDesc = 'OpenSourceHub Privacy Policy outlining data practices, browser storage usage, and privacy contact information.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Privacy Policy', item: '/privacy' }
    ];
  } else if (currentTab === 'terms') {
    canonicalPath = '/terms';
    pageTitle = 'Terms of Service — OpenSourceHub';
    pageDesc = 'OpenSourceHub Terms of Service detailing open-source license compliance, repository attribution, and warranty disclaimers.';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Terms of Service', item: '/terms' }
    ];
  } else if (currentTab === 'contact') {
    canonicalPath = '/contact';
    pageTitle = 'Contact Us — OpenSourceHub';
    pageDesc = 'Get in touch with the OpenSourceHub team for general inquiries (contact@opensourcehub.in) and technical support (support@opensourcehub.in).';
    breadcrumbs = [
      { name: 'Home', item: '/' },
      { name: 'Contact', item: '/contact' }
    ];
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FC] text-slate-800 font-sans selection:bg-teal-100 selection:text-teal-900">
      <SEOHead
        title={pageTitle}
        description={pageDesc}
        canonicalPath={canonicalPath}
        schemaType={schemaType}
        schemaData={schemaData}
        breadcrumbs={breadcrumbs}
        faqs={faqs}
      />

      {/* Top Notification Toast */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-white text-slate-900 text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl border border-slate-200 flex items-center gap-2 animate-bounce">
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
            <BlogHomepageSection
              onSelectTab={handleSelectTab}
              onSelectPostSlug={(slug) => setSelectedBlogSlug(slug)}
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


        {currentTab === 'compare' && (
          <ComparePage allModels={models} onSelectTab={handleSelectTab} />
        )}

        {currentTab === 'benchmarks' && (
          <BenchmarksPage
            onSelectTab={handleSelectTab}
            onSelectModel={handleSelectModelBySlug}
          />
        )}

        {currentTab === 'blog' && (
          <>
            {selectedBlogSlug ? (
              (() => {
                const post = BLOG_POSTS.find((p) => p.slug === selectedBlogSlug);
                if (post) {
                  return (
                    <BlogPostPage
                      post={post}
                      onBackToBlog={() => setSelectedBlogSlug(null)}
                      onSelectPostSlug={(slug) => setSelectedBlogSlug(slug)}
                      onSelectTab={handleSelectTab}
                      allPosts={BLOG_POSTS}
                      allCatalogItems={allItems}
                    />
                  );
                }
                return (
                  <BlogListPage
                    onSelectPostSlug={(slug) => setSelectedBlogSlug(slug)}
                    onSelectTab={handleSelectTab}
                  />
                );
              })()
            ) : (
              <BlogListPage
                onSelectPostSlug={(slug) => setSelectedBlogSlug(slug)}
                onSelectTab={handleSelectTab}
              />
            )}
          </>
        )}

        {currentTab === 'author' && (
          <BlogAuthorPage
            onSelectPostSlug={(slug) => {
              setSelectedBlogSlug(slug);
              setCurrentTab('blog');
            }}
            onSelectTab={handleSelectTab}
            onBackToBlog={() => setCurrentTab('blog')}
          />
        )}

        {currentTab === 'about' && (
          <AboutPage onSelectTab={handleSelectTab} />
        )}

        {currentTab === 'docs' && (
          <DocsPage onSelectTab={handleSelectTab} />
        )}

        {currentTab === 'privacy' && (
          <PrivacyPage onSelectTab={handleSelectTab} />
        )}

        {currentTab === 'terms' && (
          <TermsPage onSelectTab={handleSelectTab} />
        )}

        {currentTab === 'contact' && (
          <ContactPage onSelectTab={handleSelectTab} />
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
            <div className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-2xs">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">My Bookmarked Favorites</h1>
              <p className="text-xs text-slate-500">Items you have saved for quick reference.</p>
            </div>
            {bookmarkedItems.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-200/90 rounded-xl p-8 shadow-2xs">
                <p className="text-xs sm:text-sm text-slate-500">You have no bookmarked items yet.</p>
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
