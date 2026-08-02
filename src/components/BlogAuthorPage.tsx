import React, { useState, useMemo } from 'react';
import { 
  BookOpen, Sparkles, Eye, Clock, Calendar, Search, Tag, 
  Globe, Github, Twitter, Linkedin, Rss, ArrowLeft, CheckCircle2,
  ChevronRight, Layers, FileText, Share2, Copy, Check
} from 'lucide-react';
import { OPENSOURCEHUB_TEAM_AUTHOR, BLOG_POSTS, BlogPost } from '../data/blogPosts';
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

  // Categories covered by the team
  const categoriesCovered = useMemo(() => {
    const set = new Set<string>();
    BLOG_POSTS.forEach((post) => set.add(post.category));
    return Array.from(set);
  }, []);

  // Total Views across published articles
  const totalViews = useMemo(() => {
    return BLOG_POSTS.reduce((sum, post) => sum + post.views, 0);
  }, []);

  // Filter team articles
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

  // Structured Data Schema for Author Profile Page
  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Organization',
      name: author.name,
      url: author.socials.website,
      logo: 'https://opensourcehub.in/icon.png',
      description: author.bio,
      sameAs: [
        author.socials.github,
        author.socials.twitter,
        author.socials.linkedin
      ]
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://opensourcehub.in/'
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Blog',
          item: 'https://opensourcehub.in/blog'
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: author.name,
          item: 'https://opensourcehub.in/authors/opensourcehub-team'
        }
      ]
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <SEOHead
        title={`${author.name} — Official Editorial & Research Team | OpenSourceHub`}
        description={author.bio}
        keywords="OpenSourceHub Team, AI Research, Open Source AI Models, LLMs, AI Agents, Benchmarks, Tutorials"
        canonicalUrl="https://opensourcehub.in/authors/opensourcehub-team"
        jsonLd={[profileSchema]}
      />

      {/* Top Navigation Bar */}
      <div className="border-b border-slate-800/80 bg-slate-900/50 py-3.5 sticky top-16 z-30 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-slate-400">
            <button
              onClick={onBackToBlog}
              className="flex items-center gap-1 hover:text-emerald-400 transition-colors cursor-pointer shrink-0 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Blog</span>
            </button>
            <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
            <span className="text-slate-400">Authors</span>
            <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
            <span className="text-slate-200 font-semibold">{author.name}</span>
          </nav>

          <button
            onClick={handleCopyProfileLink}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedLink ? 'Copied' : 'Share Profile'}</span>
          </button>
        </div>
      </div>

      {/* Author Profile Header Hero */}
      <div className="relative border-b border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 py-12 overflow-hidden">
        <div className="absolute top-0 right-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            
            {/* Author Identity Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 max-w-4xl">
              <img
                src={author.avatar}
                alt={author.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-emerald-500/40 shadow-2xl bg-slate-900 shrink-0"
              />

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Official OpenSourceHub Account</span>
                  </span>
                  <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium">
                    {author.role}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {author.name}
                </h1>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {author.bio}
                </p>

                {/* Social Links (Official OpenSourceHub links only) */}
                <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                  <a
                    href={author.socials.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-400 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    <span>opensourcehub.in</span>
                  </a>

                  <a
                    href={author.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>

                  <a
                    href={author.socials.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"
                  >
                    <Twitter className="w-3.5 h-3.5 text-cyan-400" />
                    <span>X / Twitter</span>
                  </a>

                  <a
                    href={author.socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-blue-400 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-blue-400" />
                    <span>LinkedIn</span>
                  </a>

                  <a
                    href={author.socials.rss}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-amber-400 transition-colors"
                  >
                    <Rss className="w-3.5 h-3.5 text-amber-400" />
                    <span>RSS Feed</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Author Key Stats */}
            <div className="grid grid-cols-3 gap-3 w-full lg:w-auto shrink-0 bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xl">
              <div className="text-center px-4 py-1 border-r border-slate-800">
                <span className="text-2xl font-black text-emerald-400">{BLOG_POSTS.length}</span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Total Articles</p>
              </div>

              <div className="text-center px-4 py-1 border-r border-slate-800">
                <span className="text-2xl font-black text-cyan-400">{categoriesCovered.length}</span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Categories</p>
              </div>

              <div className="text-center px-4 py-1">
                <span className="text-2xl font-black text-teal-400">{Math.round(totalViews / 1000)}k+</span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Total Readers</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Author Content Section */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">

        {/* Categories Covered Pill Row */}
        <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Categories Covered by {author.name}</span>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                selectedCategory === 'All'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400/40 shadow-lg'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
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
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400/40 shadow-lg'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Published Articles List Header */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold text-white">
                Published Articles by {author.name}
              </h2>
              <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-800">
                {filteredPosts.length}
              </span>
            </div>

            {/* Filter Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team articles..."
                className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60"
              />
            </div>
          </div>

          {/* Articles Grid */}
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800 space-y-3">
              <p className="text-slate-300 font-medium text-sm">No articles match your search or category filter.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onSelectPostSlug(post.slug)}
                  className="group bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold">
                        {post.category}
                      </span>
                      <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-cyan-400" />
                          {post.views.toLocaleString()}
                        </span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-[10px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <img
                        src={author.avatar}
                        alt={author.name}
                        className="w-5 h-5 rounded-full object-cover border border-slate-700"
                      />
                      <span className="text-slate-300 font-semibold text-[11px]">{author.name}</span>
                    </div>

                    <div className="flex items-center gap-1 text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform">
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
