import React from 'react';
import { BookOpen, Sparkles, TrendingUp, ChevronRight, Eye, Clock, ArrowRight } from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/blogPosts';

interface BlogHomepageSectionProps {
  onSelectTab: (tab: string, param?: string) => void;
  onSelectPostSlug: (slug: string) => void;
}

export const BlogHomepageSection: React.FC<BlogHomepageSectionProps> = ({
  onSelectTab,
  onSelectPostSlug
}) => {
  // Select Most Viewed posts
  const mostViewedPosts = [...BLOG_POSTS]
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  return (
    <section className="py-12 border-t border-slate-800/80 bg-slate-950/60">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Open Source AI Intelligence & Research</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-400" />
              <span>Most Viewed AI Benchmarks & Guides</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Technical comparisons, local LLM benchmarks, and open-source licensing guides read by developers worldwide.
            </p>
          </div>

          <button
            onClick={() => onSelectTab('blog')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-emerald-400 text-xs font-bold transition-all cursor-pointer w-fit"
          >
            <span>Explore All Blog Articles</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Post Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mostViewedPosts.map((post) => (
            <article
              key={post.id}
              onClick={() => {
                onSelectTab('blog');
                onSelectPostSlug(post.slug);
              }}
              className="group bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-lg"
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
                  <span className="text-slate-300 group-hover/auth:text-emerald-300 font-medium truncate max-w-[120px]">{post.author.name}</span>
                </button>

                <div className="flex items-center gap-1 text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform">
                  <span>Read Guide</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};
