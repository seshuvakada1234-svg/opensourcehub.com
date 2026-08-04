import React, { useState } from 'react';
import { 
  BookOpen, Search, Terminal, Cpu, Filter, Layers, 
  Copy, Check, Server, HelpCircle, Keyboard, Bookmark, Sliders
} from 'lucide-react';

interface DocsPageProps {
  onSelectTab: (tab: string, param?: string) => void;
}

export const DocsPage: React.FC<DocsPageProps> = ({ onSelectTab }) => {
  const [activeSection, setActiveSection] = useState<string>('getting-started');
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  const docSections = [
    { id: 'getting-started', title: '1. Getting Started', icon: BookOpen },
    { id: 'search-operators', title: '2. Search & Operators', icon: Search },
    { id: 'categories-filters', title: '3. Categories & Taxonomy', icon: Filter },
    { id: 'model-ollama', title: '4. Model Pages & Ollama CLI', icon: Cpu },
    { id: 'matrix-comparison', title: '5. Model Comparison Matrix', icon: Layers },
    { id: 'bookmarks-storage', title: '6. Bookmarks & Local Storage', icon: Bookmark },
    { id: 'api-reference', title: '7. REST API Reference', icon: Terminal },
    { id: 'keyboard-shortcuts', title: '8. Keyboard Shortcuts', icon: Keyboard },
    { id: 'support-contact', title: '9. Support & Contact', icon: HelpCircle }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Background Subtle Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 blur-[130px] pointer-events-none rounded-full" />

      {/* Header Banner */}
      <div className="border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md sticky top-16 z-30 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
              <BookOpen className="w-4 h-4" />
              Documentation & User Guide
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              OpenSourceHub User Documentation
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectTab('search')}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Try Search Engine
            </button>
          </div>
        </div>
      </div>

      {/* Main Container with Sidebar Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1 space-y-2">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sticky top-36">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">
                Documentation Menu
              </div>
              <nav className="space-y-1">
                {docSections.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => {
                        setActiveSection(sec.id);
                        document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all flex items-center gap-2.5 cursor-pointer ${
                        isActive 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold' 
                          : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                      <span>{sec.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-12">

            {/* Section 1: Getting Started */}
            <section id="getting-started" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <BookOpen className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">1. Getting Started</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                OpenSourceHub is a search engine designed to discover open-source AI models, autonomous agents, Model Context Protocol (MCP) servers, frameworks, and developer tools. You can search using natural keywords or syntax query flags to find repositories and model weights.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-white mb-1">No Account Needed</div>
                  <div className="text-[11px] text-slate-400">Search and compare open-source tools without registration or API keys.</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-white mb-1">Multi-Category Discovery</div>
                  <div className="text-[11px] text-slate-400">Filter seamlessly between LLMs, autonomous agent codebases, and developer tools.</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-white mb-1">Local Storage Bookmarks</div>
                  <div className="text-[11px] text-slate-400">Save your bookmarked repositories and models directly in your browser.</div>
                </div>
              </div>
            </section>

            {/* Section 2: Search & Operators */}
            <section id="search-operators" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <Search className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">2. Search Syntax & Filter Operators</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                You can perform keyword searches in the search bar or narrow down queries using structured flags:
              </p>

              <div className="space-y-3">
                {[
                  { operator: 'type:model', example: 'llama type:model', desc: 'Restricts search strictly to open-weight AI models.' },
                  { operator: 'type:agent', example: 'crewai type:agent', desc: 'Restricts search strictly to autonomous agent frameworks.' },
                  { operator: 'type:project', example: 'vllm type:project', desc: 'Restricts search to developer tools and code repositories.' },
                  { operator: 'company:google', example: 'gemma company:google', desc: 'Filters items published by a specific organization.' },
                  { operator: 'license:mit', example: 'agent license:mit', desc: 'Filters items licensed under a specific open-source license.' }
                ].map((item, idx) => (
                  <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="font-mono text-xs font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                        {item.operator}
                      </span>
                      <p className="text-xs text-slate-300 pt-1">{item.desc}</p>
                    </div>
                    <code className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded border border-slate-800 self-start sm:self-center">
                      {item.example}
                    </code>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: Categories & Taxonomy */}
            <section id="categories-filters" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <Filter className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">3. Categories & Taxonomy</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                OpenSourceHub organizes open-source artificial intelligence projects into distinct taxonomy categories:
              </p>
              <ul className="text-xs text-slate-300 space-y-2.5 list-disc list-inside">
                <li><strong className="text-white">AI Models:</strong> Open-weight Large Language Models, vision models, and code generation models.</li>
                <li><strong className="text-white">AI Agents:</strong> Multi-agent frameworks, coding assistants, and orchestration engines.</li>
                <li><strong className="text-white">MCP Servers:</strong> Tools conforming to Anthropic&apos;s Model Context Protocol.</li>
                <li><strong className="text-white">Developer Tools:</strong> Inference engines (vLLM, Ollama, SGLang), quantizers, and vector databases.</li>
                <li><strong className="text-white">AI Datasets:</strong> Fine-tuning datasets and benchmark evaluation sets.</li>
              </ul>
            </section>

            {/* Section 4: Model Pages & Ollama */}
            <section id="model-ollama" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <Cpu className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">4. Model Detail Pages & Ollama CLI</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Each AI Model detail page contains model specifications (parameter size, context length, license, VRAM requirements) along with copyable commands for local execution:
              </p>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Local Execution Command Example:</span>
                  <button
                    onClick={() => copyCode('ollama run deepseek-r1:8b', 'ollama-demo')}
                    className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedSnippet === 'ollama-demo' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'ollama-demo' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="bg-slate-900 p-3 rounded-lg text-xs font-mono text-emerald-400 border border-slate-800">
                  ollama run deepseek-r1:8b
                </pre>
              </div>
            </section>

            {/* Section 5: Matrix Comparison */}
            <section id="matrix-comparison" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <Layers className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">5. Model Comparison Matrix</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Use the Compare tab to inspect multiple models side-by-side. The comparison matrix details parameter counts, recommended GPU VRAM, supported context lengths, and license permissions.
              </p>
            </section>

            {/* Section 6: Bookmarks & Local Storage */}
            <section id="bookmarks-storage" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <Bookmark className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">6. Bookmarks & Local Preference Storage</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                When you click the bookmark icon on any project or model card, the item ID is stored locally in your browser&apos;s <code>localStorage</code>. No personal profile or account registration is required.
              </p>
            </section>

            {/* Section 7: REST API Reference */}
            <section id="api-reference" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <Terminal className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">7. Search API Reference</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                OpenSourceHub exposes a simple search endpoint for programmatic query resolution:
              </p>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-teal-400">GET /api/search?q=query</span>
                  <button
                    onClick={() => copyCode('curl -X GET "https://opensourcehub.in/api/search?q=agent"', 'api-demo')}
                    className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedSnippet === 'api-demo' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'api-demo' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="bg-slate-900 p-3 rounded-lg text-xs font-mono text-slate-300 border border-slate-800 overflow-x-auto">
{`curl -X GET "https://opensourcehub.in/api/search?q=agent" \\
  -H "Accept: application/json"`}
                </pre>
              </div>
            </section>

            {/* Section 8: Keyboard Shortcuts */}
            <section id="keyboard-shortcuts" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <Keyboard className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">8. Keyboard Shortcuts</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: '/', desc: 'Focus the search bar instantly' },
                  { key: 'Esc', desc: 'Clear search query or dismiss modals' },
                  { key: 'Alt + 1', desc: 'Navigate to AI Models' },
                  { key: 'Alt + 2', desc: 'Navigate to AI Agents' }
                ].map((item, i) => (
                  <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-300">{item.desc}</span>
                    <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 text-teal-400 font-mono text-[11px] rounded">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 9: Support & Contact */}
            <section id="support-contact" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
                <HelpCircle className="w-6 h-6" />
                <h2 className="text-xl font-extrabold text-white">9. Support & Inquiries</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                If you encounter broken repository metadata or need technical support, contact our team:
              </p>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                <div><strong className="text-white">General Contact: </strong> <a href="mailto:contact@opensourcehub.in" className="text-teal-400 hover:underline">contact@opensourcehub.in</a></div>
                <div><strong className="text-white">Technical Support: </strong> <a href="mailto:support@opensourcehub.in" className="text-teal-400 hover:underline">support@opensourcehub.in</a></div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};
