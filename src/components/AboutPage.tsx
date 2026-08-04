import React, { useState } from 'react';
import { 
  Code2, Sparkles, Zap, Globe, Cpu, Terminal, Layers, 
  Search, GitBranch, Database, CheckCircle2, ChevronRight, 
  BarChart3, BookOpen, Server, Compass, Mail
} from 'lucide-react';

interface AboutPageProps {
  onSelectTab: (tab: string, param?: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onSelectTab }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const keyFeatures = [
    {
      icon: Search,
      title: "Keyword & Tag Search",
      desc: "Find open-source models, agent frameworks, and developer tools using keyword queries, topic flags, or category filters.",
      color: "from-emerald-500 to-teal-500"
    },
    {
      icon: GitBranch,
      title: "Multi-Source Indexing",
      desc: "Aggregates open-source metadata from GitHub repositories, Hugging Face model cards, PyPI packages, and npm libraries.",
      color: "from-teal-500 to-cyan-500"
    },
    {
      icon: Cpu,
      title: "Local Execution & Ollama Support",
      desc: "Instant terminal identifiers and Ollama run commands (e.g. ollama run) on model detail pages for local deployment.",
      color: "from-cyan-500 to-blue-500"
    },
    {
      icon: Layers,
      title: "Model Matrix Comparison",
      desc: "Compare parameter sizes, context lengths, VRAM requirements, and license types side-by-side in interactive visual matrices.",
      color: "from-emerald-400 to-emerald-600"
    },
    {
      icon: BarChart3,
      title: "Open Metrics & Ranking",
      desc: "Discover projects ranked by star counts, activity freshness, and community forks without bias or paid placement.",
      color: "from-teal-400 to-emerald-500"
    },
    {
      icon: Zap,
      title: "Fast Response Times",
      desc: "Optimized server responses and in-memory edge caching for low-latency search query results worldwide.",
      color: "from-cyan-400 to-teal-500"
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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-emerald-500/10 blur-[120px] pointer-events-none rounded-full" />

      {/* Hero Section */}
      <div className="relative pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            Open Source AI Discovery Platform
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            About <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              OpenSourceHub
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
            OpenSourceHub is a search and discovery engine for open-source AI models, autonomous agent frameworks, Model Context Protocol (MCP) servers, datasets, and developer tools.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => onSelectTab('search')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold text-sm hover:from-emerald-400 hover:to-teal-500 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Start Searching Now
            </button>
            <button
              onClick={() => onSelectTab('docs')}
              className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white hover:border-slate-700 font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              Explore Documentation
            </button>
          </div>
        </div>
      </div>

      {/* Mission & Purpose */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-800/80">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-slate-900 via-slate-900/80 to-slate-950 border border-slate-800 rounded-3xl p-8 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white">Why OpenSourceHub Exists</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Open-source artificial intelligence is growing rapidly across different hubs—code on GitHub, model weights on Hugging Face, libraries on PyPI and npm. OpenSourceHub simplifies discovery by aggregating public metadata into a single, structured interface where developers can evaluate tools quickly.
            </p>
          </div>

          <div className="bg-gradient-to-br from-slate-900 via-slate-900/80 to-slate-950 border border-slate-800 rounded-3xl p-8 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white">Public Data Indexing</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              We respect third-party copyrights and open-source licenses. OpenSourceHub indexes only publicly available repository details, licensing info, and model weight specifications, giving full attribution back to original authors and maintainers.
            </p>
          </div>
        </div>
      </div>

      {/* Categories We Index */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl font-extrabold text-white">Search Categories</h2>
          <p className="text-xs text-slate-400">
            OpenSourceHub indexes six primary categories across the artificial intelligence ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {indexedCategories.map((cat, idx) => {
            const IconComp = cat.icon;
            return (
              <div 
                key={idx}
                className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-emerald-400 mb-4">
                  <IconComp className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">{cat.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{cat.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl font-extrabold text-white">Platform Features</h2>
          <p className="text-xs text-slate-400">
            Engineered to provide a clear, neutral discovery experience for developers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {keyFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700 transition-all">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${feat.color} p-0.5 mb-4 inline-block`}>
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-white">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Technology Stack */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 sm:p-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-400 uppercase tracking-wider mb-3">
              <Cpu className="w-4 h-4" />
              Technical Foundation
            </div>
            <h2 className="text-2xl font-extrabold text-white mb-3">Technology Stack</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
              Built using standard, open web technologies for fast rendering and high responsiveness across desktop and mobile browsers.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
                <div key={i} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div className="text-xs font-bold text-white">{item.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.role}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-800/80">
        <div className="text-center mb-8 space-y-2">
          <h2 className="text-2xl font-extrabold text-white">Frequently Asked Questions</h2>
          <p className="text-xs text-slate-400">Common questions about OpenSourceHub indexing.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full text-left p-4 sm:p-5 flex items-center justify-between font-bold text-sm text-white hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronRight className={`w-4 h-4 transition-transform ${activeFaq === idx ? 'rotate-90 text-emerald-400' : 'text-slate-500'}`} />
              </button>
              {activeFaq === idx && (
                <div className="px-4 pb-5 pt-0 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Contact Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl font-bold text-white">Need to Contact Us?</h2>
          <p className="text-xs sm:text-sm text-slate-300">
            For questions, suggestions, or technical support, send an email to our official contact addresses:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono pt-2">
            <a href="mailto:contact@opensourcehub.in" className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-teal-400 hover:underline flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              contact@opensourcehub.in
            </a>
            <a href="mailto:support@opensourcehub.in" className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-teal-400 hover:underline flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              support@opensourcehub.in
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
