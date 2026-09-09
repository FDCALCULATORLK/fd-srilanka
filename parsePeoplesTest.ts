import * as cheerio from 'cheerio';
import fs from 'fs';

const html = fs.readFileSync('peoples.html', 'utf-8');
const $ = cheerio.load(html);

const rates = [];

$('.row.row-unset-margin').each((_, element) => {
  const titleEl = $(element).find('.col-md-4 h4, .col-md-4 p');
  const title = titleEl.text().replace(/\s+/g, ' ').trim();
  
  const tables = $(element).find('table');
  if (tables.length > 0) {
    console.log("Found table block for:", title);
  }
});

