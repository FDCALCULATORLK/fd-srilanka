import { RateSource, SourcePriority, SourceType } from '../../core/sourceInterface';
import { ScrapedRate } from '../../core/scraperInterface';
import * as cheerio from 'cheerio';
import { normalizeTenure, cleanNumber } from '../../core/normalizer';

export class RateHiveAggregator implements RateSource {
  sourceName = 'RateHive Aggregator';
  sourceType: SourceType = 'trusted_aggregator';
  sourcePriority: SourcePriority = 4;
  sourceUrl: string;
  private bankSlug: string;

  constructor(bankSlug: string) {
    this.bankSlug = bankSlug;
    this.sourceUrl = `https://mock-ratehive.com/bank/${bankSlug}`;
  }

  async fetchRates(): Promise<ScrapedRate[]> {
    console.log(`[RateHiveAggregator] Simulating fetch for ${this.bankSlug} from ${this.sourceUrl}`);
    // Since we don't have a real RateHive endpoint, we'll simulate an aggregator returning parsed rates
    // To prove the architecture, we will return a mock array, or if it were real we would fetch and cheerio load
    
    // Simulating network delay
    await new Promise(r => setTimeout(r, 500));

    // Return dummy data reflecting standard expected returns so we can test the fallback priority
    // BOC example
    if (this.bankSlug === 'boc') {
      return [
        {
          productName: `RateHive Aggregated BOC 12 Months`,
          customerType: 'individual',
          tenure: 12,
          tenureUnit: 'months',
          interestRate: 8.5,
          paymentFrequency: 'at_maturity',
          minimumDeposit: 10000
        }
      ];
    }
    
    return [];
  }
}
