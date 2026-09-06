import { Bank, FDProduct, FDCalculationResult } from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { Badge } from './Shared';

interface ComparisonResult {
  product: FDProduct;
  bank: Bank;
  calculation: FDCalculationResult;
  isBestReturn: boolean;
}

interface ComparisonTableProps {
  results: ComparisonResult[];
}

export default function ComparisonTable({ results }: ComparisonTableProps) {
  if (results.length === 0) {
    return null; // Handled by EmptyState in parent
  }

  return (
    <div className="overflow-x-auto shadow-sm ring-1 ring-slate-200 sm:rounded-3xl bg-white">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className="py-4 pl-4 pr-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest sm:pl-6">Bank & Product</th>
            <th scope="col" className="px-3 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Interest Rate</th>
            <th scope="col" className="px-3 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tenure</th>
            <th scope="col" className="px-3 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payment Freq.</th>
            <th scope="col" className="px-3 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Est. Net Return</th>
            <th scope="col" className="px-3 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Maturity Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {results.map((result) => (
            <tr key={result.product.id} className={`hover:bg-slate-50 transition-colors ${result.isBestReturn ? 'bg-amber-50/20' : ''}`}>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                <div className="flex items-center">
                  <div className="h-10 w-10 flex-shrink-0 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 font-bold text-xs">
                    {result.bank.logo}
                  </div>
                  <div className="ml-4">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      {result.bank.name}
                      {result.product.isDemo && <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 uppercase">Demo</span>}
                    </div>
                    <div className="text-slate-500 text-xs mt-0.5">{result.product.productName}</div>
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm">
                <div className="font-black text-blue-600 text-lg">{formatPercentage(result.product.interestRate)}</div>
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm font-bold text-slate-700">
                {result.product.tenure} {result.product.tenureUnit}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-slate-500">
                {result.product.paymentFrequency}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-right">
                <div className="font-bold text-green-600">{formatCurrency(result.calculation.netInterest)}</div>
                {result.isBestReturn && (
                  <div className="text-[10px] text-amber-600 font-bold mt-1 uppercase tracking-wider">Best Return</div>
                )}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-right font-black text-slate-900">
                {formatCurrency(result.calculation.estimatedMaturityValue)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
