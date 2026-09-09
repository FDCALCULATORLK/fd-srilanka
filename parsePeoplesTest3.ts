import * as cheerio from 'cheerio';
import fs from 'fs';
import { normalizeTenure, cleanNumber } from './src/services/scraper/core/normalizer.ts';

const html = fs.readFileSync('peoples.html', 'utf-8');
const $ = cheerio.load(html);

const rates = [];

$('.row.row-unset-margin').each((_, element) => {
  const titleEl = $(element).find('.col-md-4');
  const rawTitle = titleEl.text().replace(/\s+/g, ' ').trim();
  
  if (rawTitle.includes('Fixed deposits') || rawTitle.includes("People's Wealth") || rawTitle.includes('Parinatha')) {
    
    // Parse minimum deposit from the title
    let minDeposit = 0;
    const minMatch = rawTitle.match(/Rs\.?\s*([\d,]+)/i);
    if (minMatch) {
      minDeposit = cleanNumber(minMatch[1]) || 0;
    }

    let baseProductName = 'Peoples Bank Fixed Deposit';
    let customerType = 'individual';
    if (rawTitle.includes("People's Wealth")) {
      baseProductName = "Peoples Bank People's Wealth FD";
    } else if (rawTitle.includes('Parinatha')) {
      baseProductName = "Peoples Bank Parinatha FD";
      customerType = 'senior_citizen';
    }

    const col8 = $(element).find('.col-md-8');
    
    // Look for effective date
    let effectiveDate = col8.find('small:contains("w.e.f")').first().text().replace('(w.e.f', '').replace(')', '').trim();
    if (!effectiveDate) {
      effectiveDate = col8.find('p:contains("w.e.f")').first().text().replace('(w.e.f', '').replace(')', '').trim();
    }
    
    const subheadings = [];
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
          if (rowIdx === 0) return; // skip header
          
          const rowData = [];
          $(tr).find('td').each((_, td) => {
             rowData.push($(td).text().replace(/\s+/g, ' ').trim());
          });
          
          if (rowData.length >= 2) {
            const tenureStr = rowData[0];
            const normalized = normalizeTenure(tenureStr);
            if (!normalized) return;
            
            // Maturity Rate (Col 1)
            // Values look like "6.75% 6.96% (AER)" or "-"
            const matStr = rowData[1].split('%')[0]; 
            const matRate = cleanNumber(matStr);
            if (matRate) {
              rates.push({
                productName: currentProductName,
                customerType,
                tenure: normalized.tenure,
                tenureUnit: normalized.unit,
                interestRate: matRate,
                paymentFrequency: 'at_maturity',
                minimumDeposit: minDeposit,
              });
            }

            // Monthly Rate (Col 2)
            if (rowData.length >= 3) {
              const monStr = rowData[2].split('%')[0];
              const monRate = cleanNumber(monStr);
              if (monRate) {
                rates.push({
                  productName: currentProductName,
                  customerType,
                  tenure: normalized.tenure,
                  tenureUnit: normalized.unit,
                  interestRate: monRate,
                  paymentFrequency: 'monthly',
                  minimumDeposit: minDeposit,
                });
              }
            }
          }
       });
    });
  }
});

console.log(JSON.stringify(rates, null, 2));
console.log("Total Rates:", rates.length);
