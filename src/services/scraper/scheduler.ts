import cron from 'node-cron';
import { createClient } from '@supabase/supabase-js';
import { SyncEngine } from './syncEngine';

// We run this only in production or if explicitly enabled
export function initScheduler() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!url || !key) {
    console.log('[Scheduler] Missing Supabase credentials. Scheduler disabled.');
    return;
  }
  
  console.log('[Scheduler] Initializing automated sync jobs...');

  // Run every day at 2:00 AM Sri Lanka time (UTC+5:30 -> UTC 20:30)
  cron.schedule('30 20 * * *', async () => {
    console.log('[Scheduler] Running daily automated rate sync');
    const supabase = createClient(url, key);
    
    // 1. Fetch all banks enabled for automated sync
    const { data: banks } = await supabase.from('banks')
      .select('id, slug, name')
      .eq('sync_mode', 'automatic')
      .eq('status', 'active');
      
    if (!banks) return;
    
    // We would import triggerBankSync from syncManager here,
    // but to avoid circular deps we dynamically import it.
    const { triggerBankSync } = await import('./syncManager');
    
    for (const bank of banks) {
      try {
        console.log(`[Scheduler] Triggering sync for ${bank.name}...`);
        await triggerBankSync(bank.id, key); // Pass service key as admin token
        // Add a delay between banks to avoid rate limiting from sources
        await new Promise(r => setTimeout(r, 5000));
      } catch (e: any) {
        console.error(`[Scheduler] Sync failed for ${bank.name}:`, e.message);
      }
    }
    console.log('[Scheduler] Daily automated rate sync completed.');
  });
}
