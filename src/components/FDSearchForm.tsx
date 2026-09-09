import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerType, PaymentFrequency, TenureUnit } from '../types';

export default function FDSearchForm() {
  const navigate = useNavigate();
  
  const [amount, setAmount] = useState('1000000');
  const [tenure, setTenure] = useState('12');
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>('Months');
  const [customerType, setCustomerType] = useState<CustomerType>('Individual');
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>('At Maturity');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (Number(amount) <= 0 || Number(tenure) <= 0) return;

    const params = new URLSearchParams({
      amount: amount.toString(),
      tenure: tenure.toString(),
      unit: tenureUnit,
      type: customerType,
      freq: paymentFrequency
    });
    
    navigate(`/compare?${params.toString()}`);
  };

  const getQuickSelectOptions = () => {
    switch(tenureUnit) {
      case 'Months': return [1, 2, 3, 4, 6];
      case 'Years': return [1, 2, 3, 4, 5, 6];
      case 'Days': return [100, 200, 300];
      default: return [];
    }
  };

  const handleUnitChange = (unit: TenureUnit) => {
    setTenureUnit(unit);
    // Optionally change the tenure to a sensible default for the unit, but keeping existing is fine.
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 text-white rounded-[32px] p-6 md:p-8 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 opacity-10 rounded-full -mr-16 -mt-16 pointer-events-none"></div>
      
      <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        
        {/* Deposit Amount */}
        <div className="lg:col-span-2">
          <label htmlFor="amount" className="block text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">
            Deposit Amount (Rs.)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-slate-400 font-bold">Rs.</span>
            </div>
            <input
              type="number"
              name="amount"
              id="amount"
              className="w-full bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 text-white font-bold focus:ring-2 focus:ring-blue-500 transition-colors"
              placeholder="1000000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              required
            />
          </div>
        </div>

        {/* Tenure */}
        <div className="lg:col-span-2">
          <label htmlFor="tenure" className="block text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">
            Tenure
          </label>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <input
                type="number"
                id="tenure"
                name="tenure"
                min="0.1"
                step="any"
                className="w-full bg-slate-800 border-none rounded-2xl py-4 px-4 text-white font-medium focus:ring-2 focus:ring-blue-500 appearance-none"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                required
                placeholder="e.g. 18"
              />
              <select
                id="tenureUnit"
                name="tenureUnit"
                className="w-32 bg-slate-800 border-none rounded-2xl py-4 px-4 text-white font-medium focus:ring-2 focus:ring-blue-500 appearance-none"
                value={tenureUnit}
                onChange={(e) => handleUnitChange(e.target.value as TenureUnit)}
              >
                <option value="Days">Days</option>
                <option value="Months">Months</option>
                <option value="Years">Years</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              {getQuickSelectOptions().map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTenure(val.toString())}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                    tenure === val.toString() 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {val} {tenureUnit === 'Days' ? 'Days' : tenureUnit === 'Months' ? (val === 1 ? 'Month' : 'Months') : (val === 1 ? 'Year' : 'Years')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Frequency */}
        <div className="lg:col-span-1">
          <label htmlFor="frequency" className="block text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">
            Interest Payment
          </label>
          <select
            id="frequency"
            name="frequency"
            className="w-full bg-slate-800 border-none rounded-2xl py-4 px-4 text-white font-medium focus:ring-2 focus:ring-blue-500 appearance-none"
            value={paymentFrequency}
            onChange={(e) => setPaymentFrequency(e.target.value as PaymentFrequency)}
          >
            <option value="At Maturity">At Maturity</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="Annually">Annually</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between border-t border-white/10 pt-6 relative">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6 sm:mb-0 w-full sm:w-auto">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">
            Customer Type
          </label>
          <div className="flex gap-2 w-full sm:w-auto">
            {(['Individual', 'Senior Citizen', 'Corporate'] as CustomerType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setCustomerType(type)}
                className={`flex-1 sm:flex-none px-4 py-3 rounded-xl text-xs font-bold transition-colors ${
                  customerType === type 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {type === 'Senior Citizen' ? 'Senior' : type}
              </button>
            ))}
          </div>
        </div>
        
        <button
          type="submit"
          className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-4 text-sm font-bold rounded-2xl text-white bg-blue-500 hover:bg-blue-400 transition-all shadow-lg shadow-blue-500/20"
        >
          Compare Now
        </button>
      </div>
    </form>
  );
}
