import React from 'react';
import { 
  Bot, Cpu, Sparkles, Video, Image, Mic, Eye, FileText, Plug, 
  Code2, Database, Zap, ChevronRight, LayoutGrid 
} from 'lucide-react';

interface CategoriesSectionProps {
  onSelectTab: (tab: string, param?: string) => void;
}

const CATEGORIES = [
  {
    id: 'ai-models',
    title: 'AI Models',
    emoji: '🤖',
    icon: Cpu,
    param: 'type=model',
    count: '450+ Models',
    desc: 'Open weights, reasoning engines & vision-language models'
  },
  {
    id: 'llms',
    title: 'LLMs',
    emoji: '🧠',
    icon: Sparkles,
    param: 'LLM',
    count: '320+ Architectures',
    desc: 'Large language models, mixture-of-experts & instruct weights'
  },
  {
    id: 'text-to-video',
    title: 'Text to Video',
    emoji: '🎥',
    icon: Video,
    param: 'Text to Video',
    count: '45+ Generators',
    desc: 'CogVideoX, LTX Video, Wan 2.1 & open video diffusion models'
  },
  {
    id: 'image-generation',
    title: 'Image Generation',
    emoji: '🖼',
    icon: Image,
    param: 'Image Generation',
    count: '180+ Models',
    desc: 'FLUX, Stable Diffusion, ControlNet & latent diffusion pipelines'
  },
  {
    id: 'speech-ai',
    title: 'Speech AI',
    emoji: '🎤',
    icon: Mic,
    param: 'Speech AI',
    count: '60+ Models',
    desc: 'Whisper, TTS engines, voice cloning & real-time audio models'
  },
  {
    id: 'computer-vision',
    title: 'Computer Vision',
    emoji: '👁',
    icon: Eye,
    param: 'Computer Vision',
    count: '110+ Tools',
    desc: 'YOLO, SAM segmenters, depth estimation & object detection'
  },
  {
    id: 'ocr',
    title: 'OCR',
    emoji: '📄',
    icon: FileText,
    param: 'OCR',
    count: '35+ Parsers',
    desc: 'Got-OCR, PaddleOCR, Marker & document structure extraction'
  },
  {
    id: 'mcp-servers',
    title: 'MCP Servers',
    emoji: '🔌',
    icon: Plug,
    param: 'MCP',
    count: '90+ Protocols',
    desc: 'Model Context Protocol servers for Claude Code, Cursor & Windsurf'
  },
  {
    id: 'ai-agents',
    title: 'AI Agents',
    emoji: '🤖',
    icon: Bot,
    param: 'type=agent',
    count: '150+ Agents',
    desc: 'Coding assistants, browser agents, AutoGen & Swarm workflows'
  },
  {
    id: 'developer-tools',
    title: 'Developer Tools',
    emoji: '💻',
    icon: Code2,
    param: 'type=project',
    count: '3,000+ Libraries',
    desc: 'Dev environments, IDE extensions, CLI tools & web servers'
  },
  {
    id: 'datasets',
    title: 'Datasets',
    emoji: '📚',
    icon: Database,
    param: 'Dataset',
    count: '2,500+ Datasets',
    desc: 'Fine-tuning benchmarks, instruction pairs & multimodal corpora'
  },
  {
    id: 'frameworks',
    title: 'Frameworks',
    emoji: '⚡',
    icon: Zap,
    param: 'Framework',
    count: '140+ Frameworks',
    desc: 'PyTorch, vLLM, Ollama, LangChain, LlamaIndex & Transformers'
  }
];

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({ onSelectTab }) => {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-[1350px] mx-auto border-b border-slate-200/90">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Explore Categories
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-0.5">
            Browse AI models, agents, frameworks, and datasets categorized for developers.
          </p>
        </div>

        <button
          id="btn-view-all-categories"
          onClick={() => onSelectTab('search')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 transition-colors cursor-pointer"
        >
          <span>View All in Search</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((cat) => {
          const IconComp = cat.icon;
          return (
            <div
              key={cat.id}
              id={`cat-card-${cat.id}`}
              onClick={() => onSelectTab('search', cat.param)}
              className="group bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-teal-600">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {cat.count}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {cat.title}
                  </span>
                  <span className="text-xs">{cat.emoji}</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {cat.desc}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-slate-900">
                <span>Browse {cat.title}</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
