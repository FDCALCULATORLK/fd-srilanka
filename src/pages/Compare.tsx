import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import FDSearchForm from '../components/FDSearchForm';
import ComparisonTable from '../components/ComparisonTable';
import FDResultCard from '../components/FDResultCard';
import { EmptyState, SectionHeading } from '../components/Shared';
import { Bank } from '../types/fd';

export default function Compare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  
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

    const fetchResults = async () => {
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
        setError('An unexpected error occurred. Please try again.');
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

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
          subtitle="Enter your deposit amount and preferred tenure to find the best matching sample FD options."
        />
        
        <div className="mb-12">
          <FDSearchForm />
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-blue-600"></div>
            <p className="mt-4 text-sm font-bold text-slate-500 uppercase tracking-widest">Loading Rates...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-8">
            <p className="font-bold">{error}</p>
          </div>
        )}

        {hasSearched && !loading && !error && (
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
           description="Use the search form above to specify your deposit amount and tenure to view matched demo FD rates."
         />
        )}
      </div>
    </div>
  );
}
