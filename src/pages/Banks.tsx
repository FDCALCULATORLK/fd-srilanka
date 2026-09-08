import { useState, useEffect } from 'react';
import BankCard from '../components/BankCard';
import { SectionHeading } from '../components/Shared';
import { Bank } from '../types/fd';

export default function Banks() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const response = await fetch('/api/fd/banks');
        const data = await response.json();
        if (data.success) {
          setBanks(data.data);
        }
      } catch (err) {
        console.error('Failed to load banks', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBanks();
  }, []);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <SectionHeading 
          title="Sri Lankan Banks" 
          subtitle="Explore our directory of leading banks in Sri Lanka offering Fixed Deposit products."
        />
        
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-blue-600"></div>
            <p className="mt-4 text-sm font-bold text-slate-500 uppercase tracking-widest">Loading Banks...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {banks.map(bank => (
              <BankCard key={bank.id} bank={bank} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
