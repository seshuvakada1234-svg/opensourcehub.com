import React from 'react';
import { BookOpen, Sparkles, ChevronRight, Eye, ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';

interface BlogHomepageSectionProps {
  onSelectTab: (tab: string, param?: string) => void;
  onSelectPostSlug: (slug: string) => void;
}

export const BlogHomepageSection: React.FC<BlogHomepageSectionProps> = ({
  onSelectTab,
  onSelectPostSlug
}) => {
  const mostViewedPosts = [...BLOG_POSTS]
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  return (
    <section className="py-10 border-t border-slate-200/90 bg-white">
      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>Open Source AI Intelligence & Research</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-teal-600" />
              <span>Most Viewed AI Benchmarks & Guides</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Technical comparisons, local LLM benchmarks, and open-source licensing guides read by developers worldwide.
            </p>
          </div>

          <button
            onClick={() => onSelectTab('blog')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer w-fit"
          >
            <span>Explore All Articles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Post Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {mostViewedPosts.map((post) => (
            <article
              key={post.id}
              onClick={() => {
                onSelectTab('blog');
                onSelectPostSlug(post.slug);
              }}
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
                  <span className="text-slate-600 group-hover/auth:text-slate-900 font-medium truncate max-w-[120px]">{post.author.name}</span>
                </button>

                <div className="flex items-center gap-1 text-teal-700 font-semibold group-hover:translate-x-0.5 transition-transform">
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
