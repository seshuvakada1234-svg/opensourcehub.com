import React, { useState } from 'react';
import { 
  Code2, Sparkles, Zap, Globe, Cpu, Terminal, Layers, 
  Search, GitBranch, Database, ChevronRight, 
  BarChart3, BookOpen, Server, Compass, Mail
} from 'lucide-react';

export const ABOUT_SEO_TITLE = 'About OpenSourceHub | Vakada Seshu — Independent Developer';
export const ABOUT_SEO_DESCRIPTION = 'Learn about OpenSourceHub, its open-source AI discovery platform and developer tools. Developer credit: Vakada Seshu — Independent Developer.';
export const DEVELOPER_PERSON = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': 'https://github.com/seshuvakada1234-svg#person',
  name: 'Vakada Seshu',
  jobTitle: 'Independent Developer',
  sameAs: ['https://github.com/seshuvakada1234-svg'],
};

interface AboutPageProps {
  onSelectTab: (tab: string, param?: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onSelectTab }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const keyFeatures = [
    {
      icon: Search,
      title: "Keyword & Tag Search",
      desc: "Find open-source models, agent frameworks, and developer tools using keyword queries, topic flags, or category filters."
    },
    {
      icon: GitBranch,
      title: "Multi-Source Indexing",
      desc: "Aggregates open-source metadata from GitHub repositories, Hugging Face model cards, PyPI packages, and npm libraries."
    },
    {
      icon: Cpu,
      title: "Local Execution & Ollama Support",
      desc: "Instant terminal identifiers and Ollama run commands on model detail pages for quick local deployment."
    },
    {
      icon: Layers,
      title: "Model Matrix Comparison",
      desc: "Compare parameter sizes, context lengths, benchmarks, and license types side-by-side in interactive visual matrices."
    },
    {
      icon: BarChart3,
      title: "Open Metrics & Ranking",
      desc: "Discover projects ranked by star counts, activity freshness, and community forks without bias or paid placement."
    },
    {
      icon: Zap,
      title: "Fast Response Times",
      desc: "Optimized server responses and fast client-side filtering for low-latency search query results."
    }
  ];

  const indexedCategories = [
    { name: "GitHub Repositories", icon: GitBranch, desc: "Open-source AI repositories, developer tools, and client libraries." },
    { name: "Hugging Face Models", icon: Cpu, desc: "Open-weight Large Language Models, vision models, and text synthesizers." },
    { name: "AI Agents & Frameworks", icon: Terminal, desc: "Autonomous agent frameworks, CrewAI, AutoGPT, LangChain, and OpenHands." },
    { name: "MCP Servers", icon: Server, desc: "Model Context Protocol tools for Anthropic Claude and custom agent integrations." },
    { name: "Developer Tools", icon: Code2, desc: "Inference engines (vLLM, SGLang, Ollama), quantizers, and vector databases." },
    { name: "AI Datasets", icon: Database, desc: "Fine-tuning corpora, benchmark evaluation sets, and training data." }
  ];

  const faqs = [
    {
      q: "Is OpenSourceHub free to use?",
      a: "Yes, OpenSourceHub is completely free for developers, researchers, and engineers. There are no paywalls or required user subscriptions to search and compare models."
    },
    {
      q: "Where does OpenSourceHub source its data?",
      a: "Our system indexes publicly available metadata directly from GitHub REST APIs, Hugging Face Hub APIs, PyPI, and npm package registries."
    },
    {
      q: "How do I get my open-source project indexed?",
      a: "Public repositories with relevant AI topics (e.g. #llm, #ai-agent, #mcp, #vllm) are automatically included. You can also submit your project link using our Submit Project form."
    },
    {
      q: "How does project ranking work?",
      a: "OpenSourceHub ranks projects based on public metrics including star counts, recent commit activity, community forks, and verified benchmark metrics."
    }
  ];

