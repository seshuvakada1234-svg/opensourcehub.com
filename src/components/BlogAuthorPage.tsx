import React, { useState, useMemo } from 'react';
import { 
  BookOpen, Eye, Clock, Search, 
  Globe, Github, Twitter, Linkedin, Rss, ArrowLeft, CheckCircle2,
  ChevronRight, Layers, Copy, Check
} from 'lucide-react';
import { OPENSOURCEHUB_TEAM_AUTHOR, BLOG_POSTS } from '../data/blogPosts';
import { SEOHead } from './SEOHead';

interface BlogAuthorPageProps {
  onSelectPostSlug: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
  onBackToBlog: () => void;
}

export const BlogAuthorPage: React.FC<BlogAuthorPageProps> = ({
  onSelectPostSlug,
  onSelectTab,
  onBackToBlog
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedLink, setCopiedLink] = useState(false);

  const author = OPENSOURCEHUB_TEAM_AUTHOR;

  const categoriesCovered = useMemo(() => {
    const set = new Set<string>();
    BLOG_POSTS.forEach((post) => set.add(post.category));
    return Array.from(set);
  }, []);

  const totalViews = useMemo(() => {
    return BLOG_POSTS.reduce((sum, post) => sum + post.views, 0);
  }, []);

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = post.title.toLowerCase().includes(q);
        const matchesExcerpt = post.excerpt.toLowerCase().includes(q);
        const matchesTags = post.tags.some((t) => t.toLowerCase().includes(q));
        return matchesTitle || matchesExcerpt || matchesTags;
      }
      return true;
    }).sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [selectedCategory, searchQuery]);

  const handleCopyProfileLink = () => {
    navigator.clipboard.writeText('https://opensourcehub.in/authors/opensourcehub-team');
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="min-h-screen text-slate-800 pb-20">
      <SEOHead
        title={`${author.name} — Official Editorial & Research Team | OpenSourceHub`}
        description={author.bio}
        keywords="OpenSourceHub Team, AI Research, Open Source AI Models, LLMs, AI Agents, Benchmarks, Tutorials"
        canonicalUrl="https://opensourcehub.in/authors/opensourcehub-team"
      />

      {/* Top Navigation Bar */}
      <div className="border-b border-slate-200/90 bg-white/95 py-3 sticky top-16 z-30 backdrop-blur-md">
        <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-slate-500">
            <button
              onClick={onBackToBlog}
              className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer shrink-0 font-medium text-teal-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Blog</span>
            </button>
            <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="text-slate-500">Authors</span>
            <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="text-slate-900 font-semibold">{author.name}</span>
          </nav>

          <button
            onClick={handleCopyProfileLink}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedLink ? 'Copied' : 'Share Profile'}</span>
          </button>
        </div>
      </div>

      {/* Author Profile Header Hero */}
      <div className="bg-white border-b border-slate-200/90 py-10">
        <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            
            {/* Author Identity Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 max-w-3xl">
              <img
                src={author.avatar}
                alt={author.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border border-slate-200 shadow-2xs bg-slate-50 shrink-0"
              />

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    <span>Official OpenSourceHub Account</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                    {author.role}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {author.name}
                </h1>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  {author.bio}
                </p>

                {/* Social Links */}
                <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                  <a
                    href={author.socials.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-teal-700 transition-colors"
                  >
                    <Globe className="w-3 h-3 text-teal-600" />
                    <span>opensourcehub.in</span>
                  </a>

                  <a
                    href={author.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    <Github className="w-3 h-3" />
                    <span>GitHub</span>
                  </a>

                  <a
                    href={author.socials.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    <Twitter className="w-3 h-3 text-sky-500" />
                    <span>X / Twitter</span>
                  </a>

                  <a
                    href={author.socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    <Linkedin className="w-3 h-3 text-blue-600" />
                    <span>LinkedIn</span>
                  </a>

                  <a
                    href={author.socials.rss}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    <Rss className="w-3 h-3 text-amber-500" />
                    <span>RSS</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Key Stats */}
            <div className="grid grid-cols-3 gap-2 w-full lg:w-auto shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="text-center px-3 py-1 border-r border-slate-200">
                <span className="text-xl font-bold text-slate-900">{BLOG_POSTS.length}</span>
                <p className="text-[11px] text-slate-500 font-medium">Articles</p>
              </div>

              <div className="text-center px-3 py-1 border-r border-slate-200">
                <span className="text-xl font-bold text-teal-700">{categoriesCovered.length}</span>
                <p className="text-[11px] text-slate-500 font-medium">Categories</p>
              </div>

              <div className="text-center px-3 py-1">
                <span className="text-xl font-bold text-emerald-700">{Math.round(totalViews / 1000)}k+</span>
                <p className="text-[11px] text-slate-500 font-medium">Readers</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Author Content Section */}
      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

        {/* Categories Covered Pill Row */}
        <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5 shadow-2xs">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
            <Layers className="w-3.5 h-3.5 text-teal-600" />
            <span>Categories Covered by {author.name}</span>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
                selectedCategory === 'All'
                  ? 'bg-slate-900 text-white font-semibold border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
            >
              All Categories ({BLOG_POSTS.length})
            </button>

            {categoriesCovered.map((cat) => {
              const count = BLOG_POSTS.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white font-semibold border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Published Articles List Header */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Published Articles by {author.name}
              </h2>
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                {filteredPosts.length}
              </span>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team articles..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
              />
            </div>
          </div>

          {/* Articles Grid */}
          {filteredPosts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200 space-y-2">
              <p className="text-slate-600 text-xs font-medium">No articles match your search or category filter.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-3 py-1.5 bg-slate-900 text-white rounded-md text-xs font-semibold cursor-pointer"
              >
                Clear Search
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
                      <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-slate-400" />
                          {post.views.toLocaleString()}
                        </span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <img
                        src={author.avatar}
                        alt={author.name}
                        className="w-5 h-5 rounded-full object-cover border border-slate-200"
                      />
                      <span className="text-slate-600 font-semibold text-[11px]">{author.name}</span>
                    </div>

                    <div className="flex items-center gap-1 text-teal-700 font-semibold group-hover:translate-x-0.5 transition-transform">
                      <span>Read Guide</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
};
