import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import FDSearchForm from '../components/FDSearchForm';
import FDResultCard from '../components/FDResultCard';
import { SectionHeading } from '../components/Shared';

export default function Home() {
  const [topRates, setTopRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopRates = async () => {
      try {
        const response = await fetch('/api/fd/top-rates');
        const data = await response.json();
        if (data.success) {
          // Format them to match the expected props {product, bank}
          const formatted = data.data.map((row: any) => ({
            product: {
              id: row.id,
              bankId: row.bank_id,
              productName: row.product_name,
              customerType: row.customer_type,
              tenure: row.tenure,
              tenureUnit: row.tenure_unit,
              interestRate: row.interest_rate,
              paymentFrequency: row.payment_frequency,
              minimumDeposit: row.minimum_deposit,
              maximumDeposit: row.maximum_deposit,
              effectiveFrom: row.effective_from,
              status: row.status,
              isDemo: row.is_demo
            },
            bank: {
              id: row.banks.id,
              name: row.banks.name,
              slug: row.banks.slug,
              logo: row.banks.logo,
              website: row.banks.website,
              phone: row.banks.phone,
              description: row.banks.description,
              status: row.banks.status
            }
          }));
          setTopRates(formatted);
        }
      } catch (err) {
        console.error('Failed to load top rates', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTopRates();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-slate-50 pt-16 md:pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
          <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider rounded-full mb-6">
            Official Comparison Tool
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
            Find the Best Fixed Deposit Rates in Sri Lanka
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Compare Fixed Deposit options from leading Sri Lankan banks and estimate your potential returns in seconds.
          </p>
        </div>
      </section>

      {/* Search Form */}
      <section className="px-4 sm:px-6 lg:px-8 relative z-20 max-w-7xl mx-auto w-full mb-12">
        <FDSearchForm />
      </section>

      {/* Popular Options Section */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full mb-20 mt-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h2 className="font-bold text-slate-800">Popular Fixed Deposit Options</h2>
          </div>
          
          <div className="p-6 bg-slate-50/50">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-blue-600"></div>
              </div>
            ) : topRates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {topRates.map((item) => (
                  <FDResultCard 
                    key={item.product.id}
                    product={item.product}
                    bank={item.bank}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                No active rates available to display.
              </div>
            )}
            
            <div className="mt-8 text-center">
              <Link
                to="/compare"
                className="inline-flex items-center justify-center px-6 py-3 border border-slate-200 text-sm font-bold rounded-xl text-slate-600 bg-white hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm"
              >
                View all available rates
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-gray-50 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeading title="How It Works" centered />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-16">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center relative pt-12">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold absolute -top-8 left-1/2 transform -translate-x-1/2 shadow-lg ring-4 ring-white">1</div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Enter Your Deposit</h3>
              <p className="text-gray-600 leading-relaxed">Choose how much you want to invest. Knowing the exact amount helps find products with matching minimum deposit rules.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center relative pt-12">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold absolute -top-8 left-1/2 transform -translate-x-1/2 shadow-lg ring-4 ring-white">2</div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Select Your Tenure</h3>
              <p className="text-gray-600 leading-relaxed">Choose how long you want to keep the money in the Fixed Deposit. Longer tenures often yield better interest rates.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center relative pt-12">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold absolute -top-8 left-1/2 transform -translate-x-1/2 shadow-lg ring-4 ring-white">3</div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Compare Banks</h3>
              <p className="text-gray-600 leading-relaxed">See available FD options and compare estimated returns across multiple Sri Lankan banks instantly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Compare Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <SectionHeading title="Why Compare Fixed Deposits?" centered />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {[
            { title: 'Find Better Rates', desc: 'Even a 0.5% difference can mean thousands of extra Rupees over a long tenure.' },
            { title: 'Check Minimums', desc: 'Compare minimum deposit requirements easily across different banking products.' },
            { title: 'Explore Tenures', desc: 'See how locking your money for an extra 6 months might significantly boost returns.' },
            { title: 'Estimate Returns', desc: 'Get clear estimates of your gross interest, tax, and final net maturity value.' },
            { title: 'Save Your Time', desc: 'Stop browsing 10 different bank websites. We bring all the options to one place.' },
          ].map((item, i) => (
            <div key={i} className="bg-white p-6 rounded-xl border border-gray-200 hover:border-blue-300 transition-colors shadow-sm">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mb-4 text-blue-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-600 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-900 py-16 px-4 sm:px-6 lg:px-8 text-center mt-auto">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-6">Ready to Compare FD Rates?</h2>
          <p className="text-blue-200 text-lg mb-8">Start maximizing your savings today by finding the best available Fixed Deposit in Sri Lanka.</p>
          <Link
            to="/compare"
            className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-base font-bold rounded-lg text-blue-900 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-900 focus:ring-white transition-colors"
          >
            Compare FD Rates Now
          </Link>
        </div>
      </section>
    </div>
  );
}
