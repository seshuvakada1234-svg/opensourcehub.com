import React, { useState, useMemo } from 'react';
import { 
  Search, BookOpen, Eye, Clock, Calendar, Filter, Sparkles, 
  Tag, User, ArrowRight, TrendingUp, Layers, ChevronRight 
} from 'lucide-react';
import { BLOG_POSTS, BLOG_CATEGORIES, BlogPost } from '../data/blogPosts';
import { SEOHead } from './SEOHead';

interface BlogListPageProps {
  onSelectPostSlug: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
}

export const BlogListPage: React.FC<BlogListPageProps> = ({
  onSelectPostSlug,
  onSelectTab
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'readTime'>('latest');

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    BLOG_POSTS.forEach((post) => {
      post.tags.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, []);

  // Most Viewed Posts
  const mostViewedPosts = useMemo(() => {
    return [...BLOG_POSTS]
      .sort((a, b) => b.views - a.views)
      .slice(0, 3);
  }, []);

  // Filter & Sort Posts
  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      // Category match
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }

      // Tag match
      if (selectedTag && !post.tags.includes(selectedTag)) {
        return false;
      }

      // Search Query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = post.title.toLowerCase().includes(q);
        const matchesExcerpt = post.excerpt.toLowerCase().includes(q);
        const matchesAuthor = post.author.name.toLowerCase().includes(q);
        const matchesTags = post.tags.some((t) => t.toLowerCase().includes(q));
        return matchesTitle || matchesExcerpt || matchesAuthor || matchesTags;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'popular') return b.views - a.views;
      if (sortBy === 'readTime') return parseInt(b.readTime) - parseInt(a.readTime);
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
  }, [selectedCategory, selectedTag, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <SEOHead
        title="OpenSourceHub Blog & AI Guides | Models, Comparisons & Benchmarks"
        description="Discover comprehensive AI benchmark comparisons, local model deployment tutorials, open-source legal guides, and technical analyses on OpenSourceHub."
        keywords="OpenSourceHub Blog, AI benchmarks, DeepSeek R1 vs Qwen, Ollama vs LM Studio, MIT vs Apache 2.0, Best AI Models 2026, LLMs, AI Agents"
        canonicalUrl="https://opensourcehub.in/blog"
      />

      {/* Hero Header */}
      <div className="relative border-b border-slate-800/80 bg-gradient-to-b from-slate-900/90 via-slate-950 to-slate-950 pt-10 pb-12 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open Source AI Intelligence & Research</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                OpenSourceHub <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Blog & Insights</span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                In-depth technical comparisons, local LLM deployment guides, open-source AI licensing breakdowns, and architecture deep dives for developers and AI researchers.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center gap-4 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800/90 shrink-0">
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-xl font-bold text-emerald-400">{BLOG_POSTS.length}</span>
                <p className="text-[11px] text-slate-400 font-medium">Articles</p>
              </div>
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-xl font-bold text-cyan-400">{BLOG_CATEGORIES.length - 1}</span>
                <p className="text-[11px] text-slate-400 font-medium">Categories</p>
              </div>
              <div className="text-center px-3">
                <span className="text-xl font-bold text-teal-400">200k+</span>
                <p className="text-[11px] text-slate-400 font-medium">Monthly Readers</p>
              </div>
            </div>
          </div>

          {/* Search Bar & Sort Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="relative md:col-span-8">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by keyword, model name (DeepSeek, Llama), or category..."
                className="w-full pl-11 pr-4 py-3 bg-slate-900/90 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/60 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-800 rounded-lg cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 md:col-span-4 justify-between md:justify-end">
              <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium shrink-0">
                <Filter className="w-3.5 h-3.5 text-teal-400" />
                Sort:
              </span>
              <div className="inline-flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  onClick={() => setSortBy('latest')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    sortBy === 'latest' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Latest
                </button>
                <button
                  onClick={() => setSortBy('popular')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    sortBy === 'popular' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Most Viewed
                </button>
                <button
                  onClick={() => setSortBy('readTime')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    sortBy === 'readTime' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Deep Read
                </button>
              </div>
            </div>
          </div>

          {/* Categories Pill Navigation Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pt-5 pb-1 scrollbar-none">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
              Category:
            </span>
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedTag(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400/40 shadow-lg shadow-emerald-600/20'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-12">
        
        {/* Most Viewed Spotlight Section (If no active specific search) */}
        {!searchQuery && selectedCategory === 'All' && !selectedTag && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  Most Viewed & Trending Articles
                </h2>
              </div>
              <span className="text-xs text-slate-400 font-mono">Popular with AI Engineers</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {mostViewedPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onSelectPostSlug(post.slug)}
                  className="group relative bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400 text-[11px]">
                        <Eye className="w-3 h-3 text-cyan-400" />
                        {post.views.toLocaleString()} views
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTab('author');
                      }}
                      className="flex items-center gap-2 hover:text-emerald-300 transition-colors cursor-pointer group/auth"
                    >
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        className="w-5 h-5 rounded-full object-cover border border-slate-700 group-hover/auth:border-emerald-400"
                      />
                      <span className="text-slate-300 group-hover/auth:text-emerald-300 font-medium truncate max-w-[130px]">{post.author.name}</span>
                    </button>

                    <div className="flex items-center gap-1 text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform">
                      <span>Read Guide</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Selected Tag Active Filter Banner */}
        {selectedTag && (
          <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-2 text-xs">
              <Tag className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400">Filtering by Tag:</span>
              <span className="font-bold text-white bg-slate-800 px-2.5 py-0.5 rounded-md">{selectedTag}</span>
            </div>
            <button
              onClick={() => setSelectedTag(null)}
              className="text-xs text-emerald-400 hover:underline cursor-pointer"
            >
              Show all articles
            </button>
          </div>
        )}

        {/* Articles List Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-teal-400" />
              <span>
                {selectedCategory === 'All' ? 'All Articles & Guides' : `${selectedCategory} Articles`}
              </span>
              <span className="text-xs font-normal text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                {filteredPosts.length}
              </span>
            </h2>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800 space-y-3">
              <p className="text-slate-300 font-medium text-sm">No articles found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedTag(null);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onSelectPostSlug(post.slug)}
                  className="group bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-medium">
                        {post.category}
                      </span>
                      <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {post.readTime}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-cyan-400" />
                          {post.views > 1000 ? `${(post.views / 1000).toFixed(1)}k` : post.views}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>

                    {/* Tag Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <button
                          key={tag}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTag(tag);
                          }}
                          className="text-[10px] bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded-md border border-slate-800/80 transition-colors"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTab('author');
                      }}
                      className="flex items-center gap-2 hover:text-emerald-300 transition-colors cursor-pointer group/auth"
                    >
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        className="w-5 h-5 rounded-full object-cover border border-slate-700 group-hover/auth:border-emerald-400"
                      />
                      <span className="text-slate-300 text-[11px] font-medium group-hover/auth:text-emerald-300">{post.author.name}</span>
                    </button>

                    <span className="text-[11px] text-slate-500">
                      {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Tags Cloud Footer Explorer */}
        <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Tag className="w-4 h-4 text-emerald-400" />
            <span>Popular AI Keywords & Search Topics</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                className={`text-xs px-3 py-1 rounded-lg transition-colors cursor-pointer border ${
                  selectedTag === tag
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-white border-slate-800'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};
