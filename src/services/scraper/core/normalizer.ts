import { TenureUnit } from '../../../types/fd';

export function normalizeTenure(rawStr: string): { tenure: number, unit: TenureUnit } | null {
  const str = rawStr.toLowerCase().trim();
  
  // Extract number
  const numMatch = str.match(/\d+/);
  if (!numMatch) return null;
  const tenure = parseInt(numMatch[0], 10);
  if (isNaN(tenure) || tenure <= 0) return null;

  // Extract unit
  let unit: TenureUnit | null = null;
  if (str.includes('day') || str.includes('days')) unit = 'days';
  else if (str.includes('month') || str.includes('months')) unit = 'months';
  else if (str.includes('year') || str.includes('years') || str.includes('annually')) unit = 'years';

  // Handle common exact cases 
  if (str === '1 year' || str === '12 months') return { tenure: 1, unit: 'years' }; // Or normalize to months

  if (unit) {
    return { tenure, unit };
  }
  
  return null;
}

export function cleanNumber(str: string): number | null {
  if (!str) return null;
  const cleaned = str.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}
