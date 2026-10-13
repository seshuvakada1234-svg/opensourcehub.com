import { kvSearchService } from '../src/services/kvSearchService';
import { dataSyncEngine } from '../src/services/dataSyncEngine';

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

  const q = (req.query?.q || '').toString().toLowerCase().trim();
  const typeFilter = (req.query?.type || 'all').toString().toLowerCase();

  try {
    let results: any[] = [];
    let fromCache = false;

    if (q) {
      const searchRes = await kvSearchService.searchWithKVCache(q);
      results = searchRes.items || [];
      fromCache = searchRes.fromCache;
    } else {
      results = dataSyncEngine.getItems();
    }

    if (typeFilter !== 'all') {
      results = results.filter((item: any) => item.type === typeFilter);
    }

    const ranked = results.map((item: any, idx: number) => ({
      ...item,
      rank: idx + 1
    }));

    return res.status(200).json({
      success: true,
      total: ranked.length,
      count: ranked.length,
      query: q,
      isLiveData: true,
      fromCache,
      lastSyncedAt: dataSyncEngine.getLastSyncedAt(),
      items: ranked,
      results: ranked
    });
  } catch (err: any) {
    console.error('[Vercel Serverless Search Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to process search query in serverless function',
      details: err?.message || 'Unknown error'
    });
  }
}
