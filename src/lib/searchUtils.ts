import { AnyItem } from '../types';

export interface ExpandedQuery {
  raw: string;
  normalized: string;
  terms: string[];
  synonyms: string[];
  isVoiceQuery?: boolean;
  targetCompany?: string;
  targetLanguage?: string;
  targetLicense?: string;
}

export type VoiceCategoryGroup =
  | 'Voice AI Agents'
  | 'Speech-to-Text'
  | 'Text-to-Speech'
  | 'Real-time Voice Models'
  | 'Audio Frameworks';

export function classifyVoiceCategory(item: AnyItem): VoiceCategoryGroup {
  const nameLower = item.name.toLowerCase();
  const descLower = item.description.toLowerCase();
  const fullDescLower = 'fullDescription' in item ? (item as any).fullDescription.toLowerCase() : '';
  const categoryLower = 'category' in item && (item as any).category ? (item as any).category.toLowerCase() : '';
  const tagsLower = ('tags' in item && Array.isArray((item as any).tags)) ? (item as any).tags.map((t: string) => t.toLowerCase()).join(' ') : '';
  const readmeLower = 'readmeMarkdown' in item ? (item as any).readmeMarkdown.toLowerCase() : '';

  const combined = `${nameLower} ${descLower} ${fullDescLower} ${categoryLower} ${tagsLower} ${readmeLower}`;

  // 1. Voice AI Agents
  if (
    combined.includes('ultravox') ||
    combined.includes('livekit') ||
    combined.includes('pipecat') ||
    combined.includes('voice agent') ||
    combined.includes('speech agent') ||
    combined.includes('voice assistant') ||
    combined.includes('voice bot') ||
    (item.type === 'agent' && (combined.includes('voice') || combined.includes('speech') || combined.includes('audio')))
  ) {
    return 'Voice AI Agents';
  }

  // 2. Speech-to-Text
  if (
    combined.includes('speech-to-text') ||
    combined.includes('speech to text') ||
    combined.includes('stt') ||
    combined.includes('whisper') ||
    combined.includes('whisperx') ||
    combined.includes('transcription') ||
    combined.includes('asr') ||
    combined.includes('diarization') ||
    categoryLower.includes('speech-to-text')
  ) {
    return 'Speech-to-Text';
  }

  // 3. Text-to-Speech
  if (
    combined.includes('text-to-speech') ||
    combined.includes('text to speech') ||
    combined.includes('tts') ||
    combined.includes('kokoro') ||
    combined.includes('coqui') ||
    combined.includes('xtts') ||
    combined.includes('parler') ||
    combined.includes('bark') ||
    combined.includes('voice synthesis') ||
    combined.includes('speech synthesis') ||
    categoryLower.includes('text-to-speech')
  ) {
    return 'Text-to-Speech';
  }

  // 4. Real-time Voice Models
  if (
    combined.includes('realtime voice') ||
    combined.includes('real-time voice') ||
    combined.includes('voice model') ||
    combined.includes('moshi') ||
    combined.includes('mini-omni') ||
    combined.includes('full-duplex') ||
    combined.includes('audiolm') ||
    combined.includes('voicebox') ||
    combined.includes('conversational voice model')
  ) {
    return 'Real-time Voice Models';
  }

  // 5. Audio Frameworks
  return 'Audio Frameworks';
}

