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
  const nameLower = (item?.name || '').toLowerCase();
  const descLower = (item?.description || '').toLowerCase();
  const fullDescLower = ('fullDescription' in item && typeof (item as any).fullDescription === 'string') ? (item as any).fullDescription.toLowerCase() : '';
  const categoryLower = ('category' in item && typeof (item as any).category === 'string') ? (item as any).category.toLowerCase() : '';
  const tagsLower = ('tags' in item && Array.isArray((item as any).tags)) ? (item as any).tags.filter((t: any) => typeof t === 'string').map((t: string) => t.toLowerCase()).join(' ') : '';
  const readmeLower = ('readmeMarkdown' in item && typeof (item as any).readmeMarkdown === 'string') ? (item as any).readmeMarkdown.toLowerCase() : '';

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

export interface BadgeInfo {
  type: 'trending_today' | 'trending_week' | 'most_starred' | 'fastest_growing' | 'new';
  label: string;
  icon: string;
  colorClass: string;
}

export function getItemBadges(item: AnyItem, period: 'today' | 'week' = 'today'): BadgeInfo[] {
  if (!item) return [];
  const badges: BadgeInfo[] = [];

  const rawItem = item as any;
  const trendingRank = rawItem.trendingRank || rawItem.rank || 99;
  const stars = 'stars' in item ? (item.stars || 0) : 'likes' in item ? (item.likes || 0) : 0;
  const downloads = 'downloads' in item ? (item.downloads || 0) : 0;
  const forks = 'forks' in item ? (item.forks || 0) : 0;
  const itemUpdatedAt = 'updatedAt' in item ? item.updatedAt : rawItem.updatedAt;
  const updatedAt = itemUpdatedAt ? new Date(itemUpdatedAt).getTime() : 0;
  const now = Date.now();
  const daysOld = updatedAt ? (now - updatedAt) / (1000 * 60 * 60 * 24) : 999;

  const badgePreset = rawItem.badgePreset;

  // Explicit preset check from Homepage KV Service
  if (badgePreset === 'homepage:trending:today') {
    badges.push({
      type: 'trending_today',
      label: 'Trending Today',
      icon: '🔥',
      colorClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    });
  } else if (badgePreset === 'homepage:trending:week') {
    badges.push({
      type: 'trending_week',
      label: 'Trending This Week',
      icon: '📈',
      colorClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
    });
  } else if (badgePreset === 'homepage:most-starred') {
    badges.push({
      type: 'most_starred',
      label: 'Most Starred',
      icon: '⭐',
      colorClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
    });
  } else if (badgePreset === 'homepage:fastest-growing') {
    badges.push({
      type: 'fastest_growing',
      label: 'Fastest Growing',
      icon: '🚀',
      colorClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
    });
  } else if (badgePreset === 'homepage:new') {
    badges.push({
      type: 'new',
      label: 'New',
      icon: '🆕',
      colorClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    });
  } else {
    // 1. Trending Today / Week Badges
    if (period === 'today' && (trendingRank <= 5 || rawItem.trendingPeriod === 'today')) {
      badges.push({
        type: 'trending_today',
        label: 'Trending Today',
        icon: '🔥',
        colorClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      });
    } else if (period === 'week' && (trendingRank <= 15 || rawItem.trendingPeriod === 'week')) {
      badges.push({
        type: 'trending_week',
        label: 'Trending This Week',
        icon: '📈',
        colorClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
      });
    } else if (trendingRank <= 5) {
      badges.push({
        type: 'trending_today',
        label: 'Trending Today',
        icon: '🔥',
        colorClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      });
    } else if (trendingRank <= 15) {
      badges.push({
        type: 'trending_week',
        label: 'Trending This Week',
        icon: '📈',
        colorClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
      });
    }

    // 2. Most Starred
    if (stars >= 15000 || downloads >= 50000) {
      badges.push({
        type: 'most_starred',
        label: 'Most Starred',
        icon: '⭐',
        colorClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
      });
    }

    // 3. Fastest Growing
    if (forks >= 2000 || (downloads >= 20000 && daysOld < 30) || (stars >= 5000 && daysOld < 14)) {
      badges.push({
        type: 'fastest_growing',
        label: 'Fastest Growing',
        icon: '🚀',
        colorClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
      });
    }

    // 4. New
    if (daysOld <= 14 || rawItem.isNew) {
      badges.push({
        type: 'new',
        label: 'New',
        icon: '🆕',
        colorClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      });
    }
  }

  return badges;
}

