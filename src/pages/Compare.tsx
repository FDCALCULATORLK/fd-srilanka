import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import FDSearchForm from '../components/FDSearchForm';
import ComparisonTable from '../components/ComparisonTable';
import FDResultCard from '../components/FDResultCard';
import { EmptyState, SectionHeading } from '../components/Shared';
import LoadingState from '../components/LoadingState';
import { Bank } from '../types/fd';

export default function Compare() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  
  const [isExactMatch, setIsExactMatch] = useState<boolean>(true);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);
  const [strategyMessage, setStrategyMessage] = useState<string | null>(null);
  
  // Extra filters
  const [selectedBank, setSelectedBank] = useState<string>('All');
  const [banks, setBanks] = useState<Bank[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch banks for the filter dropdown
    const fetchBanks = async () => {
      try {
        const response = await fetch('/api/fd/banks');
        const data = await response.json();
        if (data.success) {
          setBanks(data.data);
        }
      } catch (err) {
        console.error('Failed to load banks for filter', err);
      }
    };
    fetchBanks();
  }, []);

  const fetchResults = async () => {
    const amount = searchParams.get('amount');
    const tenure = searchParams.get('tenure');
    const unit = searchParams.get('unit') || 'Months';
    const type = searchParams.get('type') || 'Individual';
    const freq = searchParams.get('freq') || 'At Maturity';
    
    if (!amount || !tenure) return;

    setLoading(true);
    setError(null);

    // Map frontend enum values to backend API enum values
    const unitMap: Record<string, string> = { 'Days': 'days', 'Months': 'months', 'Years': 'years' };
    const typeMap: Record<string, string> = { 'Individual': 'individual', 'Senior Citizen': 'senior_citizen', 'Corporate': 'corporate' };
    const freqMap: Record<string, string> = { 'At Maturity': 'at_maturity', 'Monthly': 'monthly', 'Quarterly': 'quarterly', 'Annually': 'annually', 'All': 'all' };

    const apiPayload = {
      amount: Number(amount || 1000000),
      tenure: Number(tenure || 12),
      unit: unitMap[unit] || 'months',
      customer_type: typeMap[type] || 'individual',
      payment_frequency: freqMap[freq] || 'at_maturity',
    };

    try {
      const response = await fetch('/api/fd/compare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiPayload),
      });

      const data = await response.json();

      if (data.success) {
        setIsExactMatch(data.isExactMatch !== false);
        setFallbackMessage(data.fallbackMessage || null);
        setStrategyMessage(data.strategyMessage || null);
        
        // Client-side filtering for specific bank if selected
        let finalResults = data.results;
        if (selectedBank !== 'All') {
          finalResults = finalResults.filter((r: any) => r.bankData?.slug === selectedBank);
        }
        
        // Map backend flat format back to the frontend's nested format expected by UI components
        const mappedResults = finalResults.map((r: any) => ({
          product: r.productData,
          bank: r.bankData,
          calculation: {
            netInterest: r.netInterest,
            estimatedMaturityValue: r.netMaturity
          },
          isBestReturn: r.isBestReturn
        }));
        
        setResults(mappedResults);
        setHasSearched(true);
      } else {
        setError(data.error || 'Failed to fetch comparison results');
        setResults([]);
      }
    } catch (err) {
      console.error('Error fetching FD rates:', err);
      setError('We couldn\'t retrieve the FD comparison right now. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if bank was specifically requested (e.g. from Banks page)
    const bankSlug = searchParams.get('bank');
    if (bankSlug) setSelectedBank(bankSlug);

    const amount = searchParams.get('amount');
    const tenure = searchParams.get('tenure');
    if (amount && tenure) {
      fetchResults();
    } else if (bankSlug) {
      fetchResults();
    }
  }, [searchParams, selectedBank]);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <SectionHeading 
          title="Compare Fixed Deposit Rates" 
          subtitle="Enter your deposit amount and preferred tenure to find the best matching FD options."
        />
        
        <div className="mb-12">
          <FDSearchForm />
        </div>

        {loading && (
          <LoadingState />
        )}

        {error && !loading && (
          <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm mb-8 max-w-lg mx-auto text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Something went wrong</h3>
            <p className="text-slate-500 mb-6">{error}</p>
            <button 
              onClick={fetchResults}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {hasSearched && !loading && !error && (
          <div className="space-y-6">
            
            {results.length > 0 && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-2xl flex items-center gap-3 transition-opacity duration-500 ease-out">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="font-bold">
                  {isExactMatch 
                    ? "Best matching FD options found" 
                    : "We found the best available alternatives"}
                </p>
              </div>
            )}

            {!isExactMatch && fallbackMessage && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-6 rounded-3xl shadow-sm mb-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <h3 className="font-bold text-lg">No Exact Match Found</h3>
                </div>
                <p className="font-medium">{fallbackMessage}</p>
                {strategyMessage && (
                  <div className="mt-2 bg-white/50 p-4 rounded-xl border border-amber-100">
                    <p className="text-sm font-bold text-amber-900 mb-1">RECOMMENDED STRATEGY:</p>
                    <p className="text-sm">{strategyMessage}</p>
                  </div>
                )}
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8">
              <h3 className="text-sm font-bold text-slate-800 mb-4 sm:mb-0 uppercase tracking-widest">
                {isExactMatch ? 'Exact Matches' : 'Best Available Alternatives'}: {results.length} {results.length === 1 ? 'Option' : 'Options'}
              </h3>
              
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Filter by Bank:</label>
                <select 
                  className="block w-full sm:w-64 px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors appearance-none"
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                >
                  <option value="All">All Banks</option>
                  {banks.map(b => (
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
        
        {!hasSearched && !loading && !error && (
           <EmptyState
            title="Enter your details to compare"
            description="Use the search form above to specify your deposit amount and tenure to view matched FD rates."
         />
        )}
      </div>
    </div>
  );
}
