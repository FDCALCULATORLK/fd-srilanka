import * as cheerio from 'cheerio';
import { BankScraper, ScrapedRate } from '../core/scraperInterface';
import { normalizeTenure, cleanNumber } from '../core/normalizer';

export class CommercialScraper implements BankScraper {
  bankSlug = 'commercial-bank';
  sourceUrl = 'https://www.combank.lk/rates-tariffs'; // Official rates page

  async scrape(): Promise<ScrapedRate[]> {
    const rates: ScrapedRate[] = [];
    
    try {
      const response = await fetch(this.sourceUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'text/html'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
      }

      const html = await response.text();

      // WAF Detection
      if (html.includes('403 ERROR') && html.includes('CloudFront')) {
        throw new Error('Access blocked by CloudFront WAF. Google Cloud IPs are restricted.');
      }

      const $ = cheerio.load(html);

      // Example Parsing Logic (Theoretical for ComBank table structure)
      $('div.rates-container table tr').each((_, row) => {
        const cols = $(row).find('td');
        if (cols.length >= 2) {
          const tenureStr = $(cols[0]).text();
          const rateStr = $(cols[1]).text();

          const normalized = normalizeTenure(tenureStr);
          const interestRate = cleanNumber(rateStr);

          if (normalized && interestRate) {
            rates.push({
              productName: `Commercial Bank FD - ${tenureStr.trim()}`,
              customerType: 'individual',
              tenure: normalized.tenure,
              tenureUnit: normalized.unit,
              interestRate: interestRate,
              paymentFrequency: 'at_maturity',
              minimumDeposit: 10000 
            });
          }
        }
      });

      return rates;
    } catch (error: any) {
      console.error(`[CommercialScraper] Failed to scrape:`, error.message);
      throw error;
    }
  }
}
