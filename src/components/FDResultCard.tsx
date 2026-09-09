import React from 'react';
import { Link } from 'react-router-dom';
import { Bank, FDProduct } from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';

interface FDResultCardProps {
  product: FDProduct;
  bank: Bank;
  isBestReturn?: boolean;
  estimatedReturn?: number;
}

const FDResultCard: React.FC<FDResultCardProps> = ({ product, bank, isBestReturn, estimatedReturn }) => {
  return (
    <div className={`group bg-white rounded-2xl shadow-sm border ${isBestReturn ? 'border-amber-300 ring-1 ring-amber-300' : 'border-slate-200'} overflow-hidden flex flex-col hover:border-blue-300 hover:shadow-md transition-all relative`}>
      
      {isBestReturn && (
        <div className="bg-amber-50 text-amber-600 text-[10px] font-bold px-3 py-1.5 uppercase tracking-wider text-center flex items-center justify-center border-b border-amber-100">
          <svg className="w-3.5 h-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          Best Estimated Return
        </div>
      )}

      <div className="p-5 flex-grow flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 font-bold text-sm">
              {bank.logo}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-tight">{bank.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{product.tenure} {product.tenureUnit} • {product.paymentFrequency}</p>
            </div>
          </div>
          {product.isDemo && (
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 uppercase whitespace-nowrap ml-2">Demo</span>
          )}
        </div>

        <div className="mt-2 mb-4 flex justify-between items-end">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Interest</p>
            <div className="text-3xl font-black text-blue-600 leading-none">
              {formatPercentage(product.interestRate)}<span className="text-xs font-medium text-slate-400 ml-1">p.a.</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Min. Deposit</p>
            <p className="text-sm font-bold text-slate-700">
              {product.minimumDeposit === 0 ? "Not published" : formatCurrency(product.minimumDeposit)}
            </p>
          </div>
        </div>

        {estimatedReturn !== undefined && (
          <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Est. Net Return</span>
            <span className="text-base font-bold text-green-600">{formatCurrency(estimatedReturn)}</span>
          </div>
        )}
      </div>

      <div className="p-5 pt-0 mt-auto">
        <Link 
          to={`/compare?bank=${bank.slug}`}
          className="w-full flex items-center justify-center px-4 py-2.5 border border-slate-200 shadow-sm text-sm font-semibold rounded-xl text-slate-700 bg-white hover:bg-slate-50 hover:text-blue-600 transition-colors"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

export default FDResultCard;
