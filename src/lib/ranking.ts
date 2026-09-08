import { FDCalculationResult } from '../types/fd';

export function rankResults(results: FDCalculationResult[]): (FDCalculationResult & { isBestReturn?: boolean })[] {
  // Sort primarily by highest net interest/return
  // Secondary by higher interest rate
  // Tertiary by lower minimum deposit
  const ranked = [...results].sort((a, b) => {
    if (b.netInterest !== a.netInterest) {
      return b.netInterest - a.netInterest;
    }
    if (b.interestRate !== a.interestRate) {
      return b.interestRate - a.interestRate;
    }
    return a.minimumDeposit - b.minimumDeposit;
  });

  if (ranked.length > 0) {
    // Determine the absolute best return to highlight it
    const bestReturn = ranked[0].netInterest;
    
    return ranked.map(r => ({
      ...r,
      isBestReturn: r.netInterest === bestReturn
    }));
  }

  return ranked;
}
