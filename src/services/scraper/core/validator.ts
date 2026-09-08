import { ScrapedRate } from './scraperInterface';

export function validateRate(rate: ScrapedRate): boolean {
  if (rate.interestRate === undefined || rate.interestRate === null || isNaN(rate.interestRate) || rate.interestRate <= 0 || rate.interestRate > 35) {
    return false; // Sensible range for FD rates (0-35%)
  }
  
  if (rate.tenure === undefined || rate.tenure === null || isNaN(rate.tenure) || rate.tenure <= 0) {
    return false;
  }
  
  if (!['days', 'months', 'years'].includes(rate.tenureUnit)) {
    return false;
  }
  
  if (!['individual', 'senior_citizen', 'corporate'].includes(rate.customerType)) {
    return false;
  }
  
  if (!['at_maturity', 'monthly', 'quarterly', 'annually'].includes(rate.paymentFrequency)) {
    return false;
  }
  
  if (rate.minimumDeposit !== undefined && (isNaN(rate.minimumDeposit) || rate.minimumDeposit < 0)) {
    return false;
  }

  return true;
}

export function validateRatesList(rates: ScrapedRate[]): ScrapedRate[] {
  return rates.filter(validateRate);
}
