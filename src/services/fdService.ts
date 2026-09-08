import { FDComparisonInput, FDCalculationResult, Bank, FDProduct, TenureUnit, CustomerType, PaymentFrequency } from '../types/fd';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { calculateFD } from '../lib/calculations';
import { rankResults } from '../lib/ranking';

// Map database snake_case fields to camelCase interfaces if needed,
// but for simplicity we will handle it in the mapping below.

export async function compareFDRates(input: FDComparisonInput): Promise<(FDCalculationResult & { isBestReturn?: boolean })[]> {
  const { amount, tenure, unit, customer_type, payment_frequency } = input;
  
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured.');
  }

  // Build the query
  let query = supabase
    .from('fd_products')
    .select(`
      *,
      banks (*)
    `)
    .eq('status', 'active')
    .eq('is_demo', false)
    .eq('customer_type', customer_type)
    .eq('tenure', tenure)
    .eq('tenure_unit', unit)
    .lte('minimum_deposit', amount);

  if (payment_frequency !== 'all') {
    query = query.eq('payment_frequency', payment_frequency);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Supabase query error:', error);
    throw new Error('Failed to fetch FD rates from database.');
  }

  // In memory filtering for maximum_deposit because it can be null
  let matchingProducts = (data || []).filter((row: any) => {
    if (row.maximum_deposit !== null && row.maximum_deposit !== undefined && amount > row.maximum_deposit) {
      return false;
    }
    return true;
  });

  // 2. Perform calculations for each matching product
  const results: FDCalculationResult[] = matchingProducts.map((row: any) => {
    const bankRaw = row.banks;
    
    const bank: Bank = {
      id: bankRaw.id,
      name: bankRaw.name,
      slug: bankRaw.slug,
      logo: bankRaw.logo,
      website: bankRaw.website,
      phone: bankRaw.phone,
      description: bankRaw.description,
      status: bankRaw.status || 'active',
    };

    const product: FDProduct = {
      id: row.id,
      bankId: row.bank_id,
      productName: row.product_name,
      customerType: row.customer_type as CustomerType,
      tenure: row.tenure,
      tenureUnit: row.tenure_unit as TenureUnit,
      interestRate: Number(row.interest_rate),
      paymentFrequency: row.payment_frequency as PaymentFrequency,
      minimumDeposit: Number(row.minimum_deposit),
      maximumDeposit: row.maximum_deposit ? Number(row.maximum_deposit) : undefined,
      effectiveFrom: row.effective_from,
      status: row.status as 'active' | 'inactive',
      isDemo: row.is_demo,
    };
    
    // Configurable tax, simplified to 5% standard for now
    const taxRate = 5; 
    
    const calculation = calculateFD(
      amount, 
      product.interestRate, 
      tenure, 
      unit, 
      taxRate
    );

    return {
      bank: bank.name,
      product: product.productName,
      interestRate: product.interestRate,
      tenure: product.tenure,
      tenureUnit: product.tenureUnit,
      paymentFrequency: product.paymentFrequency,
      minimumDeposit: product.minimumDeposit,
      depositAmount: amount,
      grossInterest: calculation.grossInterest,
      tax: calculation.tax,
      netInterest: calculation.netInterest,
      netMaturity: calculation.netMaturityAmount,
      isDemo: product.isDemo,
      // Pass these along to the UI for better rendering (logo, etc)
      bankData: bank,
      productData: product
    };
  });

  // 3. Rank results
  return rankResults(results);
}

