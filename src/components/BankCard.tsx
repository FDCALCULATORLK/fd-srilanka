import React from 'react';
import { Bank } from '../types';
import { Link } from 'react-router-dom';

const BankCard: React.FC<{ bank: Bank }> = ({ bank }) => {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col transition-all hover:shadow-md hover:border-blue-300">
      <div className="p-6 flex-grow">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 font-bold text-xl shadow-inner border border-slate-200">
            {bank.logo}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 leading-tight">{bank.name}</h3>
            <div className="flex items-center text-sm font-medium text-slate-500 mt-1">
              <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              {bank.phone}
            </div>
          </div>
        </div>
        <p className="text-slate-500 text-sm leading-relaxed mb-6">
          {bank.description}
        </p>
      </div>
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex gap-3">
        <Link 
          to={`/compare?bank=${bank.slug}`}
          className="flex-1 flex items-center justify-center px-4 py-2.5 text-sm font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
        >
          View Rates
        </Link>
        <a 
          href={bank.website} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-center px-4 py-2.5 border border-slate-200 text-sm font-bold rounded-xl text-slate-700 bg-white hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm"
        >
          Website
        </a>
      </div>
    </div>
  );
}

export default BankCard;
