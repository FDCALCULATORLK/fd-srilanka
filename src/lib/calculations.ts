import { TenureUnit } from '../types/fd';

export interface CalculationMetrics {
  principal: number;
  grossInterest: number;
  grossMaturityAmount: number;
  tax: number;
  netInterest: number;
  netMaturityAmount: number;
}

export function calculateFD(
  principal: number,
  annualInterestRate: number,
  tenure: number,
  unit: TenureUnit,
  taxPercentage: number = 5 // Configurable tax/WHT
): CalculationMetrics {
  let grossInterest = 0;

  if (unit === 'months') {
    grossInterest = (principal * annualInterestRate * tenure) / 12 / 100;
  } else if (unit === 'years') {
    grossInterest = (principal * annualInterestRate * tenure) / 100;
  } else if (unit === 'days') {
    grossInterest = (principal * annualInterestRate * tenure) / 365 / 100;
  }

  const grossMaturityAmount = principal + grossInterest;
  const tax = (grossInterest * taxPercentage) / 100;
  const netInterest = grossInterest - tax;
  const netMaturityAmount = principal + netInterest;

  return {
    principal,
    grossInterest,
    grossMaturityAmount,
    tax,
    netInterest,
    netMaturityAmount,
  };
}
