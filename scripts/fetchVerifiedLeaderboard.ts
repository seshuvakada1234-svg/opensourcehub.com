import fs from 'node:fs';
import path from 'node:path';
import { llmStatsService } from '../src/services/llmStats.service';

async function generateSnapshot() {
  console.log('[Snapshot Generator] Fetching real live ZeroEval / LLM Stats data...');
  try {
    const data = await llmStatsService.getLeaderboard(true);
    if (data && Array.isArray(data.models) && data.models.length > 0) {
      const publicDataDir = path.join(process.cwd(), 'public', 'data');
      if (!fs.existsSync(publicDataDir)) {
        fs.mkdirSync(publicDataDir, { recursive: true });
      }
      const outPath = path.join(publicDataDir, 'verifiedLeaderboard.json');
      fs.writeFileSync(outPath, JSON.stringify(data, null, 2), 'utf-8');
      console.log(`[Snapshot Generator] Successfully saved ${data.models.length} authentic models (${data.openModelsCount} open weights) to ${outPath}`);
    } else {
      console.warn('[Snapshot Generator] No models received from official API.');
    }
  } catch (err: any) {
    console.error('[Snapshot Generator] Error generating build-time snapshot:', err?.message || err);
  }
}

generateSnapshot();
