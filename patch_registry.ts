import fs from 'fs';
const content = fs.readFileSync('src/services/scraper/sourceRegistry.ts', 'utf8');

const importRegex = /import { SampathScraper } from '.\/banks\/sampathScraper';/;
const importReplace = `import { SampathScraper } from './banks/sampathScraper';
import { NdbScraper } from './banks/ndbScraper';`;

const mapRegex = /'sampath-bank': \{([\s\S]*?)new RateHiveAggregator\('sampath-bank'\)\n    \]\n  \}/;
const mapReplace = `'sampath-bank': {
    bankSlug: 'sampath-bank',
    bankName: 'Sampath Bank',
    sources: [
      new AdapterSource(new SampathScraper(), 'Sampath Official', 'official_pdf', 3),
      new RateHiveAggregator('sampath-bank')
    ]
  },
  'ndb': {
    bankSlug: 'ndb',
    bankName: 'NDB Bank',
    sources: [
      new AdapterSource(new NdbScraper(), 'NDB Official HTML', 'official_html', 1),
      new RateHiveAggregator('ndb')
    ]
  }`;

let replaced = content.replace(importRegex, importReplace);
replaced = replaced.replace(mapRegex, mapReplace);
fs.writeFileSync('src/services/scraper/sourceRegistry.ts', replaced);
