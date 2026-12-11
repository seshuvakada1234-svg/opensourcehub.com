import React, { useState } from 'react';
import { 
  Clock, Eye, ArrowLeft, Copy, Check, Twitter, 
  Linkedin, BookOpen, HelpCircle, ChevronRight, Sparkles, ExternalLink,
  Cpu, ThumbsUp, Share2
} from 'lucide-react';
import { BlogPost } from '../data/blogPosts';
import { MarkdownRenderer } from './MarkdownRenderer';
import { SEOHead } from './SEOHead';
import { AnyItem } from '../types';

interface BlogPostPageProps {
  post: BlogPost;
  onBackToBlog: () => void;
  onSelectPostSlug: (slug: string) => void;
  onSelectTab: (tab: string, param?: string) => void;
  allPosts: BlogPost[];
  allCatalogItems?: AnyItem[];
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({
  post,
  onBackToBlog,
  onSelectPostSlug,
  onSelectTab,
  allPosts,
  allCatalogItems = []
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [userLiked, setUserLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(142);

  const currentUrl = `https://opensourcehub.in/blog/${post.slug}`;

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const relatedPosts = allPosts.filter(
    (p) => p.slug !== post.slug && (post.relatedPostSlugs.includes(p.slug) || p.category === post.category)
  ).slice(0, 3);

  const relatedItems = allCatalogItems.filter(
    (item) =>
      post.relatedItemSlugs?.includes(item.slug) ||
      post.relatedItemSlugs?.includes(item.id) ||
      post.tags.some((t) => item.name.toLowerCase().includes(t.toLowerCase()))
  ).slice(0, 4);

  return (
    <div className="min-h-screen text-slate-800 pb-20">
      <SEOHead
        title={`${post.title} | OpenSourceHub`}
        description={post.excerpt}
        keywords={post.tags.join(', ')}
        canonicalPath={`/blog/${post.slug}`}
        ogType="article"
        publishedTime={post.publishedAt}
        modifiedTime={post.updatedAt || post.publishedAt}
      />

      {/* Top Breadcrumb Navigation & Action Bar */}
      <div className="border-b border-slate-200/90 bg-white/95 py-3 sticky top-16 z-30 backdrop-blur-md">
        <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-slate-500 overflow-x-auto">
            <button
              onClick={onBackToBlog}
              className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer shrink-0 font-medium text-teal-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Blog</span>
            </button>
            <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="text-slate-500 shrink-0">{post.category}</span>
            <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="text-slate-900 font-semibold truncate max-w-[250px] sm:max-w-[400px]">
              {post.title}
            </span>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyShareLink}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Article Header */}
        <header className="max-w-4xl space-y-3.5 mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 font-semibold text-[11px]">
              {post.category}
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1 text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {post.readTime}
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1 text-slate-500">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              {post.views.toLocaleString()} views
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 leading-tight tracking-tight">
            {post.title}
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed border-l-2 border-teal-600 pl-4 py-1">
            {post.excerpt}
          </p>

          {/* Author & Metadata Bar */}
          <div className="pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 text-xs">
            <button
              onClick={() => onSelectTab('author')}
              className="flex items-center gap-3 text-left group cursor-pointer hover:opacity-90 transition-opacity"
            >
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-2xs group-hover:border-teal-500"
              />
              <div>
                <p className="font-bold text-slate-900 text-xs group-hover:text-teal-700 transition-colors">{post.author.name}</p>
                <p className="text-slate-500 text-[11px]">{post.author.role}</p>
              </div>
            </button>

            <div className="flex items-center gap-4 text-slate-500 text-[11px]">
              <div>
                <span className="block text-slate-400 uppercase text-[10px]">Published:</span>
                <span className="text-slate-700 font-semibold">{post.publishedAt}</span>
              </div>
              <div>
                <span className="block text-slate-400 uppercase text-[10px]">Last Updated:</span>
                <span className="text-slate-900 font-semibold">{post.updatedAt}</span>
              </div>
            </div>
          </div>
        </header>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Article Content Column */}
          <main className="lg:col-span-8 space-y-8">
            
            {/* Render Article Markdown Body */}
            <article className="prose prose-slate max-w-none bg-white p-6 sm:p-8 rounded-xl border border-slate-200/90 shadow-2xs">
              <MarkdownRenderer content={post.content} />
            </article>

            {/* Author Bio Footer Box */}
            <div 
              onClick={() => onSelectTab('author')}
              className="p-5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl flex flex-col sm:flex-row items-start sm:items-center gap-4 cursor-pointer group transition-all shadow-2xs"
            >
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-12 h-12 rounded-full object-cover border border-slate-200 group-hover:border-teal-500 shrink-0"
              />
              <div className="space-y-1">
                <p className="text-[10px] text-teal-700 uppercase font-semibold tracking-wider">Written By</p>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">{post.author.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The OpenSourceHub Team researches, curates, and publishes high-quality content about open-source AI models, LLMs, AI agents, MCP servers, and developer tools.
                </p>
              </div>
            </div>

            {/* FAQ Accordion Section */}
            {post.faqs && post.faqs.length > 0 && (
              <section className="space-y-3 bg-white p-6 rounded-xl border border-slate-200/90 shadow-2xs">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                  <HelpCircle className="w-4 h-4 text-teal-600" />
                  <h2>Frequently Asked Questions (FAQs)</h2>
                </div>

                <div className="space-y-2 pt-1">
                  {post.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 transition-colors"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                        className="w-full text-left p-3.5 font-semibold text-slate-800 hover:text-slate-900 flex items-center justify-between gap-3 text-xs sm:text-sm cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${openFaqIndex === idx ? 'rotate-90' : ''}`} />
                      </button>

                      {openFaqIndex === idx && (
                        <div className="px-3.5 pb-3.5 text-xs text-slate-600 leading-relaxed border-t border-slate-200 pt-2.5">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Like / Feedback & Social Share Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-white rounded-xl border border-slate-200 gap-4 shadow-2xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setUserLiked(!userLiked);
                    setLikesCount(userLiked ? likesCount - 1 : likesCount + 1);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                    userLiked
                      ? 'bg-teal-50 text-teal-800 border-teal-200'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${userLiked ? 'text-teal-600 fill-teal-600' : ''}`} />
                  <span>{userLiked ? 'Helpful!' : 'Was this article helpful?'} ({likesCount})</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Share:</span>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(currentUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                  aria-label="Share on X Twitter"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={handleCopyShareLink}
                  className="p-1.5 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                  aria-label="Copy link"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </main>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            
            {/* Table of Contents Sticky Widget */}
            <div className="bg-white border border-slate-200/90 rounded-xl p-5 sticky top-28 space-y-3 shadow-2xs">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs border-b border-slate-100 pb-2">
                <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                <span>Table of Contents</span>
              </div>

              <nav className="space-y-1 text-xs">
                {post.tableOfContents.map((toc) => (
                  <a
                    key={toc.id}
                    href={`#${toc.id}`}
                    className="block py-1 px-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors truncate"
                  >
                    • {toc.title}
                  </a>
                ))}
              </nav>

              {/* Tags */}
              <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Tags:</span>
                <div className="flex flex-wrap gap-1">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Referenced OpenSourceHub Catalog Models & Tools */}
            {relatedItems.length > 0 && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-teal-600" />
                    Referenced on OpenSourceHub
                  </span>
                </div>

                <div className="space-y-1.5">
                  {relatedItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onSelectTab('search', item.name)}
                      className="w-full text-left p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <img src={item.logo} alt={item.name} className="w-5 h-5 rounded object-contain bg-white border border-slate-200" />
                        <div className="truncate">
                          <p className="text-xs font-bold text-slate-900 group-hover:text-teal-700 truncate">{item.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">{item.company}</p>
                        </div>
                      </div>
                      <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-slate-900 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Related Articles Widget */}
            {relatedPosts.length > 0 && (
              <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3 shadow-2xs">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  Related AI Articles
                </span>

                <div className="space-y-2.5">
                  {relatedPosts.map((rel) => (
                    <button
                      key={rel.id}
                      onClick={() => onSelectPostSlug(rel.slug)}
                      className="w-full text-left space-y-0.5 group cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-800 group-hover:text-teal-700 transition-colors line-clamp-2">
                        {rel.title}
                      </p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <span>{rel.readTime}</span>
                        <span>•</span>
                        <span>{rel.views.toLocaleString()} views</span>
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

          </aside>

        </div>

      </div>
    </div>
  );
};
