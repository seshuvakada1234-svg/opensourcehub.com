import React, { useState, useMemo } from 'react';
import { 
  Search, BookOpen, Eye, Clock, Sparkles, 
  Tag, ArrowRight, TrendingUp, ChevronRight, Filter 
} from 'lucide-react';
import { BLOG_POSTS, BLOG_CATEGORIES } from '../data/blogPosts';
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

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    BLOG_POSTS.forEach((post) => {
      post.tags.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, []);

  const mostViewedPosts = useMemo(() => {
    return [...BLOG_POSTS]
      .sort((a, b) => b.views - a.views)
      .slice(0, 3);
  }, []);

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !post.tags.includes(selectedTag)) {
        return false;
      }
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
    <div className="min-h-screen text-slate-800 pb-20">
      <SEOHead
        title="OpenSourceHub Blog & AI Guides | Models, Comparisons & Benchmarks"
        description="Discover comprehensive AI benchmark comparisons, local model deployment tutorials, open-source legal guides, and technical analyses on OpenSourceHub."
        keywords="OpenSourceHub Blog, AI benchmarks, DeepSeek R1 vs Qwen, Ollama vs LM Studio, MIT vs Apache 2.0, Best AI Models 2026, LLMs, AI Agents"
        canonicalUrl="https://opensourcehub.in/blog"
      />

      {/* Hero Header */}
      <div className="bg-white border-b border-slate-200/90 py-8 sm:py-10">
        <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>Open Source AI Intelligence & Research</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                OpenSourceHub Blog & Insights
              </h1>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                In-depth technical comparisons, local LLM deployment guides, open-source AI licensing breakdowns, and architecture deep dives.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0">
              <div className="text-center px-3 border-r border-slate-200">
                <span className="text-lg font-bold text-teal-700">{BLOG_POSTS.length}</span>
                <p className="text-[11px] text-slate-500 font-medium">Articles</p>
              </div>
              <div className="text-center px-3 border-r border-slate-200">
                <span className="text-lg font-bold text-slate-800">{BLOG_CATEGORIES.length - 1}</span>
                <p className="text-[11px] text-slate-500 font-medium">Categories</p>
              </div>
              <div className="text-center px-3">
                <span className="text-lg font-bold text-emerald-700">200k+</span>
                <p className="text-[11px] text-slate-500 font-medium">Readers</p>
              </div>
            </div>
          </div>

          {/* Search Bar & Sort Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-2">
            <div className="relative md:col-span-8">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by keyword, model name (DeepSeek, Llama), or category..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-900 px-2 py-0.5 bg-white border border-slate-200 rounded cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 md:col-span-4 justify-between md:justify-end">
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium shrink-0">
                <Filter className="w-3 h-3 text-slate-400" />
                Sort:
              </span>
              <div className="inline-flex bg-slate-50 p-1 rounded-lg border border-slate-200 text-xs">
                <button
                  onClick={() => setSortBy('latest')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    sortBy === 'latest' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Latest
                </button>
                <button
                  onClick={() => setSortBy('popular')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    sortBy === 'popular' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Popular
                </button>
                <button
                  onClick={() => setSortBy('readTime')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    sortBy === 'readTime' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Deep Read
                </button>
              </div>
            </div>
          </div>

          {/* Categories Pill Navigation Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-2 pb-1 no-scrollbar text-xs">
            <span className="font-semibold text-slate-500 uppercase tracking-wider shrink-0 mr-1 text-[11px]">
              Category:
            </span>
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedTag(null);
                }}
                className={`px-3 py-1 rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        
        {/* Most Viewed Spotlight Section */}
        {!searchQuery && selectedCategory === 'All' && !selectedTag && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800">
                  <TrendingUp className="w-4 h-4 text-teal-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Most Viewed & Trending Articles
                </h2>
              </div>
              <span className="text-xs text-slate-500">Popular with AI Engineers</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {mostViewedPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onSelectPostSlug(post.slug)}
                  className="group bg-white hover:bg-slate-50/50 border border-slate-200/90 hover:border-slate-300 rounded-xl p-5 transition-all cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400 text-[11px]">
                        <Eye className="w-3 h-3 text-slate-400" />
                        {post.views.toLocaleString()} views
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTab('author');
                      }}
                      className="flex items-center gap-2 hover:text-slate-900 transition-colors cursor-pointer group/auth"
                    >
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        className="w-5 h-5 rounded-full object-cover border border-slate-200"
                      />
                      <span className="text-slate-600 group-hover/auth:text-slate-900 font-medium truncate max-w-[130px]">{post.author.name}</span>
                    </button>

                    <div className="flex items-center gap-1 text-teal-700 font-semibold group-hover:translate-x-0.5 transition-transform">
                      <span>Read Guide</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Selected Tag Banner */}
        {selectedTag && (
          <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl shadow-2xs">
            <div className="flex items-center gap-2 text-xs">
              <Tag className="w-3.5 h-3.5 text-teal-600" />
              <span className="text-slate-500">Filtering by Tag:</span>
              <span className="font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">#{selectedTag}</span>
            </div>
            <button
              onClick={() => setSelectedTag(null)}
              className="text-xs text-teal-700 hover:underline cursor-pointer font-medium"
            >
              Show all articles
            </button>
          </div>
        )}

        {/* Articles List Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>
                {selectedCategory === 'All' ? 'All Articles & Guides' : `${selectedCategory} Articles`}
              </span>
              <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                {filteredPosts.length}
              </span>
            </h2>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200 space-y-3">
              <p className="text-slate-600 font-medium text-xs">No articles found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedTag(null);
                }}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onSelectPostSlug(post.slug)}
                  className="group bg-white hover:bg-slate-50/50 border border-slate-200/90 hover:border-slate-300 rounded-xl p-5 transition-all cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]">
                        {post.category}
                      </span>
                      <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {post.readTime}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-slate-400" />
                          {post.views > 1000 ? `${(post.views / 1000).toFixed(1)}k` : post.views}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>

                    {/* Tag Pills */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <button
                          key={tag}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTag(tag);
                          }}
                          className="text-[10px] bg-slate-50 hover:bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 transition-colors cursor-pointer"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTab('author');
                      }}
                      className="flex items-center gap-2 hover:text-slate-900 transition-colors cursor-pointer group/auth"
                    >
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        className="w-5 h-5 rounded-full object-cover border border-slate-200"
                      />
                      <span className="text-slate-600 text-[11px] font-medium group-hover/auth:text-slate-900">{post.author.name}</span>
                    </button>

                    <span className="text-[11px] text-slate-400">
                      {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Tags Cloud Footer Explorer */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 shadow-2xs">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
            <Tag className="w-3.5 h-3.5 text-teal-600" />
            <span>Popular AI Keywords & Search Topics</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                className={`text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer border ${
                  selectedTag === tag
                    ? 'bg-slate-900 text-white font-semibold border-slate-900'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 border-slate-200'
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
