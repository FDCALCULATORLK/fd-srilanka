import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import FDSearchForm from '../components/FDSearchForm';
import ComparisonTable from '../components/ComparisonTable';
import FDResultCard from '../components/FDResultCard';
import { EmptyState, SectionHeading } from '../components/Shared';
import { getFilteredProducts } from '../utils/filters';
import { mockBanks } from '../data/mockData';

export default function Compare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Extra filters
  const [selectedBank, setSelectedBank] = useState<string>('All');
  
  useEffect(() => {
    // If URL has params, run search automatically
    const amount = searchParams.get('amount');
    const tenure = searchParams.get('tenure');
    const unit = searchParams.get('unit') || 'Months';
    const type = searchParams.get('type') || 'Individual';
    const freq = searchParams.get('freq') || 'At Maturity';
    
    // Check if bank was specifically requested (e.g. from Banks page)
    const bankSlug = searchParams.get('bank');
    if (bankSlug) setSelectedBank(bankSlug);

    if (amount && tenure) {
      const filtered = getFilteredProducts(
        Number(amount),
        Number(tenure),
        unit,
        type,
        freq,
        selectedBank !== 'All' ? selectedBank : undefined
      );
      setResults(filtered);
      setHasSearched(true);
    } else if (bankSlug) {
      // If only bank is specified, use defaults
      const filtered = getFilteredProducts(1000000, 12, 'Months', 'Individual', 'At Maturity', bankSlug);
      setResults(filtered);
      setHasSearched(true);
    }
  }, [searchParams, selectedBank]);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <SectionHeading 
          title="Compare Fixed Deposit Rates" 
          subtitle="Enter your deposit amount and preferred tenure to find the best matching sample FD options."
        />
        
        <div className="mb-12">
          <FDSearchForm />
        </div>

        {hasSearched && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8">
              <h3 className="text-sm font-bold text-slate-800 mb-4 sm:mb-0 uppercase tracking-widest">
                {results.length} Matching {results.length === 1 ? 'Option' : 'Options'}
              </h3>
              
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Filter by Bank:</label>
                <select 
                  className="block w-full sm:w-64 px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors appearance-none"
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                >
                  <option value="All">All Banks</option>
                  {mockBanks.map(b => (
                    <option key={b.id} value={b.slug}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {results.length === 0 ? (
              <EmptyState 
                title="No matching Fixed Deposit options found" 
                description="Try adjusting your deposit amount, tenure, or clearing filters to see more results."
              />
            ) : (
              <>
                {/* Desktop view (Table) */}
                <div className="hidden md:block">
                  <ComparisonTable results={results} />
                </div>
                
                {/* Mobile view (Cards) */}
                <div className="md:hidden space-y-6">
                  {results.map(result => (
                    <FDResultCard 
                      key={result.product.id}
                      product={result.product}
                      bank={result.bank}
                      isBestReturn={result.isBestReturn}
                      estimatedReturn={result.calculation.netInterest}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        
        {!hasSearched && (
           <EmptyState 
           title="Enter your details to compare" 
           description="Use the search form above to specify your deposit amount and tenure to view matched demo FD rates."
         />
        )}
      </div>
    </div>
  );
}
