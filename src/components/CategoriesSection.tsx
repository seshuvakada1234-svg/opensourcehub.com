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
    desc: 'Open weights, reasoning engines & vision-language models',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'llms',
    title: 'LLMs',
    emoji: '🧠',
    icon: Sparkles,
    param: 'LLM',
    count: '320+ Architectures',
    desc: 'Large language models, mixture-of-experts & instruct weights',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'text-to-video',
    title: 'Text to Video',
    emoji: '🎥',
    icon: Video,
    param: 'Text to Video',
    count: '45+ Video Generators',
    desc: 'CogVideoX, LTX Video, Wan 2.2 & open video diffusion models',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'image-generation',
    title: 'Image Generation',
    emoji: '🖼',
    icon: Image,
    param: 'Image Generation',
    count: '180+ Image Models',
    desc: 'FLUX, Stable Diffusion, ControlNet & latent diffusion pipelines',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'speech-ai',
    title: 'Speech AI',
    emoji: '🎤',
    icon: Mic,
    param: 'Speech AI',
    count: '60+ Audio Models',
    desc: 'Whisper, TTS engines, voice cloning & real-time audio models',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'computer-vision',
    title: 'Computer Vision',
    emoji: '👁',
    icon: Eye,
    param: 'Computer Vision',
    count: '110+ Vision Tools',
    desc: 'YOLO, SAM segmenters, depth estimation & object detection',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'ocr',
    title: 'OCR',
    emoji: '📄',
    icon: FileText,
    param: 'OCR',
    count: '35+ Document Parsers',
    desc: 'Got-OCR, PaddleOCR, Marker & document structure extraction',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'mcp-servers',
    title: 'MCP Servers',
    emoji: '🔌',
    icon: Plug,
    param: 'MCP',
    count: '90+ Context Protocols',
    desc: 'Model Context Protocol servers for Claude Code, Cursor & Windsurf',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'ai-agents',
    title: 'AI Agents',
    emoji: '🤖',
    icon: Bot,
    param: 'type=agent',
    count: '150+ Autonomous Agents',
    desc: 'Coding assistants, browser agents, AutoGen & Swarm workflows',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'developer-tools',
    title: 'Developer Tools',
    emoji: '💻',
    icon: Code2,
    param: 'type=project',
    count: '3,000+ Libraries',
    desc: 'Dev environments, IDE extensions, CLI tools & web servers',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'datasets',
    title: 'Datasets',
    emoji: '📚',
    icon: Database,
    param: 'Dataset',
    count: '2,500+ Open Datasets',
    desc: 'Fine-tuning benchmarks, instruction pairs & multimodal corpora',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  },
  {
    id: 'frameworks',
    title: 'Frameworks',
    emoji: '⚡',
    icon: Zap,
    param: 'Framework',
    count: '140+ AI Frameworks',
    desc: 'PyTorch, vLLM, Ollama, LangChain, LlamaIndex & Transformers',
    color: 'from-zinc-500/20 to-zinc-700/10 text-white border-zinc-700/30'
  }
];

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({ onSelectTab }) => {
  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto border-t border-zinc-800/60">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider mb-1">
            <LayoutGrid className="w-4 h-4 text-white" />
            <span>Structured Open Index</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Explore Open Source Categories
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1">
            Browse AI models, agents, frameworks, and datasets categorized for developers and researchers.
          </p>
        </div>

        <button
          id="btn-view-all-categories"
          onClick={() => onSelectTab('search')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-zinc-300 transition-colors cursor-pointer self-start sm:self-auto min-h-[44px]"
        >
          <span>View All Categories</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 xl:gap-6">
        {CATEGORIES.map((cat) => {
          const IconComp = cat.icon;
          return (
            <div
              key={cat.id}
              id={`cat-card-${cat.id}`}
              onClick={() => onSelectTab('search', cat.param)}
              className="group relative flex flex-col justify-between bg-zinc-900/80 backdrop-blur-md border border-zinc-800 hover:border-white/50 rounded-2xl p-4 sm:p-5 shadow-lg hover:shadow-white/5 transition-all duration-300 cursor-pointer hover:scale-[1.02] overflow-hidden"
            >
              {/* Top ambient glow */}
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${cat.color} blur-2xl opacity-20 group-hover:opacity-40 transition-opacity pointer-events-none`} />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl bg-black border border-zinc-800 flex items-center justify-center text-lg ${cat.color}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black border border-zinc-800 text-zinc-300">
                    {cat.count}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base font-bold text-white group-hover:text-zinc-200 transition-colors">
                    {cat.title}
                  </span>
                  <span className="text-sm">{cat.emoji}</span>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                  {cat.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs font-medium text-zinc-300 group-hover:text-white">
                <span>Browse {cat.title}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
