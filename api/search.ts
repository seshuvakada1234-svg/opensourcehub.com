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
  if (q.length > 300) return res.status(400).json({ success: false, error: 'Search query exceeds 300 characters' });
  const typeFilter = (req.query?.type || 'all').toString().toLowerCase();

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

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

    const category = String(req.query?.category || 'all');
    const company = String(req.query?.company || 'all');
    if (category !== 'all') results = results.filter(item => item.category === category);
    if (company !== 'all') results = results.filter(item => item.companyId === company || String(item.company || '').toLowerCase() === company.toLowerCase());
    if (req.query?.isOpenSourceOnly === 'true') results = results.filter(item => item.type === 'company' || item.isOpenSource === true);
    const ranked = results.map((item: any, idx: number) => ({
      ...item,
      rank: idx + 1
    }));

    return res.status(200).json({
      success: true,
      total: ranked.length,
      count: ranked.length,
      query: q,
      isLiveData: Boolean(q) && !fromCache,
      fromCache,
      lastSyncedAt: dataSyncEngine.getLastSyncedAt(),
      items: ranked,
      results: ranked
    });
  } catch (err: any) {
    console.error('[Vercel Serverless Search Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to process search query in serverless function'
    });
  }
}
