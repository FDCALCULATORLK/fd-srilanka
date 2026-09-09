import { RateSource, BankConfig } from './core/sourceInterface';
import { BocScraper } from './banks/bocScraper';
import { CommercialScraper } from './banks/commercialScraper';
import { SampathScraper } from './banks/sampathScraper';
import { NdbScraper } from './banks/ndbScraper';
import { DfccScraper } from './banks/dfccScraper';
import { PeoplesScraper } from './banks/peoplesScraper';
import { RateHiveAggregator } from './sources/aggregators/rateHiveSource';
import { ScrapedRate } from './core/scraperInterface';

// Adapt old BankScraper to RateSource
class AdapterSource implements RateSource {
  sourceName: string;
  sourceType: import('./core/sourceInterface').SourceType;
  sourcePriority: import('./core/sourceInterface').SourcePriority;
  sourceUrl: string;
  private scraper: any;

  constructor(scraper: any, name: string, type: import('./core/sourceInterface').SourceType, priority: import('./core/sourceInterface').SourcePriority) {
    this.scraper = scraper;
    this.sourceName = name;
    this.sourceType = type;
    this.sourcePriority = priority;
    this.sourceUrl = scraper.sourceUrl;
  }

  async fetchRates(): Promise<ScrapedRate[]> {
    return this.scraper.scrape();
  }
}

export const bankConfigs: Record<string, BankConfig> = {
  'boc': {
    bankSlug: 'boc',
    bankName: 'Bank of Ceylon',
    sources: [
      new AdapterSource(new BocScraper(), 'BOC Official', 'official_html', 2),
      new RateHiveAggregator('boc')
    ]
  },
  'commercial-bank': {
    bankSlug: 'commercial-bank',
    bankName: 'Commercial Bank of Sri Lanka',
    sources: [
      new AdapterSource(new CommercialScraper(), 'ComBank Official', 'official_html', 2),
      new RateHiveAggregator('commercial-bank')
    ]
  },
  'sampath-bank': {
    bankSlug: 'sampath-bank',
    bankName: 'Sampath Bank',
    sources: [
      new AdapterSource(new SampathScraper(), 'Sampath Official', 'official_pdf', 3),
      new RateHiveAggregator('sampath-bank')
    ]
  },
  'ndb': {
    bankSlug: 'ndb',
    bankName: 'NDB Bank',
    sources: [
      new AdapterSource(new NdbScraper(), 'NDB Official HTML', 'official_html', 1),
      new RateHiveAggregator('ndb')
    ]
  },
  'dfcc': {
    bankSlug: 'dfcc',
    bankName: 'DFCC Bank',
    sources: [
      new AdapterSource(new DfccScraper(), 'DFCC Official JSON payload', 'official_html', 1),
      new RateHiveAggregator('dfcc')
    ]
  },
  'peoples-bank': {
    bankSlug: 'peoples-bank',
    bankName: 'People\'s Bank',
    sources: [
      new AdapterSource(new PeoplesScraper(), 'People\'s Bank Official HTML', 'official_html', 1),
      new RateHiveAggregator('peoples-bank')
    ]
  }
};

export function getBankConfig(bankSlug: string): BankConfig | null {
  return bankConfigs[bankSlug] || null;
}
