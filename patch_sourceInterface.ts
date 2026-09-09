import fs from 'fs';
const content = fs.readFileSync('src/services/scraper/core/sourceInterface.ts', 'utf8');
const exportString = `
export interface ScrapeResult {
  success: boolean;
  rates: ScrapedRate[];
  sourceType: SourceType;
  sourcePriority: SourcePriority;
  sourceUrl: string;
  error?: string;
}
`;
fs.writeFileSync('src/services/scraper/core/sourceInterface.ts', content + exportString);
