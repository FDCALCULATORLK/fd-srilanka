import { SyncEngine } from './src/services/scraper/syncEngine.ts';

async function run() {
  const engine = new SyncEngine();
  console.log("Running Peoples Bank Sync test mode...");
  const result = await engine.testScrape('peoples-bank');
  console.log(JSON.stringify(result, null, 2));
}

run();
