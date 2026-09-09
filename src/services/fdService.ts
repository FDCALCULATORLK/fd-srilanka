import { FDComparisonInput, FDCalculationResult, Bank, FDProduct, TenureUnit, CustomerType, PaymentFrequency } from '../types/fd';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { calculateFD } from '../lib/calculations';
import { rankResults } from '../lib/ranking';

export interface FDCompareOutput {
  results: (FDCalculationResult & { isBestReturn?: boolean })[];
  isExactMatch: boolean;
  fallbackMessage?: string;
  strategyMessage?: string;
}

function getDurationInDays(tenure: number, unit: TenureUnit): number {
  switch (unit) {
    case 'days': return tenure;
    case 'months': return tenure * 30;
    case 'years': return tenure * 365;
    default: return tenure;
  }
}

export async function compareFDRates(input: FDComparisonInput): Promise<FDCompareOutput> {
  const { amount, tenure, unit, customer_type, payment_frequency } = input;
  
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured.');
  }

  // Helper to map DB row to FDCalculationResult
  const mapToResult = (row: any, calcTenure: number, calcUnit: TenureUnit) => {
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
    
    const taxRate = 5;
    // Calculate based on the product's actual tenure, not the requested tenure
    const calculation = calculateFD(amount, product.interestRate, product.tenure, product.tenureUnit, taxRate);
    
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
      bankData: bank,
      productData: product
    };
  };

  // 1. Exact Match Search
  let exactQuery = supabase
    .from('fd_products')
    .select(`*, banks (*)`)
    .eq('status', 'active')
    .eq('is_demo', false)
    .eq('customer_type', customer_type)
    .eq('tenure', tenure)
    .eq('tenure_unit', unit)
    .lte('minimum_deposit', amount);
    
  if (payment_frequency !== 'all') {
    exactQuery = exactQuery.eq('payment_frequency', payment_frequency);
  }

  const { data: exactData, error: exactError } = await exactQuery;
  
  if (exactError) {
    console.error('Supabase query error:', exactError);
    throw new Error('Failed to fetch FD rates from database.');
  }

  let exactMatches = (exactData || []).filter((row: any) => {
    if (row.maximum_deposit !== null && row.maximum_deposit !== undefined && amount > row.maximum_deposit) {
      return false;
    }
    return true;
  });

  if (exactMatches.length > 0) {
    const results = exactMatches.map(row => mapToResult(row, tenure, unit));
    return {
      results: rankResults(results),
      isExactMatch: true
    };
  }

  // 2. Fallback Search - find all eligible products
  const { data: allData, error: allError } = await supabase
    .from('fd_products')
    .select(`*, banks (*)`)
    .eq('status', 'active')
    .eq('is_demo', false)
    .eq('customer_type', customer_type)
    .lte('minimum_deposit', amount);

  if (allError) {
    throw new Error('Failed to fetch fallback FD rates.');
  }

  let allProducts = (allData || []).filter((row: any) => {
    if (row.maximum_deposit !== null && row.maximum_deposit !== undefined && amount > row.maximum_deposit) {
      return false;
    }
    return true;
  });

  if (allProducts.length === 0) {
    return {
      results: [],
      isExactMatch: false,
      fallbackMessage: `There are currently no FD products eligible for ${customer_type === 'individual' ? 'an individual' : customer_type} with a deposit of Rs. ${amount.toLocaleString()}. Please adjust your amount or customer type.`
    };
  }

  const requestedDays = getDurationInDays(tenure, unit);

  // Score products based on how close their duration is to the requested duration
  const scoredProducts = allProducts.map(row => {
    const rowDays = getDurationInDays(row.tenure, row.tenure_unit);
    const durationDiff = Math.abs(rowDays - requestedDays);
    const isExactTenure = row.tenure === tenure && row.tenure_unit === unit;
    return { row, durationDiff, isExactTenure };
  });

  // Sort by closest duration difference
  scoredProducts.sort((a, b) => a.durationDiff - b.durationDiff);
  const closestDiff = scoredProducts[0].durationDiff;
  const closestCohort = scoredProducts.filter(p => p.durationDiff === closestDiff);
  
  let fallbackRows = [];
  let fallbackMessage = '';
  
  if (closestDiff === 0) {
    // Exact tenure exists but payment frequency didn't match
    fallbackRows = closestCohort.map(p => p.row);
    let requestedFreqStr = payment_frequency.replace('_', ' ');
    fallbackMessage = `${payment_frequency === 'all' ? 'Your requested option' : `Payment frequency "${requestedFreqStr}"`} is not available for this ${tenure}-${unit.slice(0, -1).toLowerCase()} FD. We found the closest available options.`;
  } else {
    // Get unique durations in the closest products
    const uniqueDurations = Array.from(new Set(scoredProducts.map(p => p.row.tenure + '_' + p.row.tenure_unit))).slice(0, 2);
    // Take products matching the top 2 closest unique durations to offer good alternatives
    fallbackRows = scoredProducts.filter(p => uniqueDurations.includes(p.row.tenure + '_' + p.row.tenure_unit)).map(p => p.row);
    fallbackMessage = `Your requested ${tenure}-${unit.slice(0, -1).toLowerCase()} tenure is not currently offered by the available banks. We found the closest suitable FD options currently available.`;
  }

  const results = fallbackRows.map(row => mapToResult(row, row.tenure, row.tenure_unit));
  
  let strategyMessage = undefined;
  const maxAvailableDays = Math.max(...scoredProducts.map(p => getDurationInDays(p.row.tenure, p.row.tenure_unit)));
  if (requestedDays > maxAvailableDays) {
    const closestRow = fallbackRows[0];
    strategyMessage = `Consider placing the funds in a ${closestRow.tenure}-${closestRow.tenure_unit.slice(0, -1).toLowerCase()} FD and reviewing/renewing the investment when it matures. Future renewal rates are not guaranteed.`;
  }

  return {
    results: rankResults(results),
    isExactMatch: false,
    fallbackMessage,
    strategyMessage
  };
}