export function parseAndExpandQuery(rawQuery: string): ExpandedQuery {
  const raw = rawQuery.trim();
  let normalized = raw.toLowerCase();

  // Strip filler words
  const stopWords = [
    'model', 'models', 'project', 'projects', 'agent', 'agents',
    'open source', 'opensource', 'open-source', 'closed source',
    'ai', 'framework', 'tool', 'tools', 'repo', 'repository'
  ];

  let cleaned = normalized;
  for (const sw of stopWords) {
    cleaned = cleaned.replace(new RegExp(`\\b${sw}\\b`, 'gi'), '').trim();
  }
  if (!cleaned) {
    cleaned = normalized;
  }

  // Generate term variations
  const termsSet = new Set<string>();
  termsSet.add(normalized);
  termsSet.add(cleaned);
  termsSet.add(cleaned.replace(/\s+/g, '-'));
  termsSet.add(cleaned.replace(/\s+/g, '_'));
  termsSet.add(cleaned.replace(/\s+/g, ''));

  const synonymsSet = new Set<string>();

  // Detect Voice / Speech / Audio Intent
  const isVoiceQuery =
    /voice/i.test(normalized) ||
    /speech/i.test(normalized) ||
    /audio/i.test(normalized) ||
    /tts/i.test(normalized) ||
    /stt/i.test(normalized) ||
    /whisper/i.test(normalized) ||
    /kokoro/i.test(normalized) ||
    /realtime voice/i.test(normalized);

  if (isVoiceQuery) {
    const voiceKeywords = [
      'voice agent',
      'ai voice',
      'speech agent',
      'voice assistant',
      'realtime voice',
      'speech to text',
      'text to speech',
      'conversational ai',
      'voice bot',
      'voice model',
      'audio ai',
      'whisper',
      'whisperx',
      'kokoro',
      'moshi',
      'parler-tts',
      'ultravox',
      'livekit',
      'pipecat',
      'speechbrain',
      'torchaudio'
    ];
    for (const kw of voiceKeywords) {
      synonymsSet.add(kw);
    }
  }

  // Detect target companies
  let targetCompany: string | undefined;
  if (cleaned.includes('google')) targetCompany = 'Google';
  else if (cleaned.includes('meta') || cleaned.includes('facebook')) targetCompany = 'Meta';
  else if (cleaned.includes('microsoft')) targetCompany = 'Microsoft';
  else if (cleaned.includes('alibaba')) targetCompany = 'Alibaba';
  else if (cleaned.includes('nvidia')) targetCompany = 'NVIDIA';
  else if (cleaned.includes('cloudflare')) targetCompany = 'Cloudflare';

  // Detect target languages
  let targetLanguage: string | undefined;
  if (/\brust\b/i.test(cleaned)) targetLanguage = 'Rust';
  else if (/\bpython\b/i.test(cleaned)) targetLanguage = 'Python';
  else if (/\btypescript\b/i.test(cleaned)) targetLanguage = 'TypeScript';

  // Detect target licenses
  let targetLicense: string | undefined;
  if (cleaned.includes('mit')) targetLicense = 'MIT';
  else if (cleaned.includes('apache')) targetLicense = 'Apache';

  // Semantic & Synonym mappings
  const mappingRules: { keywords: RegExp[]; expand: string[] }[] = [
    {
      keywords: [/trading/i, /finance/i, /crypto/i, /quant/i],
      expand: [
        'trading agent', 'finance agent', 'crypto bot', 'quant agent',
        'algorithmic trading', 'stock analysis', 'freqtrade', 'hummingbot'
      ]
    },
    {
      keywords: [/browser\s*agent/i, /web\s*agent/i, /browser/i, /automation/i],
      expand: [
        'browser agent', 'web agent', 'browser-use', 'stagehand',
        'playwright agent', 'web scraper agent', 'agent-browser'
      ]
    },
    {
      keywords: [/research\s*agent/i, /research/i, /academic/i, /paper/i],
      expand: [
        'research agent', 'gpt-researcher', 'storm', 'deep research',
        'paper research', 'academic agent', 'literature review'
      ]
    },
    {
      keywords: [/\brag\b/i, /retrieval/i, /vector/i],
      expand: [
        'rag', 'retrieval augmented generation', 'vector database',
        'langchain', 'llamaindex', 'qdrant', 'chroma', 'pgvector', 'open webui'
      ]
    },
    {
      keywords: [/\bmcp\b/i, /model\s*context\s*protocol/i],
      expand: [
        'mcp', 'model context protocol', 'anthropic mcp', 'mcp server',
        'mcp tools', 'mcp client', 'fastmcp'
      ]
    },
    {
      keywords: [/ai\s*agent/i, /\bagent\b/i, /\bagents\b/i],
      expand: [
        'ai agent', 'agent framework', 'autogen', 'crewai', 'langgraph',
        'semantic kernel', 'openhands', 'pydanticai', 'ultravox', 'livekit agents'
      ]
    },
    {
      keywords: [/voice/i, /speech/i, /audio/i, /tts/i, /stt/i],
      expand: [
        'voice agent', 'ai voice', 'speech agent', 'voice assistant',
        'realtime voice', 'speech to text', 'text to speech', 'conversational ai',
        'voice bot', 'voice model', 'audio ai', 'whisper', 'whisperx',
        'kokoro', 'moshi', 'parler-tts', 'ultravox', 'livekit', 'pipecat',
        'speechbrain', 'torchaudio'
      ]
    },
    {
      keywords: [/text\s*to\s*video/i, /text2video/i, /video\s*gen/i, /\bvideo\b/i],
      expand: [
        'text-to-video', 'video-generation', 'text2video', 'ltx video',
        'wan 2.2', 'wan', 'hunyuan video', 'cogvideox', 'mochi',
        'stable video diffusion', 'open-sora', 'pyramid flow',
        'animatediff', 'videocrafter', 'skyreels', 'cosmos'
      ]
    },
    {
      keywords: [/\bocr\b/i, /optical\s*character\s*recognition/i],
      expand: [
        'ocr', 'paddleocr', 'easyocr', 'tesseract', 'surya', 'trocr',
        'got-ocr', 'mineru', 'doctr', 'ocrmypdf', 'optical character recognition'
      ]
    },
    {
      keywords: [/image\s*gen/i, /text\s*to\s*image/i, /\bimage\b/i, /picture/i],
      expand: [
        'text-to-image', 'image-generation', 'flux', 'stable diffusion',
        'sdxl', 'sana', 'auraflow', 'pixart', 'kolors'
      ]
    },
    {
      keywords: [/\bcoding\b/i, /\bcode\b/i, /developer/i],
      expand: [
        'code', 'coding', 'qwen-coder', 'deepseek-coder', 'glm', 'code llama',
        'starcoder', 'starcoder2', 'continue', 'openhands', 'roo code'
      ]
    },
    {
      keywords: [/\bagent\b/i, /\bagents\b/i],
      expand: [
        'agent', 'agents', 'openhands', 'crewai', 'autogen', 'langgraph',
        'open webui', 'continue', 'roo code', 'claude code', 'manus', 'ultravox', 'livekit agents'
      ]
    },
    {
      keywords: [/cloudflare/i],
      expand: ['cloudflare', 'pingora', 'quiche', 'boringtun', 'workerd', 'wrangler', 'workers sdk']
    },
    {
      keywords: [/google/i],
      expand: ['google', 'gemma', 'tensorflow', 'jax', 'bert', 't5']
    },
    {
      keywords: [/microsoft/i],
      expand: ['microsoft', 'phi', 'autogen', 'deepspeed', 'guidance', 'markitdown']
    },
    {
      keywords: [/meta/i, /facebook/i],
      expand: ['meta', 'facebook', 'llama', 'pytorch', 'segment-anything', 'dino']
    },
    {
      keywords: [/alibaba/i],
      expand: ['alibaba', 'qwen', 'qwq']
    },
    {
      keywords: [/nvidia/i],
      expand: ['nvidia', 'megatron', 'tensorrt', 'nemo']
    },
    {
      keywords: [/\brust\b/i],
      expand: ['rust', 'pingora', 'quiche', 'ripgrep', 'swc', 'tauri', 'tokenizers']
    },
    {
      keywords: [/\bpython\b/i],
      expand: ['python', 'transformers', 'vllm', 'langchain', 'fastapi']
    },
    {
      keywords: [/translate/i, /translation/i],
      expand: ['translation', 'translate', 'nllb', 'm2m100']
    },
    {
      keywords: [/chat/i, /conversational/i],
      expand: ['chat', 'text-generation', 'conversational', 'instruct', 'llama', 'deepseek', 'qwen']
    },
    {
      keywords: [/vision/i, /vlm/i],
      expand: ['vision', 'image-to-text', 'vlm', 'clip', 'llava', 'qwen-vl']
    },
    {
      keywords: [/reasoning/i, /\br1\b/i],
      expand: ['reasoning', 'deepseek-r1', 'qwq', 'r1', 'qwen2.5-math']
    },
    {
      keywords: [/math/i, /mathematics/i],
      expand: ['math', 'gsm8k', 'qwen2.5-math']
    },
    {
      keywords: [/multimodal/i],
      expand: ['multimodal', 'vlm', 'gemini', 'omni']
    }
  ];

  for (const rule of mappingRules) {
    if (rule.keywords.some((re) => re.test(normalized))) {
      for (const exp of rule.expand) {
        synonymsSet.add(exp);
      }
    }
  }

  return {
    raw,
    normalized,
    terms: Array.from(termsSet).filter(Boolean),
    synonyms: Array.from(synonymsSet),
    isVoiceQuery,
    targetCompany,
    targetLanguage,
    targetLicense
  };
}

