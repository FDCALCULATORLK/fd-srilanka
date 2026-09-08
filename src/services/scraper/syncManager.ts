import { createClient } from '@supabase/supabase-js';
import { getScraper } from './scraperFactory';
import { validateRatesList } from './core/validator';

// Creates an admin client using the Service Role OR the passed Admin JWT
function getSupabaseClient(adminToken?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  
  if (adminToken) {
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    return createClient(url, key, { global: { headers: { Authorization: `Bearer ${adminToken}` } } });
  } else {
    // For background scheduling later
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    return createClient(url, serviceKey);
  }
}

export async function triggerBankSync(bankId: string, adminToken: string) {
  const supabase = getSupabaseClient(adminToken);
  
  // 1. Fetch Bank Details
  const { data: bank, error: bankError } = await supabase.from('banks').select('*').eq('id', bankId).single();
  if (bankError || !bank) throw new Error('Bank not found');

  if (bank.sync_mode === 'manual') {
    throw new Error(`Bank ${bank.name} is configured for manual mode. Automated sync is disabled.`);
  }

  const scraper = getScraper(bank.slug);
  if (!scraper) {
    throw new Error(`No automated scraper implemented for ${bank.name} yet.`);
  }

  console.log(`[SyncManager] Starting sync for ${bank.name}...`);
  
  // 2. Start Sync Log
  const { data: syncLog } = await supabase.from('sync_logs').insert({
    bank_id: bankId,
    status: 'partial' // Initial state
  }).select().single();

  const logId = syncLog?.id;
  let successCount = 0;
  let extractedCount = 0;

  try {
    // 3. Extract Rates
    const rawRates = await scraper.scrape();
    extractedCount = rawRates.length;
    console.log(`[SyncManager] Extracted ${extractedCount} rates from ${bank.name}.`);

    // 4. Validate Rates
    const validRates = validateRatesList(rawRates);
    console.log(`[SyncManager] Validated ${validRates.length} rates.`);

    if (validRates.length === 0 && extractedCount > 0) {
      throw new Error('All extracted rates failed validation. Aborting to protect database.');
    }

    if (validRates.length === 0) {
      throw new Error('No rates extracted. Possible DOM change or blocking.');
    }

    // 5. Fetch existing automatic products
    const { data: existingProducts } = await supabase
      .from('fd_products')
      .select('*')
      .eq('bank_id', bankId)
      .eq('sync_mode', 'automatic');

    // 6. Compare & Update
    // For this simple implementation, we compare based on tenure + unit + customerType + paymentFreq
    for (const scraped of validRates) {
      const match = existingProducts?.find(p => 
        p.tenure === scraped.tenure && 
        p.tenure_unit === scraped.tenureUnit &&
        p.customer_type === scraped.customerType &&
        p.payment_frequency === scraped.paymentFrequency
      );

      if (match) {
        // Did the rate change?
        if (Number(match.interest_rate) !== scraped.interestRate) {
          // Update Product
          await supabase.from('fd_products').update({
            interest_rate: scraped.interestRate,
            last_verified: new Date().toISOString(),
            source_url: scraper.sourceUrl
          }).eq('id', match.id);

          // Insert Rate History
          await supabase.from('rate_history').insert({
            product_id: match.id,
            previous_interest_rate: match.interest_rate,
            new_interest_rate: scraped.interestRate,
            source: 'automated_sync'
          });
          successCount++;
        }
      } else {
        // If not found, we could insert a new one, but to be safe we usually don't 
        // auto-create products unless requested, but let's insert it as active.
        const { data: newProd } = await supabase.from('fd_products').insert({
          bank_id: bankId,
          product_name: scraped.productName,
          customer_type: scraped.customerType,
          tenure: scraped.tenure,
          tenure_unit: scraped.tenureUnit,
          interest_rate: scraped.interestRate,
          payment_frequency: scraped.paymentFrequency,
          minimum_deposit: scraped.minimumDeposit || 0,
          sync_mode: 'automatic',
          status: 'active',
          source_url: scraper.sourceUrl,
          last_verified: new Date().toISOString(),
          is_demo: false
        }).select().single();

        if (newProd) {
          await supabase.from('rate_history').insert({
            product_id: newProd.id,
            previous_interest_rate: 0,
            new_interest_rate: scraped.interestRate,
            source: 'automated_sync_new'
          });
          successCount++;
        }
      }
    }

    // 7. Update Status Success
    await supabase.from('banks').update({
      last_sync_at: new Date().toISOString(),
      last_sync_status: 'success',
      last_sync_error: null
    }).eq('id', bankId);

    if (logId) {
      await supabase.from('sync_logs').update({
        completed_at: new Date().toISOString(),
        status: 'success',
        records_extracted: extractedCount,
        records_updated: successCount
      }).eq('id', logId);
    }

    console.log(`[SyncManager] Sync for ${bank.name} completed successfully. Updated/Inserted: ${successCount}`);
    return { success: true, extracted: extractedCount, updated: successCount };

  } catch (error: any) {
    console.error(`[SyncManager] Sync failed for ${bank.name}:`, error.message);
    
    // 8. Update Status Failure
    await supabase.from('banks').update({
      last_sync_status: 'failed',
      last_sync_error: error.message,
      last_sync_at: new Date().toISOString()
    }).eq('id', bankId);

    if (logId) {
      await supabase.from('sync_logs').update({
        completed_at: new Date().toISOString(),
        status: 'failed',
        error_message: error.message,
        records_extracted: extractedCount
      }).eq('id', logId);
    }

    return { success: false, error: error.message };
  }
}
