export interface Bank {
  id: string;
  name: string;
  slug: string;
  logo: string;
  website: string;
  phone: string;
  description: string;
}

export type TenureUnit = 'Days' | 'Months' | 'Years';
export type CustomerType = 'Individual' | 'Senior Citizen' | 'Corporate';
export type PaymentFrequency = 'At Maturity' | 'Monthly' | 'Quarterly' | 'Annually' | 'All';

export interface FDProduct {
  id: string;
  bankId: string;
  productName: string;
  customerType: CustomerType;
  tenure: number;
  tenureUnit: TenureUnit;
  interestRate: number;
  paymentFrequency: PaymentFrequency;
  minimumDeposit: number;
  maximumDeposit?: number;
  effectiveFrom: string;
  effectiveUntil?: string;
  sourceUrl: string;
  lastVerified: string;
  status: 'Active' | 'Inactive';
  isDemo: boolean;
}

export interface FDComparisonInput {
  depositAmount: number;
  tenure: number;
  tenureUnit: TenureUnit;
  customerType: CustomerType;
  paymentFrequency: PaymentFrequency;
}

export interface FDCalculationResult {
  depositAmount: number;
  annualInterestRate: number;
  grossInterest: number;
  taxAmount: number;
  netInterest: number;
  estimatedMaturityValue: number;
}
