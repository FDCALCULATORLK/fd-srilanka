import { createClient } from '@supabase/supabase-js';
import { Bank, FDProduct } from '../types/fd';

const getAuthClient = (token: string) => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    }
  );
};

export async function fetchAdminBanks(token: string) {
  const client = getAuthClient(token);
  const { data, error } = await client.from('banks').select('*').order('name');
  if (error) throw error;
  return data;
}

export async function createAdminBank(bankData: Partial<Bank>, token: string) {
  const client = getAuthClient(token);
  const { data, error } = await client.from('banks').insert([bankData]).select().single();
  if (error) throw error;
  return data;
}

export async function updateAdminBank(id: string, bankData: Partial<Bank>, token: string) {
  const client = getAuthClient(token);
  const { data, error } = await client.from('banks').update(bankData).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function fetchAdminRates(token: string) {
  const client = getAuthClient(token);
  const { data, error } = await client.from('fd_products').select('*, banks(name)').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function fetchAdminRateById(id: string, token: string) {
  const client = getAuthClient(token);
  const { data, error } = await client.from('fd_products').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function createAdminRate(rateData: any, token: string) {
  const client = getAuthClient(token);
  const { data, error } = await client.from('fd_products').insert([rateData]).select().single();
  if (error) throw error;
  return data;
}

export async function updateAdminRate(id: string, rateData: any, token: string, userId?: string) {
  const client = getAuthClient(token);
  // First, fetch the old rate to see if interest_rate changed
  const { data: oldData, error: oldError } = await client.from('fd_products').select('interest_rate').eq('id', id).single();
  if (oldError) throw oldError;

  const oldRate = Number(oldData.interest_rate);
  const newRate = Number(rateData.interestRate || rateData.interest_rate);

  const { data, error } = await client.from('fd_products').update(rateData).eq('id', id).select().single();
  if (error) throw error;

  // Insert history if rate changed
  if (newRate && oldRate !== newRate) {
    await client.from('rate_history').insert([{
      product_id: id,
      previous_interest_rate: oldRate,
      new_interest_rate: newRate,
      changed_by: userId || 'admin',
      source: rateData.sourceUrl || rateData.source_url || 'admin panel'
    }]);
  }

  return data;
}

export async function deleteAdminRate(id: string, token: string) {
  const client = getAuthClient(token);
  const { error } = await client.from('fd_products').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function getDashboardMetrics(token: string) {
  const client = getAuthClient(token);
  const [banksRes, ratesRes] = await Promise.all([
    client.from('banks').select('*', { count: 'exact', head: true }),
    client.from('fd_products').select('*', { count: 'exact', head: true })
  ]);
  const activeRatesRes = await client.from('fd_products').select('*', { count: 'exact', head: true }).eq('status', 'active');
  const demoRatesRes = await client.from('fd_products').select('*', { count: 'exact', head: true }).eq('is_demo', true);
  
  return {
    totalBanks: banksRes.count || 0,
    totalRates: ratesRes.count || 0,
    activeRates: activeRatesRes.count || 0,
    demoRates: demoRatesRes.count || 0
  };
}
