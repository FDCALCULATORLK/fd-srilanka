import fs from 'fs';
const content = fs.readFileSync('src/services/scraper/sourceRegistry.ts', 'utf8');

const importRegex = /import { NdbScraper } from '.\/banks\/ndbScraper';/;
const importReplace = `import { NdbScraper } from './banks/ndbScraper';
import { DfccScraper } from './banks/dfccScraper';`;

const mapRegex = /'ndb': \{([\s\S]*?)new RateHiveAggregator\('ndb'\)\n    \]\n  \}/;
const mapReplace = `'ndb': {
    bankSlug: 'ndb',
    bankName: 'NDB Bank',
    sources: [
      new AdapterSource(new NdbScraper(), 'NDB Official HTML', 'official_html', 1),
      new RateHiveAggregator('ndb')
    ]
  },
  'dfcc': {
    bankSlug: 'dfcc',
    bankName: 'DFCC Bank',
    sources: [
      new AdapterSource(new DfccScraper(), 'DFCC Official JSON payload', 'official_html', 1),
      new RateHiveAggregator('dfcc')
    ]
  }`;

let replaced = content.replace(importRegex, importReplace);
replaced = replaced.replace(mapRegex, mapReplace);
fs.writeFileSync('src/services/scraper/sourceRegistry.ts', replaced);
