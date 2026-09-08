import * as cheerio from 'cheerio';
import { BankScraper, ScrapedRate } from '../core/scraperInterface';
import { normalizeTenure, cleanNumber } from '../core/normalizer';

export class SampathScraper implements BankScraper {
  bankSlug = 'sampath-bank';
  sourceUrl = 'https://www.sampath.lk/rates-and-charges';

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
        throw new Error('Access blocked by CloudFront WAF.');
      }

      const $ = cheerio.load(html);

      // Check if they use a PDF for interest rates instead of HTML tables
      const pdfLink = $('a').filter((_, el) => {
        const text = $(el).text().toLowerCase();
        return text.includes('download interest rates') || text.includes('interest_rates');
      }).attr('href');

      if (pdfLink && pdfLink.endsWith('.pdf')) {
        throw new Error(`Sampath Bank publishes interest rates as a PDF document (${pdfLink}) rather than HTML tables. HTML parsing is not possible for this bank without a PDF extraction engine.`);
      }

      // Fallback: We attempt to find the Fixed Deposit rates table anyway in case they update the site
      let foundTables = false;

      
      $('table tr').each((_, row) => {
        const columns = $(row).find('td');
        if (columns.length >= 2) {
          const text1 = $(columns[0]).text().trim();
          const text2 = $(columns[1]).text().trim();
          
          const normalized = normalizeTenure(text1);
          const interestRate = cleanNumber(text2);

          // Usually FD tables have 3 columns: Tenure, Monthly, Maturity. 
          // We will attempt to parse maturity if available.
          let maturityRate = interestRate;
          let paymentFrequency: 'at_maturity' | 'monthly' = 'at_maturity';

          if (columns.length >= 3) {
             const text3 = $(columns[2]).text().trim();
             const rate3 = cleanNumber(text3);
             if (rate3 && !isNaN(rate3)) {
               // Usually column 1 is monthly, column 2 is maturity, depending on bank.
               // We will just capture what we can for this demo architecture.
               maturityRate = rate3; 
             }
          }

          if (normalized && maturityRate && maturityRate > 0 && maturityRate < 35) {
            foundTables = true;
            rates.push({
              productName: `Sampath Fixed Deposit - ${text1}`,
              customerType: 'individual',
              tenure: normalized.tenure,
              tenureUnit: normalized.unit,
              interestRate: maturityRate,
              paymentFrequency: paymentFrequency,
              minimumDeposit: 100000 // Sample minimum
            });
          }
        }
      });

      if (!foundTables) {
        // If we couldn't parse the HTML table, it's possible the data is rendered client-side or we missed the exact CSS selector.
        throw new Error('Successfully fetched page, but could not parse FD rates from the HTML structure.');
      }

      return rates;
    } catch (error: any) {
      console.error(`[SampathScraper] Failed to scrape:`, error.message);
      throw error;
    }
  }
}
