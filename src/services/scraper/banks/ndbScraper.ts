import * as cheerio from 'cheerio';
import { BankScraper, ScrapedRate } from '../core/scraperInterface';
import { normalizeTenure, cleanNumber } from '../core/normalizer';

export class NdbScraper implements BankScraper {
  bankSlug = 'ndb';
  sourceUrl = 'https://www.ndbbank.com/rates/interest-rates-on-deposits';

  private getPaymentFrequency(productStr: string): 'at_maturity' | 'monthly' | 'quarterly' | 'annually' {
    const str = productStr.toLowerCase();
    if (str.includes('monthly')) return 'monthly';
    if (str.includes('quarterly')) return 'quarterly';
    if (str.includes('annually')) return 'annually';
    return 'at_maturity';
  }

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
      
      if (html.includes('403 ERROR') || html.includes('CloudFront')) {
        throw new Error('Access blocked by CloudFront WAF.');
      }
      
      const $ = cheerio.load(html);
      let currentTenureStr = '';

      $('#fixeddeposits tbody tr').each((_, row) => {
        const cols = $(row).find('td');
        if (cols.length === 0) return;

        let productStr = '';
        let rateStr = '';

        if (cols.length === 4) {
          currentTenureStr = $(cols[0]).text().trim();
          productStr = $(cols[1]).text().trim();
          rateStr = $(cols[2]).text().trim(); // Column 2 is Min Rate, 3 is AER
        } else if (cols.length === 3) {
          productStr = $(cols[0]).text().trim();
          rateStr = $(cols[1]).text().trim();
        } else {
          return; // Unexpected format
        }

        const normalized = normalizeTenure(currentTenureStr);
        const rate = cleanNumber(rateStr);

        if (normalized && rate && rate > 0 && rate <= 35) {
          let productName = 'NDB Fixed Deposit';
          let minDeposit = 100000;
          
          if (productStr.toLowerCase().includes('neos')) {
            productName = 'NDB Neos FD';
          } else if (productStr.toLowerCase().includes('certificate')) {
            productName = 'NDB Certificate of Deposit';
            minDeposit = 1000000;
          }

          rates.push({
            productName,
            customerType: 'individual',
            tenure: normalized.tenure,
            tenureUnit: normalized.unit,
            interestRate: rate,
            paymentFrequency: this.getPaymentFrequency(productStr),
            minimumDeposit: minDeposit
          });
        }
      });

      if (rates.length === 0) {
        throw new Error('Successfully fetched page, but could not parse FD rates from the HTML structure.');
      }

      return rates;
    } catch (error: any) {
      console.error(`[NdbScraper] Failed to scrape:`, error.message);
      throw error;
    }
  }
}
