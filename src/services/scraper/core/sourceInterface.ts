import { ScrapedRate } from './scraperInterface';

export type SourceType = 'official_api' | 'official_html' | 'official_pdf' | 'trusted_aggregator' | 'manual';
export type SourcePriority = 1 | 2 | 3 | 4 | 5;

export interface RateSource {
  sourceName: string;
  sourceType: SourceType;
  sourcePriority: SourcePriority;
  sourceUrl: string;
  fetchRates(): Promise<ScrapedRate[]>;
}

export interface BankConfig {
  bankSlug: string;
  bankName: string;
  sources: RateSource[];
}

export interface ScrapeResult {
  success: boolean;
  rates: ScrapedRate[];
  sourceType: SourceType;
  sourcePriority: SourcePriority;
  sourceUrl: string;
  error?: string;
}
