import fs from 'fs';

const html = fs.readFileSync('dfcc.html', 'utf-8');

// Unescape the whole JSON string if it is embedded in a string, 
// or just regex the escaped version.
const regex = /\\"title\\":\\"([^"\\]+)\\",\\"content\\":(\{[^\}]+\})/g;
let match;
const rates = [];

while ((match = regex.exec(html)) !== null) {
  try {
    const title = match[1];
    // Remove escapes from the content block so JSON.parse can read it
    const cleanContent = match[2].replace(/\\"/g, '"');
    const content = JSON.parse(cleanContent);
    
    if (title.includes("Fixed Deposit") || title.includes("Senior Citizen")) {
      rates.push({ title, content });
    }
  } catch (e) {
    console.error("Parse error", e);
  }
}

console.log(JSON.stringify(rates, null, 2));
