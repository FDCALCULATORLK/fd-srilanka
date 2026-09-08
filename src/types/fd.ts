export type TenureUnit = 'days' | 'months' | 'years';
export type CustomerType = 'individual' | 'senior_citizen' | 'corporate';
export type PaymentFrequency = 'at_maturity' | 'monthly' | 'quarterly' | 'annually' | 'all';

export interface Bank {
  id: string;
  name: string;
  slug: string;
  logo: string;
  website: string;
  phone: string;
  description: string;
  status: 'active' | 'inactive';
}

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
  sourceUrl?: string;
  lastVerified?: string;
  status: 'active' | 'inactive';
  isDemo: boolean;
}

export interface FDComparisonInput {
  amount: number;
  tenure: number;
  unit: TenureUnit;
  customer_type: CustomerType;
  payment_frequency: PaymentFrequency;
}

export interface FDCalculationResult {
  bank: string;
  product: string;
  interestRate: number;
  tenure: number;
  tenureUnit: TenureUnit;
  paymentFrequency: PaymentFrequency;
  minimumDeposit: number;
  depositAmount: number;
  grossInterest: number;
  tax: number;
  netInterest: number;
  netMaturity: number;
  isDemo: boolean;
  bankData?: Bank; // Include full bank object for the UI to use if needed
  productData?: FDProduct;
}