  return (
    <div className="min-h-screen text-slate-800 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(DEVELOPER_PERSON).replace(/</g, '\\u003c') }}
      />
      {/* Hero Section */}
      <div className="bg-white border-b border-slate-200/90 py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            Open Source AI Discovery Platform
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            About OpenSourceHub
          </h1>
          <section aria-labelledby="developer-identity">
            <h2 id="developer-identity" className="text-sm font-semibold text-slate-900">Who is the developer?</h2>
            <p className="text-sm font-medium text-slate-700">
              <a href="https://github.com/seshuvakada1234-svg" className="underline">Vakada Seshu — Independent Developer</a>
            </p>
          </section>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            OpenSourceHub is a search and discovery engine for open-source AI models, autonomous agent frameworks, Model Context Protocol (MCP) servers, datasets, and developer tools.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onSelectTab('search')}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              Start Searching Now
            </button>
            <button
              onClick={() => onSelectTab('docs')}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-600" />
              Explore Documentation
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Mission & Purpose */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-2.5 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <Compass className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Why OpenSourceHub Exists</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Open-source artificial intelligence is growing rapidly across different hubs—code on GitHub, model weights on Hugging Face, libraries on PyPI and npm. OpenSourceHub simplifies discovery by aggregating public metadata into a single, structured interface where developers can evaluate tools quickly.
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-2.5 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <Globe className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Public Data Indexing</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              We respect third-party copyrights and open-source licenses. OpenSourceHub indexes only publicly available repository details, licensing info, and model weight specifications, giving full attribution back to original authors and maintainers.
            </p>
          </div>
        </div>

        {/* Categories We Index */}
        <div className="space-y-4">
          <div className="text-left space-y-1">
            <h2 className="text-xl font-bold text-slate-900">Search Categories</h2>
            <p className="text-xs text-slate-500">
              OpenSourceHub indexes six primary categories across the artificial intelligence ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {indexedCategories.map((cat, idx) => {
              const IconComp = cat.icon;
              return (
                <div 
                  key={idx}
                  className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-2"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-teal-700">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{cat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Features Grid */}
        <div className="space-y-4">
          <div className="text-left space-y-1">
            <h2 className="text-xl font-bold text-slate-900">Platform Features</h2>
            <p className="text-xs text-slate-500">
              Engineered to provide a clear, neutral discovery experience for developers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {keyFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-teal-700">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{feat.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Technology Stack */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 shadow-2xs space-y-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 uppercase tracking-wider">
              <Cpu className="w-3.5 h-3.5" />
              Technical Foundation
            </div>
            <h2 className="text-lg font-bold text-slate-900">Technology Stack</h2>
            <p className="text-xs text-slate-500">
              Built using standard, open web technologies for fast rendering and high responsiveness across desktop and mobile browsers.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { title: "React 18 + TS", role: "Frontend UI" },
              { title: "Tailwind CSS", role: "Styling" },
              { title: "Node & Express", role: "API Proxy" },
              { title: "GitHub REST API", role: "Repository Sync" },
              { title: "Hugging Face API", role: "Model Registry" },
              { title: "Ollama Integration", role: "Local CLI" },
              { title: "Lucide Icons", role: "Interface Icons" },
              { title: "Local Storage", role: "User Bookmarks" }
            ].map((item, i) => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="text-xs font-bold text-slate-900">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.role}</div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          <div className="text-left space-y-1">
            <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
            <p className="text-xs text-slate-500">Common questions about OpenSourceHub indexing.</p>
          </div>

          <div className="space-y-2">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs">
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left p-4 flex items-center justify-between font-bold text-xs sm:text-sm text-slate-900 hover:text-teal-700 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronRight className={`w-4 h-4 transition-transform text-slate-400 ${activeFaq === idx ? 'rotate-90 text-teal-600' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 text-center max-w-2xl mx-auto space-y-3 shadow-2xs">
          <h2 className="text-lg font-bold text-slate-900">Need to Contact Us?</h2>
          <p className="text-xs text-slate-600">
            For questions, suggestions, or technical support, send an email to our official contact addresses:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs pt-1">
            <a href="mailto:contact@opensourcehub.in" className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-teal-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors">
              <Mail className="w-3.5 h-3.5" />
              contact@opensourcehub.in
            </a>
            <a href="mailto:support@opensourcehub.in" className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-teal-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors">
              <Mail className="w-3.5 h-3.5" />
              support@opensourcehub.in
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
