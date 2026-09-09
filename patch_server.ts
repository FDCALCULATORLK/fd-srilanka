import fs from 'fs';

const content = fs.readFileSync('server.ts', 'utf8');

const regex = /app\.post\('\/api\/admin\/sync\/test\/:bankSlug'.*?\}\);/s;
const newEndpoint = `app.post('/api/admin/sync/test/:bankSlug', requireAdmin, async (req, res) => {
    try {
      const { SyncEngine } = await import('./src/services/scraper/syncEngine.js');
      const engine = new SyncEngine();
      const result = await engine.testScrape(req.params.bankSlug);
      
      if (!result.success) {
        return res.status(404).json(result);
      }
      
      res.json(result);
    } catch (e: any) {
      res.status(500).json({ 
        success: false, 
        error: e.message 
      });
    }
  });`;

const replaced = content.replace(regex, newEndpoint);
fs.writeFileSync('server.ts', replaced);
