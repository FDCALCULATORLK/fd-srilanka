import fs from 'fs';
import { normalizeTenure, cleanNumber } from './src/services/scraper/core/normalizer.ts';

const html = fs.readFileSync('dfcc.html', 'utf-8');
const regex = /\\"title\\":\\"([^"\\]+)\\",\\"content\\":(\{[^\}]+\})/g;
let match;
const ratesMap = new Map();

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

      let paymentFrequency = 'at_maturity';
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

      if (normalized && rate) {
        // Use a composite key to overwrite older duplicates with newer ones (if they appear later in the JSON)
        const key = `${productName}-${normalized.tenure}-${normalized.unit}-${paymentFrequency}`;
        
        ratesMap.set(key, {
          productName,
          customerType: title.includes('Senior Citizen') ? 'senior_citizen' : 'individual',
          tenure: normalized.tenure,
          tenureUnit: normalized.unit,
          interestRate: rate,
          paymentFrequency: paymentFrequency,
          minimumDeposit: 100000 // default as DFCC usually has 100k
        });
      }
    }
  } catch (e) { }
}

const finalRates = Array.from(ratesMap.values());
console.log(JSON.stringify(finalRates, null, 2));
console.log("Total rates extracted:", finalRates.length);
