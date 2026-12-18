import { llmStatsService } from '../src/services/llmStats.service';

export default async function handler(req: any, res: any) {
  // CORS & Preflight headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Cache-Control, Pragma, Accept');
  res.setHeader('Access-Control-Max-Age', '86400');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const forceRefresh = req.query?.refresh === 'true';

    // Prevent 304 Not Modified caching issues
    if (forceRefresh) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');
    }

    const data = await llmStatsService.getLeaderboard(forceRefresh);

    if (data.status === 'error' && data.models.length === 0) {
      const statusCode = data.debug?.httpStatus && data.debug.httpStatus >= 400 ? data.debug.httpStatus : 502;
      return res.status(statusCode).json(data);
    }

    return res.status(200).json(data);
  } catch (err: any) {
    console.error('[Vercel Serverless Leaderboard Error]:', err);
    return res.status(500).json({
      source: 'LLM_STATS',
      sourceUrl: 'https://llm-stats.com',
      retrievedAt: new Date().toISOString(),
      status: 'error',
      totalModels: 0,
      openModelsCount: 0,
      models: [],
      cached: false,
      error: 'Failed to fetch leaderboard data in serverless function'
    });
  }
}
