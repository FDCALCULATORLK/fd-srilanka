import { FDCalculationResult, TenureUnit } from '../types';

export const calculateInterest = (
  principal: number,
  annualRatePercentage: number,
  tenure: number,
  tenureUnit: TenureUnit,
  taxPercentage: number
): FDCalculationResult => {
  const annualRate = annualRatePercentage / 100;
  let grossInterest = 0;

  if (tenureUnit === 'Months') {
    grossInterest = principal * annualRate * (tenure / 12);
  } else if (tenureUnit === 'Years') {
    grossInterest = principal * annualRate * tenure;
  } else if (tenureUnit === 'Days') {
    grossInterest = principal * annualRate * (tenure / 365);
  }

  const taxAmount = grossInterest * (taxPercentage / 100);
  const netInterest = grossInterest - taxAmount;
  const estimatedMaturityValue = principal + netInterest;

  return {
    depositAmount: principal,
    annualInterestRate: annualRatePercentage,
    grossInterest,
    taxAmount,
    netInterest,
    estimatedMaturityValue,
  };
};
