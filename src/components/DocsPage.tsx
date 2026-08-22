import React, { useState } from 'react';
import { 
  BookOpen, Search, Terminal, Cpu, Filter, Layers, 
  Copy, Check, HelpCircle, Keyboard, Bookmark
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
    <div className="min-h-screen text-slate-800 pb-24">
      {/* Header Banner */}
      <div className="border-b border-slate-200/90 bg-white sticky top-16 z-30 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-[1350px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 mb-0.5">
              <BookOpen className="w-3.5 h-3.5" />
              Documentation & User Guide
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              OpenSourceHub User Documentation
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectTab('search')}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white font-medium text-xs hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <Search className="w-3.5 h-3.5" />
              Try Search Engine
            </button>
          </div>
        </div>
      </div>

      {/* Main Container with Sidebar Navigation */}
      <div className="max-w-[1350px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1 space-y-2">
            <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 sticky top-36 shadow-2xs">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-2">
                Documentation Menu
              </div>
              <nav className="space-y-0.5">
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
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer ${
                        isActive 
                          ? 'bg-teal-50 text-teal-900 font-semibold border border-teal-200' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                      <span className="truncate">{sec.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-8">

            {/* Section 1: Getting Started */}
            <section id="getting-started" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <BookOpen className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">1. Getting Started</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                OpenSourceHub is a search engine designed to discover open-source AI models, autonomous agents, Model Context Protocol (MCP) servers, frameworks, and developer tools. You can search using natural keywords or syntax query flags to find repositories and model weights.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 mb-0.5">No Account Needed</div>
                  <div className="text-[11px] text-slate-500">Search and compare open-source tools without registration or API keys.</div>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 mb-0.5">Multi-Category Discovery</div>
                  <div className="text-[11px] text-slate-500">Filter seamlessly between LLMs, autonomous agent codebases, and developer tools.</div>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 mb-0.5">Local Storage Bookmarks</div>
                  <div className="text-[11px] text-slate-500">Save your bookmarked repositories and models directly in your browser.</div>
                </div>
              </div>
            </section>

            {/* Section 2: Search & Operators */}
            <section id="search-operators" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <Search className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">2. Search Syntax & Filter Operators</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                You can perform keyword searches in the search bar or narrow down queries using structured flags:
              </p>

              <div className="space-y-2 pt-1">
                {[
                  { operator: 'type:model', example: 'llama type:model', desc: 'Restricts search strictly to open-weight AI models.' },
                  { operator: 'type:agent', example: 'crewai type:agent', desc: 'Restricts search strictly to autonomous agent frameworks.' },
                  { operator: 'type:project', example: 'vllm type:project', desc: 'Restricts search to developer tools and code repositories.' },
                  { operator: 'company:google', example: 'gemma company:google', desc: 'Filters items published by a specific organization.' },
                  { operator: 'license:mit', example: 'agent license:mit', desc: 'Filters items licensed under a specific open-source license.' }
                ].map((item, idx) => (
                  <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {item.operator}
                      </span>
                      <p className="text-xs text-slate-600 pt-0.5">{item.desc}</p>
                    </div>
                    <code className="text-[11px] font-mono text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 self-start sm:self-center">
                      {item.example}
                    </code>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: Categories & Taxonomy */}
            <section id="categories-filters" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <Filter className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">3. Categories & Taxonomy</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                OpenSourceHub organizes open-source artificial intelligence projects into distinct taxonomy categories:
              </p>
              <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
                <li><strong className="text-slate-900">AI Models:</strong> Open-weight Large Language Models, vision models, and code generation models.</li>
                <li><strong className="text-slate-900">AI Agents:</strong> Multi-agent frameworks, coding assistants, and orchestration engines.</li>
                <li><strong className="text-slate-900">MCP Servers:</strong> Tools conforming to Anthropic&apos;s Model Context Protocol.</li>
                <li><strong className="text-slate-900">Developer Tools:</strong> Inference engines (vLLM, Ollama, SGLang), quantizers, and vector databases.</li>
                <li><strong className="text-slate-900">AI Datasets:</strong> Fine-tuning datasets and benchmark evaluation sets.</li>
              </ul>
            </section>

            {/* Section 4: Model Pages & Ollama */}
            <section id="model-ollama" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <Cpu className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">4. Model Detail Pages & Ollama CLI</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Each AI Model detail page contains model specifications (parameter size, context length, license, VRAM requirements) along with copyable commands for local execution:
              </p>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Local Execution Command Example:</span>
                  <button
                    onClick={() => copyCode('ollama run deepseek-r1:8b', 'ollama-demo')}
                    className="text-xs text-teal-700 hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    {copiedSnippet === 'ollama-demo' ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'ollama-demo' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="bg-white p-3 rounded text-xs font-mono text-slate-800 border border-slate-200">
                  ollama run deepseek-r1:8b
                </pre>
              </div>
            </section>

            {/* Section 5: Matrix Comparison */}
            <section id="matrix-comparison" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <Layers className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">5. Model Comparison Matrix</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Use the Compare tab to inspect multiple models side-by-side. The comparison matrix details parameter counts, recommended GPU VRAM, supported context lengths, and license permissions.
              </p>
            </section>

            {/* Section 6: Bookmarks & Local Storage */}
            <section id="bookmarks-storage" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <Bookmark className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">6. Bookmarks & Local Preference Storage</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                When you click the bookmark icon on any project or model card, the item ID is stored locally in your browser&apos;s <code>localStorage</code>. No personal profile or account registration is required.
              </p>
            </section>

            {/* Section 7: REST API Reference */}
            <section id="api-reference" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <Terminal className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">7. Search API Reference</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                OpenSourceHub exposes a simple search endpoint for programmatic query resolution:
              </p>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-teal-800">GET /api/search?q=query</span>
                  <button
                    onClick={() => copyCode('curl -X GET "https://opensourcehub.in/api/search?q=agent"', 'api-demo')}
                    className="text-xs text-teal-700 hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    {copiedSnippet === 'api-demo' ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'api-demo' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="bg-white p-3 rounded text-xs font-mono text-slate-800 border border-slate-200 overflow-x-auto">
{`curl -X GET "https://opensourcehub.in/api/search?q=agent" \\
  -H "Accept: application/json"`}
                </pre>
              </div>
            </section>

            {/* Section 8: Keyboard Shortcuts */}
            <section id="keyboard-shortcuts" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <Keyboard className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">8. Keyboard Shortcuts</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {[
                  { key: '/', desc: 'Focus the search bar instantly' },
                  { key: 'Esc', desc: 'Clear search query or dismiss modals' },
                  { key: 'Alt + 1', desc: 'Navigate to AI Models' },
                  { key: 'Alt + 2', desc: 'Navigate to AI Agents' }
                ].map((item, i) => (
                  <div key={i} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-700">{item.desc}</span>
                    <kbd className="px-2 py-0.5 bg-white border border-slate-300 text-slate-700 font-mono text-[11px] rounded shadow-2xs">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 9: Support & Contact */}
            <section id="support-contact" className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
              <div className="flex items-center gap-2.5 text-teal-700 border-b border-slate-100 pb-3">
                <HelpCircle className="w-5 h-5" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">9. Support & Inquiries</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                If you encounter broken repository metadata or need technical support, contact our team:
              </p>
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
                <div><strong className="text-slate-900">General Contact: </strong> <a href="mailto:contact@opensourcehub.in" className="text-teal-700 hover:underline">contact@opensourcehub.in</a></div>
                <div><strong className="text-slate-900">Technical Support: </strong> <a href="mailto:support@opensourcehub.in" className="text-teal-700 hover:underline">support@opensourcehub.in</a></div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};
