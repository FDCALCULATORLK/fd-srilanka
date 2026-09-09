import fs from 'fs';

const content = fs.readFileSync('src/services/scraper/syncManager.ts', 'utf8');

const regex = /const scraper = getScraper\(bank\.slug\);.*?console\.log\(`\[SyncManager\] Starting sync for \$\{bank\.name\}\.\.\.`\);/s;
const replace1 = `
  const { SyncEngine } = await import('./syncEngine');
  const engine = new SyncEngine();
  
  console.log(\`[SyncManager] Starting sync for \${bank.name}...\`);
`;

const regex2 = /const rawRates = await scraper\.scrape\(\);.*?const validRates = validateRatesList\(rawRates\);.*?if \(validRates\.length === 0\) \{.*?throw new Error\('No rates extracted. Possible DOM change or blocking\.'\);.*?\}/s;
const replace2 = `
    const scrapeResult = await engine.testScrape(bank.slug);
    
    if (!scrapeResult.success || !scrapeResult.bestResult) {
      throw new Error(scrapeResult.error || 'All configured sources failed to yield valid rates.');
    }
    
    const validRates = scrapeResult.bestResult.rates;
    extractedCount = validRates.length;
    
    const sourceUrl = scrapeResult.bestResult.sourceUrl;
    const sourceType = scrapeResult.bestResult.sourceType;
    const sourcePriority = scrapeResult.bestResult.sourcePriority;
    const verificationStatus = sourceType === 'trusted_aggregator' ? 'pending_review' : 'verified';

    console.log(\`[SyncManager] Successfully extracted \${extractedCount} rates from \${sourceType} (\${sourceUrl})\`);
`;

// Also replace scraper.sourceUrl with sourceUrl
let replaced = content.replace(regex, replace1);
replaced = replaced.replace(regex2, replace2);
replaced = replaced.replace(/scraper\.sourceUrl/g, 'sourceUrl');
replaced = replaced.replace(/source: 'automated_sync'/g, 'source_type: sourceType');
replaced = replaced.replace(/source: 'automated_sync_new'/g, 'source_type: sourceType');

// Add source_type, source_priority, verification_status to fd_products updates/inserts
replaced = replaced.replace(
  /last_verified: new Date\(\)\.toISOString\(\),\s*source_url: sourceUrl/g, 
  `last_verified: new Date().toISOString(),
            source_url: sourceUrl,
            source_type: sourceType,
            source_priority: sourcePriority,
            verification_status: verificationStatus`
);

replaced = replaced.replace(
  /source_url: sourceUrl,\s*last_verified: new Date\(\)\.toISOString\(\),\s*is_demo: false/g,
  `source_url: sourceUrl,
          last_verified: new Date().toISOString(),
          is_demo: false,
          source_type: sourceType,
          source_priority: sourcePriority,
          verification_status: verificationStatus`
);

// We need to fix the rate_history insert to use source_type since rate_history has source in old code but we added source_type
// Let's replace `source_type: sourceType` with `source_type: sourceType, source: sourceType` just in case the old column is there and not null.
replaced = replaced.replace(/source_type: sourceType/g, "source_type: sourceType, source: sourceType");

// Wait, let's just make sure we remove `import { getScraper } from './scraperFactory';`
replaced = replaced.replace("import { getScraper } from './scraperFactory';", "");

fs.writeFileSync('src/services/scraper/syncManager.ts', replaced);