export function calculateRelevanceScore(item: AnyItem, expanded: ExpandedQuery): number {
  let score = 0;
  const nameLower = item.name.toLowerCase();
  const descLower = item.description.toLowerCase();
  const compLower = 'company' in item ? item.company.toLowerCase() : item.name.toLowerCase();
  const tagsLower = ('tags' in item && Array.isArray(item.tags)) ? item.tags.map((t) => t.toLowerCase()) : [];
  const categoryLower = ('category' in item && item.category) ? item.category.toLowerCase() : '';
  const langLower = ('language' in item && item.language) ? item.language.toLowerCase() : '';
  const licLower = ('license' in item && item.license) ? item.license.toLowerCase() : '';
  const readmeLower = 'readmeMarkdown' in item ? (item as any).readmeMarkdown.toLowerCase() : '';
  const fullDescLower = 'fullDescription' in item ? (item as any).fullDescription.toLowerCase() : '';

  // Exact matches
  if (nameLower === expanded.normalized) score += 300;
  else if (nameLower.includes(expanded.normalized)) score += 180;

  for (const term of expanded.terms) {
    if (!term) continue;
    if (nameLower === term) score += 200;
    else if (nameLower.includes(term)) score += 120;
    else if (descLower.includes(term)) score += 50;
    else if (compLower.includes(term)) score += 80;
    else if (tagsLower.some((t) => t.includes(term))) score += 75;
    else if (categoryLower.includes(term)) score += 65;
    else if (fullDescLower.includes(term)) score += 35;
    else if (readmeLower.includes(term)) score += 30;
  }

  // Synonyms check across name, description, tags, category, fullDescription, and README
  for (const syn of expanded.synonyms) {
    const synLower = syn.toLowerCase();
    if (nameLower.includes(synLower)) score += 150;
    else if (tagsLower.some((t) => t.includes(synLower))) score += 90;
    else if (categoryLower.includes(synLower)) score += 80;
    else if (descLower.includes(synLower)) score += 40;
    else if (fullDescLower.includes(synLower)) score += 30;
    else if (readmeLower.includes(synLower)) score += 25;
  }

  // Company target check
  if (expanded.targetCompany) {
    const targetCompLower = expanded.targetCompany.toLowerCase();
    if (compLower.includes(targetCompLower) || nameLower.includes(targetCompLower)) {
      score += 150;
    }
  }

  // Language target check
  if (expanded.targetLanguage) {
    const targetLangLower = expanded.targetLanguage.toLowerCase();
    if (langLower.includes(targetLangLower) || tagsLower.some((t) => t.includes(targetLangLower))) {
      score += 150;
    }
  }

  // License target check
  if (expanded.targetLicense) {
    const targetLicLower = expanded.targetLicense.toLowerCase();
    if (licLower.includes(targetLicLower) || tagsLower.some((t) => t.includes(targetLicLower))) {
      score += 150;
    }
  }

  // Voice Query Specific Relevance Boost
  if (expanded.isVoiceQuery) {
    const isVoiceItem =
      nameLower.includes('voice') || nameLower.includes('speech') || nameLower.includes('audio') ||
      nameLower.includes('whisper') || nameLower.includes('kokoro') || nameLower.includes('moshi') ||
      descLower.includes('voice') || descLower.includes('speech') || descLower.includes('audio') ||
      descLower.includes('tts') || descLower.includes('stt') ||
      tagsLower.some((t) => t.includes('voice') || t.includes('speech') || t.includes('audio') || t.includes('tts') || t.includes('stt'));

    if (isVoiceItem) {
      score += 120;
    }
  }

  // Popularity small bonus
  const stars = 'stars' in item ? item.stars : 'likes' in item ? item.likes : 0;
  const downloads = 'downloads' in item ? item.downloads : 0;
  const totalPop = (stars || 0) + (downloads || 0);
  if (totalPop > 0 && score > 0) {
    score += Math.min(50, Math.log10(totalPop + 1) * 8);
  }

  return score;
}
