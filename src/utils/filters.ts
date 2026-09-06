import { mockProducts, mockBanks, getBankById } from '../data/mockData';
import { calculateInterest } from '../utils/calculations';
import { FDProduct, Bank, FDCalculationResult } from '../types';

export const getFilteredProducts = (
  amount: number,
  tenure: number,
  unit: string,
  type: string,
  freq: string,
  bankSlug?: string
) => {
  let filtered = mockProducts.filter((product) => {
    // Basic minimum deposit check
    if (amount < product.minimumDeposit) return false;
    
    // Tenure match (simple exact match for demo)
    if (product.tenure !== tenure || product.tenureUnit !== unit) return false;
    
    // Payment frequency
    if (freq !== 'All' && product.paymentFrequency !== freq) return false;
    
    return true;
  });

  // Filter by bank slug if provided
  if (bankSlug) {
    const targetBank = mockBanks.find(b => b.slug === bankSlug);
    if (targetBank) {
      filtered = filtered.filter(p => p.bankId === targetBank.id);
    }
  }

  // Calculate returns for sorting
  const results = filtered.map(product => {
    const bank = getBankById(product.bankId)!;
    const calculation = calculateInterest(
      amount,
      product.interestRate,
      product.tenure,
      product.tenureUnit,
      5 // Default 5% WHT for demo
    );
    
    return {
      product,
      bank,
      calculation,
      isBestReturn: false // Set later
    };
  });

  // Sort by highest net return
  results.sort((a, b) => b.calculation.netInterest - a.calculation.netInterest);
  
  // Mark the best return
  if (results.length > 0) {
    results[0].isBestReturn = true;
  }

  return results;
};
