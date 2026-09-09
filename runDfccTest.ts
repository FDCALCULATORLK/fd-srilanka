import { SyncEngine } from './src/services/scraper/syncEngine.ts';

async function run() {
  const engine = new SyncEngine();
  console.log("Running DFCC Sync test mode...");
  const result = await engine.testScrape('dfcc');
  console.log(JSON.stringify(result, null, 2));
}

run();
