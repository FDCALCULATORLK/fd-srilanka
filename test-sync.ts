import { SyncEngine } from './src/services/scraper/syncEngine';

async function run() {
  const engine = new SyncEngine();
  console.log("Testing BOC...");
  const boc = await engine.testScrape('boc');
  console.log(JSON.stringify(boc, null, 2));

  console.log("\nTesting Commercial Bank...");
  const com = await engine.testScrape('commercial-bank');
  console.log(JSON.stringify(com, null, 2));
}

run();
