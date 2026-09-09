import * as cheerio from 'cheerio';
import fs from 'fs';
import { normalizeTenure, cleanNumber } from './src/services/scraper/core/normalizer.ts';

const html = fs.readFileSync('ndb.html', 'utf-8');
const $ = cheerio.load(html);

const rates = [];
let currentTenureStr = '';

$('#fixeddeposits tbody tr').each((_, row) => {
  const cols = $(row).find('td');
  
  if (cols.length === 0) return;

  let productStr, rateStr;

  if (cols.length === 4) {
    currentTenureStr = $(cols[0]).text().trim();
    productStr = $(cols[1]).text().trim();
    rateStr = $(cols[2]).text().trim();
  } else if (cols.length === 3) {
    productStr = $(cols[0]).text().trim();
    rateStr = $(cols[1]).text().trim();
  } else {
    return;
  }

  const normalized = normalizeTenure(currentTenureStr);
  const rate = cleanNumber(rateStr);

  if (normalized && rate) {
    rates.push({ tenureStr: currentTenureStr, normalized, productStr, rate });
  }
});

console.log(JSON.stringify(rates, null, 2));
