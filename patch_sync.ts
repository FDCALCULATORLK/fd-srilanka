import fs from 'fs';

const content = fs.readFileSync('src/services/scraper/syncManager.ts', 'utf8');

const regexMatch = /if \(match\) \{([\s\S]*?)\} else \{([\s\S]*?)\}/;

const replaceMatch = `
      if (verificationStatus === 'pending_review') {
        // Safe Schema Change: Insert into pending_reviews instead of overwriting verified rate
        await supabase.from('pending_reviews').insert({
          bank_id: bankId,
          product_id: match ? match.id : null,
          product_name: scraped.productName,
          customer_type: scraped.customerType,
          tenure: scraped.tenure,
          tenure_unit: scraped.tenureUnit,
          previous_interest_rate: match ? match.interest_rate : null,
          new_interest_rate: scraped.interestRate,
          payment_frequency: scraped.paymentFrequency,
          minimum_deposit: scraped.minimumDeposit || 0,
          source_type: sourceType,
          source_url: sourceUrl,
          source_priority: sourcePriority
        });
        successCount++;
      } else if (match) {
        // Did the rate change?
        if (Number(match.interest_rate) !== scraped.interestRate) {
          // Update Product
          await supabase.from('fd_products').update({
            interest_rate: scraped.interestRate,
            last_verified: new Date().toISOString(),
            source_url: sourceUrl,
            source_type: sourceType,
            source_priority: sourcePriority,
            verification_status: verificationStatus
          }).eq('id', match.id);

          // Insert Rate History
          await supabase.from('rate_history').insert({
            product_id: match.id,
            previous_interest_rate: match.interest_rate,
            new_interest_rate: scraped.interestRate,
            source_type: sourceType,
            source: sourceType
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
          source_url: sourceUrl,
          last_verified: new Date().toISOString(),
          is_demo: false,
          source_type: sourceType,
          source_priority: sourcePriority,
          verification_status: verificationStatus
        }).select().single();

        if (newProd) {
          await supabase.from('rate_history').insert({
            product_id: newProd.id,
            previous_interest_rate: 0,
            new_interest_rate: scraped.interestRate,
            source_type: sourceType,
            source: sourceType
          });
          successCount++;
        }
      }
`;

const replaced = content.replace(regexMatch, replaceMatch);
fs.writeFileSync('src/services/scraper/syncManager.ts', replaced);
