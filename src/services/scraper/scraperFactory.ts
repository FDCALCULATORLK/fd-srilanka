import { BankScraper } from './core/scraperInterface';
import { BocScraper } from './banks/bocScraper';
import { CommercialScraper } from './banks/commercialScraper';
import { SampathScraper } from './banks/sampathScraper';

export function getScraper(bankSlug: string): BankScraper | null {
  switch (bankSlug) {
    case 'boc':
      return new BocScraper();
    case 'commercial-bank':
      return new CommercialScraper();
    case 'sampath-bank':
      return new SampathScraper();
    default:
      return null;
  }
}

