import fs from 'fs';
const content = fs.readFileSync('src/services/scraper/sourceRegistry.ts', 'utf8');

const importRegex = /import { DfccScraper } from '.\/banks\/dfccScraper';/;
const importReplace = `import { DfccScraper } from './banks/dfccScraper';
import { PeoplesScraper } from './banks/peoplesScraper';`;

const mapRegex = /'dfcc': \{([\s\S]*?)new RateHiveAggregator\('dfcc'\)\n    \]\n  \}/;
const mapReplace = `'dfcc': {
    bankSlug: 'dfcc',
    bankName: 'DFCC Bank',
    sources: [
      new AdapterSource(new DfccScraper(), 'DFCC Official JSON payload', 'official_html', 1),
      new RateHiveAggregator('dfcc')
    ]
  },
  'peoples-bank': {
    bankSlug: 'peoples-bank',
    bankName: 'People\\'s Bank',
    sources: [
      new AdapterSource(new PeoplesScraper(), 'People\\'s Bank Official HTML', 'official_html', 1),
      new RateHiveAggregator('peoples-bank')
    ]
  }`;

let replaced = content.replace(importRegex, importReplace);
replaced = replaced.replace(mapRegex, mapReplace);
fs.writeFileSync('src/services/scraper/sourceRegistry.ts', replaced);
