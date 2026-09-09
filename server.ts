import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { compareFDRates } from './src/services/fdService';
import { CompareRequest, CompareResponse } from './src/types/api';
import { createClient } from '@supabase/supabase-js';
import { supabase } from './src/lib/supabase';
import * as adminService from './src/services/adminService';

async function startServer() {
  const app = express();
  // Render provides the PORT env var. However, AI Studio requires port 3000.
  // We prioritize Render's PORT if in production, otherwise 3000.
  const PORT = process.env.NODE_ENV === 'production' ? parseInt(process.env.PORT || '3000', 10) : 3000;

  app.use(express.json());

  // Middleware to protect admin routes
  const requireAdmin = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token with Supabase
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    
    // Inject token into client for RLS to apply
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    // Explicitly verify the user is in the admin_users table
    const { data: adminUser, error: adminError } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', user.id)
      .single();

    if (adminError || !adminUser) {
      return res.status(403).json({ error: 'Forbidden: User is not an administrator' });
    }
    
    // Pass the token and user to the request for the handlers to use
    (req as any).token = token;
    (req as any).user = user;
    
    next();
  };

  // Admin Routes
  app.get('/api/admin/metrics', requireAdmin, async (req, res) => {
    try {
      const data = await adminService.getDashboardMetrics((req as any).token);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/admin/banks', requireAdmin, async (req, res) => {
    try {
      const data = await adminService.fetchAdminBanks((req as any).token);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/admin/banks', requireAdmin, async (req, res) => {
    try {
      const data = await adminService.createAdminBank(req.body, (req as any).token);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put('/api/admin/banks/:id', requireAdmin, async (req, res) => {
    try {
      const data = await adminService.updateAdminBank(req.params.id, req.body, (req as any).token);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/admin/rates', requireAdmin, async (req, res) => {
    try {
      const data = await adminService.fetchAdminRates((req as any).token);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/admin/rates', requireAdmin, async (req, res) => {
    try {
      const data = await adminService.createAdminRate(req.body, (req as any).token);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put('/api/admin/rates/:id', requireAdmin, async (req, res) => {
    try {
      const data = await adminService.updateAdminRate(req.params.id, req.body, (req as any).token, (req as any).user.id);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete('/api/admin/rates/:id', requireAdmin, async (req, res) => {
    try {
      await adminService.deleteAdminRate(req.params.id, (req as any).token);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Route: Trigger Sync (Admin only)
  app.post('/api/admin/sync/trigger/:bankId', requireAdmin, async (req, res) => {
    try {
      // Lazy load to avoid circular deps if any
      const { triggerBankSync } = await import('./src/services/scraper/syncManager.js');
      const result = await triggerBankSync(req.params.bankId, (req as any).token);
      res.json(result);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });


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

  // API Route: Test Scrape (Admin only, does not save to DB)
  app.post('/api/admin/sync/test/:bankSlug', requireAdmin, async (req, res) => {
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
  });

  // API Route: Get Public Banks
  app.get('/api/fd/banks', async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('banks')
        .select('id, name, slug, logo, website, phone, description, status')
        .eq('status', 'active');
        
      if (error) {
        console.error('Supabase error fetching banks:', error);
        return res.status(500).json({ success: false, error: 'Failed to fetch banks' });
      }
      return res.json({ success: true, data });
    } catch (err: any) {
      console.error('Error fetching banks:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // API Route: Get Top Rates
  app.get('/api/fd/top-rates', async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('fd_products')
        .select('*, banks(*)')
        .eq('status', 'active')
        .eq('is_demo', false)
        .order('interest_rate', { ascending: false })
        .limit(4);
        
      if (error) {
        console.error('Supabase error fetching top rates:', error);
        return res.status(500).json({ success: false, error: 'Failed to fetch top rates' });
      }
      return res.json({ success: true, data });
    } catch (err: any) {
      console.error('Error fetching top rates:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // API Route: Compare FD Rates
  app.post('/api/fd/compare', async (req, res) => {
    try {
      const { amount, tenure, unit, customer_type, payment_frequency } = req.body as Partial<CompareRequest>;

      // VALIDATION
      if (amount === undefined || amount === null || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ success: false, error: 'Amount must be a number greater than 0' } as CompareResponse);
      }

      if (tenure === undefined || tenure === null || typeof tenure !== 'number' || tenure <= 0) {
        return res.status(400).json({ success: false, error: 'Tenure must be a number greater than 0' } as CompareResponse);
      }

      const validUnits = ['days', 'months', 'years'];
      if (!unit || !validUnits.includes(unit)) {
        return res.status(400).json({ success: false, error: 'Unit must be one of: days, months, years' } as CompareResponse);
      }

      const validCustomerTypes = ['individual', 'senior_citizen', 'corporate'];
      if (!customer_type || !validCustomerTypes.includes(customer_type)) {
        return res.status(400).json({ success: false, error: 'Customer type must be one of: individual, senior_citizen, corporate' } as CompareResponse);
      }

      const validPaymentFreq = ['at_maturity', 'monthly', 'quarterly', 'annually', 'all'];
      if (!payment_frequency || !validPaymentFreq.includes(payment_frequency)) {
        return res.status(400).json({ success: false, error: 'Payment frequency must be one of: at_maturity, monthly, quarterly, annually, all' } as CompareResponse);
      }

      const requestObj: CompareRequest = {
        amount,
        tenure,
        unit: unit as any,
        customer_type: customer_type as any,
        payment_frequency: payment_frequency as any
      };

      // Call Service Layer
      const compareOutput = await compareFDRates(requestObj);

      const response: CompareResponse = {
        success: true,
        request: requestObj,
        results: compareOutput.results,
        isExactMatch: compareOutput.isExactMatch,
        fallbackMessage: compareOutput.fallbackMessage,
        strategyMessage: compareOutput.strategyMessage
      };

      return res.json(response);
    } catch (error) {
      console.error('Error processing /api/fd/compare:', error);
      return res.status(500).json({ success: false, error: 'Internal Server Error' } as CompareResponse);
    }
  });

  // Vite Middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production Static Asset serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  
  const { initScheduler } = await import('./src/services/scraper/scheduler.js');
  initScheduler();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
