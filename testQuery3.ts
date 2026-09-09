import { supabase } from './src/lib/supabase.ts';
async function test() {
  const { data, error } = await supabase
    .from('fd_products')
    .select(`
      id, product_name, customer_type, tenure, tenure_unit, interest_rate, payment_frequency, minimum_deposit, maximum_deposit, effective_from, status, is_demo,
      banks (id, name, slug, logo, website, phone, description, status)
    `)
    .eq('status', 'active')
    .eq('verification_status', 'verified')
    .eq('is_demo', false)
    .order('interest_rate', { ascending: false })
    .limit(4);
  console.log("Error3:", error);
}
test();
