import { CustomerType, PaymentFrequency, TenureUnit } from '../../../types/fd';

export interface ScrapedRate {
  productName: string;
  customerType: CustomerType;
  tenure: number;
  tenureUnit: TenureUnit;
  interestRate: number;
  paymentFrequency: PaymentFrequency;
  minimumDeposit?: number;
  effectiveDate?: string;
}

export interface BankScraper {
  bankSlug: string;
  sourceUrl: string;
  scrape(): Promise<ScrapedRate[]>;
}
