import { BankScraper, ScrapedRate } from '../core/scraperInterface';
import { normalizeTenure, cleanNumber } from '../core/normalizer';

export class DfccScraper implements BankScraper {
  bankSlug = 'dfcc';
  sourceUrl = 'https://www.dfcc.lk/personal/pawning/rates-and-tariff?tab=fixed_deposits';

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
      
      const regex = /\\"title\\":\\"([^"\\]+)\\",\\"content\\":(\{[^\}]+\})/g;
      let match;
      const ratesMap = new Map<string, ScrapedRate>();

      while ((match = regex.exec(html)) !== null) {
        try {
          const title = match[1];
          const cleanContent = match[2].replace(/\\"/g, '"');
          const content = JSON.parse(cleanContent);
          
          if ((title.includes("Fixed Deposit") || title.includes("Senior Citizen")) && 
              !title.includes("Foreign Currency") && 
              !title.includes("USD")) {
              
            let tenureStr = content.time_period || content.tenor;
            if (!tenureStr) continue;

            let paymentFrequency: 'at_maturity' | 'monthly' | 'quarterly' | 'annually' = 'at_maturity';
            let rateStr = content.nominal || content.nominal_rate || content.at_maturity;
            
            if (title.includes("Monthly")) {
              paymentFrequency = 'monthly';
              rateStr = content.monthly || rateStr;
            }
            
            let productName = 'DFCC Fixed Deposit';
            if (title.includes('Special')) productName = 'DFCC Special FD';
            if (title.includes('Senior Citizen')) productName = 'DFCC Senior Citizen FD';

            const normalized = normalizeTenure(tenureStr);
            const rate = cleanNumber(rateStr);

            if (normalized && rate && rate > 0 && rate <= 35) {
              const key = `${productName}-${normalized.tenure}-${normalized.unit}-${paymentFrequency}`;
              
              ratesMap.set(key, {
                productName,
                customerType: title.includes('Senior Citizen') ? 'senior_citizen' : 'individual',
                tenure: normalized.tenure,
                tenureUnit: normalized.unit,
                interestRate: rate,
                paymentFrequency,
                minimumDeposit: 0 // Explicitly 0 representing "not published"
              });
            }
          }
        } catch (e) {
          // Skip invalid JSON chunks
        }
      }

      const finalRates = Array.from(ratesMap.values());

      if (finalRates.length === 0) {
        throw new Error('Successfully fetched page, but could not parse any FD rates from the JSON payload in HTML.');
      }

      return finalRates;
    } catch (error: any) {
      console.error(`[DfccScraper] Failed to scrape:`, error.message);
      throw error;
    }
  }
}
