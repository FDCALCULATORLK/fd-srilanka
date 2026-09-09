import fs from 'fs';

const content = fs.readFileSync('server.ts', 'utf8');

const anchor = `  // API Route: Test Scrape (Admin only, does not save to DB)`;

const replace = `
  // API Route: Get Pending Reviews
  app.get('/api/admin/sync/pending', requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('pending_reviews')
        .select('*, banks(name)')
        .eq('status', 'pending_review')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Route: Approve Pending Review
  app.post('/api/admin/sync/approve/:id', requireAdmin, async (req, res) => {
    try {
      // 1. Get the pending review
      const { data: review, error: reviewError } = await supabase
        .from('pending_reviews')
        .select('*')
        .eq('id', req.params.id)
        .single();
        
      if (reviewError || !review) throw new Error('Pending review not found');
      if (review.status !== 'pending_review') throw new Error('Already reviewed');

      // 2. Update or Insert fd_products
      let targetProductId = review.product_id;
      if (targetProductId) {
        await supabase.from('fd_products').update({
          interest_rate: review.new_interest_rate,
          last_verified: new Date().toISOString(),
          source_url: review.source_url,
          source_type: review.source_type,
          source_priority: review.source_priority,
          verification_status: 'verified'
        }).eq('id', targetProductId);
        
        await supabase.from('rate_history').insert({
          product_id: targetProductId,
          previous_interest_rate: review.previous_interest_rate || 0,
          new_interest_rate: review.new_interest_rate,
          source_type: review.source_type,
          source: review.source_type
        });
      } else {
        const { data: newProd } = await supabase.from('fd_products').insert({
          bank_id: review.bank_id,
          product_name: review.product_name,
          customer_type: review.customer_type,
          tenure: review.tenure,
          tenure_unit: review.tenure_unit,
          interest_rate: review.new_interest_rate,
          payment_frequency: review.payment_frequency,
          minimum_deposit: review.minimum_deposit || 0,
          sync_mode: 'automatic',
          status: 'active',
          source_url: review.source_url,
          last_verified: new Date().toISOString(),
          is_demo: false,
          source_type: review.source_type,
          source_priority: review.source_priority,
          verification_status: 'verified'
        }).select().single();
        
        if (newProd) {
          targetProductId = newProd.id;
          await supabase.from('rate_history').insert({
            product_id: targetProductId,
            previous_interest_rate: 0,
            new_interest_rate: review.new_interest_rate,
            source_type: review.source_type,
            source: review.source_type
          });
        }
      }

      // 3. Mark as approved
      await supabase.from('pending_reviews').update({
        status: 'approved',
        reviewed_at: new Date().toISOString(),
        reviewed_by: (req as any).user.id
      }).eq('id', req.params.id);

      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Route: Reject Pending Review
  app.post('/api/admin/sync/reject/:id', requireAdmin, async (req, res) => {
    try {
      await supabase.from('pending_reviews').update({
        status: 'rejected',
        reviewed_at: new Date().toISOString(),
        reviewed_by: (req as any).user.id
      }).eq('id', req.params.id);
      
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Route: Test Scrape (Admin only, does not save to DB)`;

const replaced = content.replace(anchor, replace);
fs.writeFileSync('server.ts', replaced);
