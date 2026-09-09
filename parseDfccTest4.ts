import fs from 'fs';

const html = fs.readFileSync('dfcc.html', 'utf-8');
const regex = /\\"title\\":\\"([^"\\]+)\\",\\"content\\":(\{[^\}]+\})/g;
let match;
const rates = [];

while ((match = regex.exec(html)) !== null) {
  try {
    const title = match[1];
    const cleanContent = match[2].replace(/\\"/g, '"');
    const content = JSON.parse(cleanContent);
    
    // Ignore foreign currency for this local FD context unless specified, to reduce noise
    if (title.includes("Fixed Deposit") || title.includes("Senior Citizen")) {
      if (!title.includes("Foreign Currency") && !title.includes("USD")) {
        rates.push({ title, content });
      }
    }
  } catch (e) { }
}

fs.writeFileSync('dfcc_parsed_rates.json', JSON.stringify(rates, null, 2));
console.log("Found", rates.length, "rates");
