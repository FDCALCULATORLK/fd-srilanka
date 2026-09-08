import { FDComparisonInput, FDCalculationResult } from './fd';

export interface CompareRequest extends FDComparisonInput {}

export interface CompareResponseSuccess {
  success: true;
  request: CompareRequest;
  results: (FDCalculationResult & { isBestReturn?: boolean })[];
}

export interface CompareResponseError {
  success: false;
  error: string;
}

export type CompareResponse = CompareResponseSuccess | CompareResponseError;
