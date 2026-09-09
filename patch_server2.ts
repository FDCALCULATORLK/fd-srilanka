import fs from 'fs';

const content = fs.readFileSync('server.ts', 'utf8');

const regex = /app\.listen\(PORT, '0\.0\.0\.0', \(\) => \{/s;
const replace = `
  const { initScheduler } = await import('./src/services/scraper/scheduler.js');
  initScheduler();

  app.listen(PORT, '0.0.0.0', () => {`;

const replaced = content.replace(regex, replace);
fs.writeFileSync('server.ts', replaced);
