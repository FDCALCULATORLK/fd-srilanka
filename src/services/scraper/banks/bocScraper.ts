import * as cheerio from 'cheerio';
import { BankScraper, ScrapedRate } from '../core/scraperInterface';
import { normalizeTenure, cleanNumber } from '../core/normalizer';

export class BocScraper implements BankScraper {
  bankSlug = 'boc';
  sourceUrl = 'https://boc.lk/rates-and-tariffs'; // Official rates page

  async scrape(): Promise<ScrapedRate[]> {
    const rates: ScrapedRate[] = [];
    
    try {
      const response = await fetch(this.sourceUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
      }

      const html = await response.text();
      
      // Safety check for CloudFront/WAF blocks
      if (html.includes('403 ERROR') && html.includes('CloudFront')) {
        throw new Error('Access blocked by CloudFront WAF. Google Cloud IPs are restricted.');
      }

      const $ = cheerio.load(html);

      // Example DOM Parsing Logic (This would target BOC's actual table structure if accessible)
      // Since BOC is currently WAF-blocking datacenter IPs, this logic is theoretical 
      // but correctly typed to parse standard bank tables.
      $('table.rates-table tr').each((_, row) => {
        const columns = $(row).find('td');
        if (columns.length >= 3) {
          const tenureRaw = $(columns[0]).text();
          const interestRaw = $(columns[1]).text(); // Assuming maturity

          const normalized = normalizeTenure(tenureRaw);
          const interestRate = cleanNumber(interestRaw);

          if (normalized && interestRate) {
            rates.push({
              productName: `BOC Fixed Deposit - ${tenureRaw.trim()}`,
              customerType: 'individual',
              tenure: normalized.tenure,
              tenureUnit: normalized.unit,
              interestRate: interestRate,
              paymentFrequency: 'at_maturity',
              minimumDeposit: 10000 // Common BOC default
            });
          }
        }
      });

      return rates;
    } catch (error: any) {
      console.error(`[BocScraper] Failed to scrape:`, error.message);
      throw error;
    }
  }
}
