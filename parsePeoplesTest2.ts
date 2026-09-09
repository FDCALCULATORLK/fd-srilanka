import * as cheerio from 'cheerio';
import fs from 'fs';

const html = fs.readFileSync('peoples.html', 'utf-8');
const $ = cheerio.load(html);

$('.row.row-unset-margin').each((_, element) => {
  const titleEl = $(element).find('.col-md-4');
  const title = titleEl.text().replace(/\s+/g, ' ').trim();
  
  if (title.includes('Fixed deposits') || title.includes("People's Wealth") || title.includes('Parinatha')) {
    console.log("-------------------------------------------------");
    console.log("TITLE:", title);
    
    // Check for effective date in the next column's small tags
    const col8 = $(element).find('.col-md-8');
    const dateText = col8.find('small:contains("w.e.f")').text().trim();
    console.log("DATE:", dateText);
    
    // Or it could be in Parinatha which has multiple sub-tables:
    col8.find('p.heading-small-type2').each((i, p) => {
      console.log("SUBHEADING:", $(p).text().trim());
      const pNext = $(p).next('p');
      if (pNext.text().includes('w.e.f')) {
        console.log("SUB-DATE:", pNext.text().trim());
      }
    });

    const tables = col8.find('table');
    tables.each((tableIdx, table) => {
       console.log("TABLE", tableIdx);
       $(table).find('tr').each((rowIdx, tr) => {
          const rowData = [];
          $(tr).find('td, th').each((_, td) => {
             rowData.push($(td).text().replace(/\s+/g, ' ').trim());
          });
          console.log(rowIdx, ":", rowData.join(" | "));
       });
    });
  }
});
