import { FDCalculationResult } from '../types/fd';

export function rankResults(results: FDCalculationResult[]): (FDCalculationResult & { isBestReturn?: boolean })[] {
  // Sort primarily by highest net interest/return
  // Secondary by higher interest rate
  // Tertiary by lower minimum deposit (treat 0 as unknown/highest so it doesn't unfairly win)
  const ranked = [...results].sort((a, b) => {
    if (b.netInterest !== a.netInterest) {
      return b.netInterest - a.netInterest;
    }
    if (b.interestRate !== a.interestRate) {
      return b.interestRate - a.interestRate;
    }
    const aMin = a.minimumDeposit === 0 ? Infinity : a.minimumDeposit;
    const bMin = b.minimumDeposit === 0 ? Infinity : b.minimumDeposit;
    if (aMin === bMin) return 0;
    return aMin - bMin;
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