export function calculateRelevanceScore(item: AnyItem, expanded: ExpandedQuery): number {
  if (!item || !expanded) return 0;
  let score = 0;

  const rawQ = (expanded.normalized || expanded.raw.toLowerCase()).trim();
  if (!rawQ) return 0;

  const queryWords = expanded.terms && expanded.terms.length > 0 ? expanded.terms : rawQ.split(/[\s\-_]+/).filter(Boolean);

  const nameLower = (item.name || '').toLowerCase();
  const slugLower = (item.slug || '').toLowerCase();
  const idLower = (item.id || '').toLowerCase();
  const descLower = (item.description || '').toLowerCase();
  const compLower = ('company' in item && typeof (item as any).company === 'string')
    ? (item as any).company.toLowerCase()
    : (item.name ? item.name.toLowerCase() : '');

  const tagsLower = ('tags' in item && Array.isArray(item.tags))
    ? item.tags.filter((t): t is string => typeof t === 'string').map((t) => t.toLowerCase())
    : [];
  const categoryLower = ('category' in item && typeof item.category === 'string')
    ? item.category.toLowerCase()
    : '';
  const langLower = ('language' in item && typeof item.language === 'string')
    ? item.language.toLowerCase()
    : '';
  const licLower = ('license' in item && typeof item.license === 'string')
    ? item.license.toLowerCase()
    : '';
  const fullDescLower = ('fullDescription' in item && typeof (item as any).fullDescription === 'string')
    ? (item as any).fullDescription.toLowerCase()
    : '';
  const readmeLower = ('readmeMarkdown' in item && typeof (item as any).readmeMarkdown === 'string')
    ? (item as any).readmeMarkdown.toLowerCase()
    : '';

  // PRIORITY 1: Exact Title Match
  if (nameLower === rawQ || slugLower === rawQ || idLower === rawQ || idLower.endsWith('/' + rawQ)) {
    score += 10000000;
  }

  // PRIORITY 2: Exact Keyword Match in Repository/Model Name
  if (nameLower.startsWith(rawQ) || slugLower.startsWith(rawQ)) {
    score += 5000000;
  } else if (nameLower.includes(rawQ) || slugLower.includes(rawQ)) {
    score += 2500000;
  } else {
    let wordInTitleCount = 0;
    for (const word of queryWords) {
      if (word.length >= 2 && (nameLower.includes(word) || slugLower.includes(word))) {
        wordInTitleCount++;
      }
    }
    if (wordInTitleCount > 0) {
      score += wordInTitleCount * 500000;
    }
  }

  // PRIORITY 3: Description Relevance
  if (descLower.includes(rawQ) || fullDescLower.includes(rawQ)) {
    score += 100000;
  } else {
    let wordInDescCount = 0;
    for (const word of queryWords) {
      if (word.length >= 2 && (descLower.includes(word) || fullDescLower.includes(word) || readmeLower.includes(word))) {
        wordInDescCount++;
      }
    }
    if (wordInDescCount > 0) {
      score += wordInDescCount * 20000;
    }
  }

  // PRIORITY 4: Tags / Topics Relevance
  if (tagsLower.some((t) => t === rawQ || t.includes(rawQ)) || categoryLower.includes(rawQ)) {
    score += 80000;
  } else {
    let tagMatchCount = 0;
    for (const word of queryWords) {
      if (word.length >= 2 && (tagsLower.some((t) => t.includes(word)) || categoryLower.includes(word))) {
        tagMatchCount++;
      }
    }
    if (tagMatchCount > 0) {
      score += tagMatchCount * 15000;
    }
  }

  // Check Synonyms (boost matching keywords)
  if (expanded.synonyms && expanded.synonyms.length > 0) {
    for (const syn of expanded.synonyms) {
      const synLower = syn.toLowerCase();
      if (nameLower.includes(synLower)) score += 300000;
      else if (tagsLower.some((t) => t.includes(synLower))) score += 50000;
      else if (descLower.includes(synLower)) score += 15000;
    }
  }

  // Target Filter bonuses (company, language, license)
  if (expanded.targetCompany) {
    const targetCompLower = expanded.targetCompany.toLowerCase();
    if (compLower.includes(targetCompLower) || nameLower.includes(targetCompLower)) {
      score += 100000;
    }
  }
  if (expanded.targetLanguage) {
    const targetLangLower = expanded.targetLanguage.toLowerCase();
    if (langLower.includes(targetLangLower) || tagsLower.some((t) => t.includes(targetLangLower))) {
      score += 100000;
    }
  }
  if (expanded.targetLicense) {
    const targetLicLower = expanded.targetLicense.toLowerCase();
    if (licLower.includes(targetLicLower) || tagsLower.some((t) => t.includes(targetLicLower))) {
      score += 100000;
    }
  }

  // PRIORITY 5: Official Repository or Official Hugging Face Model
  const officialOrgs = [
    'openai', 'meta', 'meta-llama', 'facebook', 'google', 'deepseek-ai', 'deepseek',
    'huggingface', 'anthropic', 'mistralai', 'qwen', 'microsoft', 'nvidia',
    'alibaba', 'bytedance', 'zhipuai', 'thudm', 'xai', 'lightricks', 'wan-ai',
    'tencent', 'hpcaitech', 'stabilityai', 'apple', 'cloudflare', 'infiniflow', 'hkuds'
  ];
  const isOfficial =
    officialOrgs.includes(compLower) ||
    ('verified' in item && (item as any).verified) ||
    compLower.includes('official');

  if (isOfficial) {
    score += 30000;
  }

  // PRIORITY 6: GitHub Stars
  const stars = 'stars' in item ? (item.stars || 0) : 0;
  if (stars > 0) {
    score += Math.min(10000, Math.log10(stars + 1) * 2000);
  }

  // PRIORITY 7: GitHub Forks
  const forks = 'forks' in item ? (item.forks || 0) : 0;
  if (forks > 0) {
    score += Math.min(5000, Math.log10(forks + 1) * 1000);
  }

  // PRIORITY 8: GitHub Watchers / Contributors
  const contributors = 'contributorsCount' in item ? (item.contributorsCount || 0) : 0;
  if (contributors > 0) {
    score += Math.min(2500, Math.log10(contributors + 1) * 500);
  }

  // PRIORITY 9: Hugging Face Downloads
  const downloads = 'downloads' in item ? (item.downloads || 0) : 0;
  if (downloads > 0) {
    score += Math.min(8000, Math.log10(downloads + 1) * 1600);
  }

  // PRIORITY 10: Hugging Face Likes
  const likes = 'likes' in item ? (item.likes || 0) : 0;
  if (likes > 0) {
    score += Math.min(4000, Math.log10(likes + 1) * 800);
  }

  // PRIORITY 11: Recent Updates
  const rawItem = item as any;
  const itemUpdatedAt = 'updatedAt' in item ? item.updatedAt : rawItem.updatedAt;
  const updatedAt = itemUpdatedAt ? new Date(itemUpdatedAt).getTime() : 0;
  if (updatedAt > 0) {
    const daysOld = (Date.now() - updatedAt) / (1000 * 60 * 60 * 24);
    if (daysOld <= 7) score += 2000;
    else if (daysOld <= 30) score += 1000;
    else if (daysOld <= 90) score += 500;
  }

  // PRIORITY 12: Trending Bonus (SMALL BONUS ONLY - Max 100 points!)
  const trendingRank = rawItem.trendingRank || rawItem.rank;
  if (trendingRank && trendingRank <= 20) {
    score += Math.max(0, 100 - trendingRank * 5);
  }

  return score;
}
