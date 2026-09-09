import { SyncEngine } from './src/services/scraper/syncEngine.ts';

async function run() {
  const engine = new SyncEngine();
  console.log("Running NDB Sync test mode...");
  const result = await engine.testScrape('ndb');
  console.log(JSON.stringify(result, null, 2));
}

run();
