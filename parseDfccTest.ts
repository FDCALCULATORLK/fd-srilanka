import * as cheerio from 'cheerio';
import fs from 'fs';

const html = fs.readFileSync('dfcc.html', 'utf-8');
const $ = cheerio.load(html);

const scripts = $('script').toArray();
let jsonStr = '';

for (const script of scripts) {
  const content = $(script).html();
  if (content && content.includes('window.__INITIAL_STATE__')) {
    jsonStr = content;
    break;
  }
}

if (!jsonStr) {
  // Check for Vue or other patterns
  for (const script of scripts) {
    const content = $(script).html();
    if (content && content.includes('{"id":')) {
      // it might be a laravel livewire payload or Inertia page
      console.log("Found JSON in script tag. Length:", content.length);
      jsonStr = content;
      break;
    }
  }
}

if (jsonStr) {
  // write the script content to a file to analyze
  fs.writeFileSync('dfcc_payload.json', jsonStr);
  console.log('Saved payload to dfcc_payload.json');
} else {
  console.log('No JSON payload found in script tags.');
}
