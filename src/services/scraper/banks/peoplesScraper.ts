import * as cheerio from 'cheerio';
import { BankScraper, ScrapedRate } from '../core/scraperInterface';
import { normalizeTenure, cleanNumber } from '../core/normalizer';

export class PeoplesScraper implements BankScraper {
  bankSlug = 'peoples-bank';
  sourceUrl = 'https://www.peoplesbank.lk/interest-rates/';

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
      const $ = cheerio.load(html);

      $('.row.row-unset-margin').each((_, element) => {
        const titleEl = $(element).find('.col-md-4');
        const rawTitle = titleEl.text().replace(/\s+/g, ' ').trim();
        
        if (rawTitle.includes('Fixed deposits') || rawTitle.includes("People's Wealth") || rawTitle.includes('Parinatha')) {
          
          let minDeposit = 0;
          const minMatch = rawTitle.match(/Rs\.?\s*([\d,]+)/i);
          if (minMatch) {
            minDeposit = cleanNumber(minMatch[1]) || 0;
          }

          let baseProductName = 'Peoples Bank Fixed Deposit';
          let customerType: 'individual' | 'senior_citizen' = 'individual';
          if (rawTitle.includes("People's Wealth")) {
            baseProductName = "Peoples Bank People's Wealth FD";
          } else if (rawTitle.includes('Parinatha')) {
            baseProductName = "Peoples Bank Parinatha FD";
            customerType = 'senior_citizen';
          }

          const col8 = $(element).find('.col-md-8');
          
          let effectiveDate = col8.find('small:contains("w.e.f")').first().text().replace('(w.e.f', '').replace(')', '').trim();
          if (!effectiveDate) {
            effectiveDate = col8.find('p:contains("w.e.f")').first().text().replace('(w.e.f', '').replace(')', '').trim();
          }
          if (effectiveDate === '') {
            effectiveDate = undefined;
          }

          const subheadings: string[] = [];
          col8.find('p.heading-small-type2').each((_, p) => {
            subheadings.push($(p).text().trim());
          });

          const tables = col8.find('table');
          tables.each((tableIdx, table) => {
             
             let currentProductName = baseProductName;
             if (baseProductName === 'Peoples Bank Parinatha FD' && subheadings[tableIdx]) {
                 currentProductName = `Peoples Bank Parinatha FD (${subheadings[tableIdx].replace(/\*/g, '').trim()})`;
             }
             
             $(table).find('tr').each((rowIdx, tr) => {
                if (rowIdx === 0) return;
                
                const rowData: string[] = [];
                $(tr).find('td').each((_, td) => {
                   rowData.push($(td).text().replace(/\s+/g, ' ').trim());
                });
                
                if (rowData.length >= 2) {
                  const tenureStr = rowData[0];
                  const normalized = normalizeTenure(tenureStr);
                  if (!normalized) return;
                  
                  const matStr = rowData[1].split('%')[0]; 
                  const matRate = cleanNumber(matStr);
                  if (matRate && matRate > 0 && matRate <= 35) {
                    rates.push({
                      productName: currentProductName,
                      customerType,
                      tenure: normalized.tenure,
                      tenureUnit: normalized.unit,
                      interestRate: matRate,
                      paymentFrequency: 'at_maturity',
                      minimumDeposit: minDeposit,
                      ...(effectiveDate ? { effectiveDate } : {})
                    });
                  }

                  if (rowData.length >= 3) {
                    const monStr = rowData[2].split('%')[0];
                    const monRate = cleanNumber(monStr);
                    if (monRate && monRate > 0 && monRate <= 35) {
                      rates.push({
                        productName: currentProductName,
                        customerType,
                        tenure: normalized.tenure,
                        tenureUnit: normalized.unit,
                        interestRate: monRate,
                        paymentFrequency: 'monthly',
                        minimumDeposit: minDeposit,
                        ...(effectiveDate ? { effectiveDate } : {})
                      });
                    }
                  }
                }
             });
          });
        }
      });

      if (rates.length === 0) {
        throw new Error('Successfully fetched page, but could not parse any FD rates from the HTML.');
      }

      return rates;
    } catch (error: any) {
      console.error(`[PeoplesScraper] Failed to scrape:`, error.message);
      throw error;
    }
  }
}
