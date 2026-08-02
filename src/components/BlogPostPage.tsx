import React, { useState } from 'react';
import { 
  Clock, Eye, Calendar, ArrowLeft, Share2, Copy, Check, Twitter, 
  Linkedin, BookOpen, HelpCircle, ChevronRight, Sparkles, ExternalLink,
  Cpu, Bot, FolderGit2, Shield, User, ThumbsUp, Tag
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

  // Copy share link
  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(null as any), 2500);
  };

  // Find related posts
  const relatedPosts = allPosts.filter(
    (p) => p.slug !== post.slug && (post.relatedPostSlugs.includes(p.slug) || p.category === post.category)
  ).slice(0, 3);

  // Find related OpenSourceHub items (Models, Agents, Projects)
  const relatedItems = allCatalogItems.filter(
    (item) =>
      post.relatedItemSlugs?.includes(item.slug) ||
      post.relatedItemSlugs?.includes(item.id) ||
      post.tags.some((t) => item.name.toLowerCase().includes(t.toLowerCase()))
  ).slice(0, 4);

  // Generate Article Schema JSON-LD
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: post.title,
    description: post.excerpt,
    author: {
      '@type': 'Organization',
      name: 'OpenSourceHub Team',
      url: 'https://opensourcehub.in/authors/opensourcehub-team',
      logo: 'https://opensourcehub.in/icon.png'
    },
    publisher: {
      '@type': 'Organization',
      name: 'OpenSourceHub',
      logo: {
        '@type': 'ImageObject',
        url: 'https://opensourcehub.in/icon.png'
      }
    },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: currentUrl,
    keywords: post.tags.join(', ')
  };

  // Generate FAQ Schema JSON-LD
  const faqSchema = post.faqs && post.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer
      }
    }))
  } : null;

  // Generate Breadcrumb Schema JSON-LD
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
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
        name: post.title,
        item: currentUrl
      }
    ]
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <SEOHead
        title={`${post.title} | OpenSourceHub`}
        description={post.excerpt}
        keywords={post.tags.join(', ')}
        canonicalUrl={currentUrl}
        jsonLd={[articleSchema, breadcrumbSchema, ...(faqSchema ? [faqSchema] : [])]}
      />

      {/* Top Breadcrumb Navigation & Action Bar */}
      <div className="border-b border-slate-800/80 bg-slate-900/50 py-3.5 sticky top-16 z-30 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-slate-400 overflow-x-auto">
            <button
              onClick={onBackToBlog}
              className="flex items-center gap-1 hover:text-emerald-400 transition-colors cursor-pointer shrink-0 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Blog</span>
            </button>
            <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
            <span className="text-slate-400 shrink-0">{post.category}</span>
            <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
            <span className="text-slate-200 font-semibold truncate max-w-[250px] sm:max-w-[400px]">
              {post.title}
            </span>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyShareLink}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Article Header */}
        <header className="max-w-4xl space-y-4 mb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold">
              {post.category}
            </span>
            <span className="text-slate-500">•</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {post.readTime}
            </span>
            <span className="text-slate-500">•</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              {post.views.toLocaleString()} views
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight">
            {post.title}
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed border-l-2 border-emerald-500 pl-4 py-1">
            {post.excerpt}
          </p>

          {/* Author & Metadata Bar */}
          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 text-xs">
            <button
              onClick={() => onSelectTab('author')}
              className="flex items-center gap-3 text-left group cursor-pointer hover:opacity-90 transition-opacity"
            >
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500/30 shadow-md group-hover:border-emerald-400"
              />
              <div>
                <p className="font-bold text-white text-sm group-hover:text-emerald-300 transition-colors">{post.author.name}</p>
                <p className="text-slate-400 text-[11px]">{post.author.role}</p>
              </div>
            </button>

            <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
              <div>
                <span className="block text-slate-500 uppercase">Published:</span>
                <span className="text-slate-300 font-semibold">{post.publishedAt}</span>
              </div>
              <div>
                <span className="block text-slate-500 uppercase">Last Updated:</span>
                <span className="text-emerald-400 font-semibold">{post.updatedAt}</span>
              </div>
            </div>
          </div>
        </header>

        {/* 2-Column Layout: Article Body + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Main Article Content Column */}
          <main className="lg:col-span-8 space-y-10">
            
            {/* Render Article Markdown Body */}
            <article className="prose prose-invert max-w-none bg-slate-900/40 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl">
              <MarkdownRenderer content={post.content} />
            </article>

            {/* Author Bio Footer Box */}
            <div 
              onClick={() => onSelectTab('author')}
              className="p-6 bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 cursor-pointer group transition-all"
            >
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500/40 group-hover:border-emerald-400 shrink-0"
              />
              <div className="space-y-1">
                <p className="text-xs text-emerald-400 uppercase font-mono font-bold tracking-wider">Written By</p>
                <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">{post.author.name}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The OpenSourceHub Team researches, curates, and publishes high-quality content about open-source AI models, LLMs, AI agents, MCP servers, GitHub repositories, Hugging Face models, datasets, developer tools, and AI frameworks.
                </p>
              </div>
            </div>

            {/* FAQ Accordion Section (If Available) */}
            {post.faqs && post.faqs.length > 0 && (
              <section className="space-y-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2 text-white font-bold text-lg">
                  <HelpCircle className="w-5 h-5 text-emerald-400" />
                  <h2>Frequently Asked Questions (FAQs)</h2>
                </div>

                <div className="space-y-3 pt-2">
                  {post.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/80 transition-colors"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                        className="w-full text-left p-4 font-semibold text-slate-200 hover:text-white flex items-center justify-between gap-3 text-sm cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronRight className={`w-4 h-4 text-emerald-400 transition-transform ${openFaqIndex === idx ? 'rotate-90' : ''}`} />
                      </button>

                      {openFaqIndex === idx && (
                        <div className="px-4 pb-4 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Like / Feedback & Social Share Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-slate-900 rounded-2xl border border-slate-800 gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setUserLiked(!userLiked);
                    setLikesCount(userLiked ? likesCount - 1 : likesCount + 1);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    userLiked
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-lg'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${userLiked ? 'text-emerald-400 fill-emerald-400' : ''}`} />
                  <span>{userLiked ? 'Helpful!' : 'Was this article helpful?'} ({likesCount})</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Share:</span>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(currentUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-400 transition-colors"
                  aria-label="Share on X Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-400 transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <button
                  onClick={handleCopyShareLink}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 transition-colors cursor-pointer"
                  aria-label="Copy link"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

          </main>

          {/* Right Sidebar: Table of Contents & OpenSourceHub Catalog Links */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* Table of Contents Sticky Widget */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sticky top-28 space-y-3 shadow-xl">
              <div className="flex items-center gap-2 text-white font-bold text-sm border-b border-slate-800 pb-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span>Table of Contents</span>
              </div>

              <nav className="space-y-1.5 text-xs">
                {post.tableOfContents.map((toc) => (
                  <a
                    key={toc.id}
                    href={`#${toc.id}`}
                    className="block py-1.5 px-2.5 rounded-lg text-slate-300 hover:text-emerald-300 hover:bg-slate-800/80 transition-colors truncate"
                  >
                    • {toc.title}
                  </a>
                ))}
              </nav>

              {/* Tags Cloud */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Tags:</span>
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-[10px] bg-slate-950 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Referenced OpenSourceHub Catalog Models & Tools */}
            {relatedItems.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-teal-400" />
                    Referenced on OpenSourceHub
                  </span>
                </div>

                <div className="space-y-2">
                  {relatedItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onSelectTab('search', item.name)}
                      className="w-full text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-emerald-500/40 transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <img src={item.logo} alt={item.name} className="w-6 h-6 rounded-md object-cover bg-slate-900" />
                        <div className="truncate">
                          <p className="text-xs font-bold text-white group-hover:text-emerald-300 truncate">{item.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{item.company}</p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Related Articles Widget */}
            {relatedPosts.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <span className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Related AI Articles
                </span>

                <div className="space-y-3">
                  {relatedPosts.map((rel) => (
                    <button
                      key={rel.id}
                      onClick={() => onSelectPostSlug(rel.slug)}
                      className="w-full text-left space-y-1 group cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-200 group-hover:text-emerald-300 transition-colors line-clamp-2">
                        {rel.title}
                      </p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-2">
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
