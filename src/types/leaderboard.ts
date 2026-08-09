export type ModalityType = 'llm' | 'image' | 'video' | 'tts' | 'stt';

export interface LeaderboardModel {
  id: string;
  rank: number;
  name: string;
  organization: {
    id: string;
    name: string;
    logo?: string;
  };
  provider: string;
  badge?: 'NEW' | 'UNRELEASED' | 'HOT' | 'OPEN' | null;
  isOpenSource: boolean;
  license?: string;
  modality: ModalityType;
  
  // Modality Input/Output Capabilities
  inModalities: ('text' | 'image' | 'audio' | 'video')[];
  outModalities: ('text' | 'image' | 'audio' | 'video')[];
  
  // Specs
  params?: string; // e.g. '753B', '2.8T', '304B'
  contextLength?: string; // e.g. '1M', '500k', '262k'
  
  // Pricing & Performance
  pricePer1MTokens?: number; // e.g. $7.78, $0.10
  throughputCS?: number; // characters or tokens / sec
  latencySec?: number; // latency in seconds
  
  // Scores (0 - 100 scale or Elo)
  scores: {
    llmStatsScore: number;
    reasoning: number;
    coding: number;
    agent: number;
    codeArena?: number;
    math?: number;
    writing?: number;
    research?: number;
    longContext?: number;
    toolCalling?: number;
  };

  // Image specific
  imageSpecs?: {
    resolution: string; // e.g. '2K', '4K'
    pricePerImage: number; // e.g. $0.0530
    speedPerMin: string; // e.g. '5.1/min'
    latencySec: number; // e.g. 9.22
    textToImageElo: number; // e.g. 446
    imageToImageElo?: number; // e.g. 2866
  };

  // Video specific
  videoSpecs?: {
    resolution: string;
    fps: number;
    maxDurationSec: number;
    pricePerSec: number;
    qualityElo: number;
  };

  // Audio / Speech specific
  audioSpecs?: {
    sampleRate: string;
    werPercent?: number; // Word error rate
    mosScore?: number; // Mean opinion score
    pricePerMin: number;
    latencyMs: number;
  };

  topScores?: Record<string, number>;
  description?: string;
  releaseDate?: string;
}

export interface QuickHighlight {
  id: string;
  badgeText: string;
  modelName: string;
  statValue: string;
  metricLabel: string;
  iconName: string;
}

export interface CategoryCard {
  id: string;
  title: string;
  description: string;
  categoryKey: string;
  iconName: string;
  modelCount: number;
  topModel: string;
}
