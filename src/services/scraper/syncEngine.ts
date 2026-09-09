import { BankConfig, RateSource, ScrapeResult } from './core/sourceInterface';
import { getBankConfig } from './sourceRegistry';
import { validateRatesList } from './core/validator';

export class SyncEngine {
  async testScrape(bankSlug: string): Promise<{ success: boolean, results?: ScrapeResult[], error?: string, bestResult?: ScrapeResult }> {
    const config = getBankConfig(bankSlug);
    if (!config) {
      return { success: false, error: 'Bank not configured for automatic sync' };
    }

    // Sort sources by priority (1 is highest)
    const sortedSources = [...config.sources].sort((a, b) => a.sourcePriority - b.sourcePriority);
    const results: ScrapeResult[] = [];
    let bestResult: ScrapeResult | undefined;

    for (const source of sortedSources) {
      try {
        console.log(`[SyncEngine] Testing source: ${source.sourceName} (${source.sourceType}) for ${bankSlug}`);
        const rawRates = await source.fetchRates();
        const validRates = validateRatesList(rawRates);
        
        const result: ScrapeResult = {
          success: true,
          rates: validRates,
          sourceType: source.sourceType,
          sourcePriority: source.sourcePriority,
          sourceUrl: source.sourceUrl
        };
        
        results.push(result);

        if (validRates.length > 0) {
          console.log(`[SyncEngine] Successfully extracted ${validRates.length} valid rates from ${source.sourceName}`);
          bestResult = result;
          // We found a good source, but in test mode we can either stop or test all.
          // Let's stop at the first successful source to mimic real behavior
          break;
        } else {
          console.log(`[SyncEngine] Source ${source.sourceName} returned 0 valid rates. Trying next...`);
        }
      } catch (e: any) {
        console.log(`[SyncEngine] Source ${source.sourceName} failed: ${e.message}`);
        results.push({
          success: false,
          error: e.message,
          rates: [],
          sourceType: source.sourceType,
          sourcePriority: source.sourcePriority,
          sourceUrl: source.sourceUrl
        });
      }
    }

    if (!bestResult) {
       return { success: false, results, error: 'All configured sources failed to yield valid rates.' };
    }

    return { success: true, results, bestResult };
  }
}
