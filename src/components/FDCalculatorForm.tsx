import { useState, useEffect } from 'react';
import { TenureUnit, PaymentFrequency, FDCalculationResult } from '../types';
import { calculateInterest } from '../utils/calculations';
import { formatCurrency, formatPercentage } from '../utils/formatters';

export default function FDCalculatorForm() {
  const [depositAmount, setDepositAmount] = useState<string>('1000000');
  const [interestRate, setInterestRate] = useState<string>('9.5');
  const [tenure, setTenure] = useState<string>('12');
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>('Months');
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>('At Maturity');
  const [taxRate, setTaxRate] = useState<string>('5');
  
  const [result, setResult] = useState<FDCalculationResult | null>(null);

  useEffect(() => {
    handleCalculate();
  }, [depositAmount, interestRate, tenure, tenureUnit, paymentFrequency, taxRate]);

  const handleCalculate = () => {
    const principal = parseFloat(depositAmount);
    const rate = parseFloat(interestRate);
    const t = parseFloat(tenure);
    const tax = parseFloat(taxRate) || 0;

    if (isNaN(principal) || isNaN(rate) || isNaN(t) || principal <= 0 || rate < 0 || t <= 0) {
      setResult(null);
      return;
    }

    const calculation = calculateInterest(principal, rate, t, tenureUnit, tax);
    setResult(calculation);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Input Form */}
      <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8">
        <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">FD Calculator</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Deposit Amount */}
          <div className="md:col-span-2">
            <label htmlFor="calc-amount" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Deposit Amount (Rs.)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-slate-400 font-bold">Rs.</span>
              </div>
              <input
                type="number"
                id="calc-amount"
                className="block w-full pl-12 pr-4 py-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                min="1"
              />
            </div>
          </div>

          {/* Interest Rate */}
          <div>
            <label htmlFor="calc-rate" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Annual Interest Rate (%)
            </label>
            <div className="relative">
              <input
                type="number"
                id="calc-rate"
                className="block w-full pl-4 pr-10 py-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                step="0.01"
                min="0"
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <span className="text-slate-400 font-bold">%</span>
              </div>
            </div>
          </div>

          {/* Tenure */}
          <div>
            <label htmlFor="calc-tenure" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Tenure
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                id="calc-tenure"
                className="block w-full pl-4 py-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                min="1"
              />
              <select
                className="block w-32 px-4 py-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors appearance-none"
                value={tenureUnit}
                onChange={(e) => setTenureUnit(e.target.value as TenureUnit)}
              >
                <option value="Days">Days</option>
                <option value="Months">Months</option>
                <option value="Years">Years</option>
              </select>
            </div>
          </div>

          {/* Payment Frequency */}
          <div>
            <label htmlFor="calc-freq" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Payment Frequency
            </label>
            <select
              id="calc-freq"
              className="block w-full px-4 py-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors appearance-none"
              value={paymentFrequency}
              onChange={(e) => setPaymentFrequency(e.target.value as PaymentFrequency)}
            >
              <option value="At Maturity">At Maturity</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Annually">Annually</option>
            </select>
          </div>

          {/* Withholding Tax */}
          <div>
            <label htmlFor="calc-tax" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Withholding Tax (WHT) %
            </label>
            <div className="relative">
              <input
                type="number"
                id="calc-tax"
                className="block w-full pl-4 pr-10 py-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 font-bold bg-slate-50 transition-colors"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                step="0.1"
                min="0"
                placeholder="0"
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <span className="text-slate-400 font-bold">%</span>
              </div>
            </div>
            <p className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tax rules vary. Enter 0 if exempt.</p>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="lg:col-span-1">
        <div className="bg-slate-900 rounded-3xl shadow-2xl overflow-hidden text-white sticky top-28 relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 opacity-10 rounded-full -mr-16 -mt-16 pointer-events-none"></div>
          <div className="p-6 md:p-8 relative z-10">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-white/10 pb-4">Calculation Summary</h3>
            
            {!result ? (
              <div className="text-center py-8 opacity-70">
                <p className="text-sm font-medium">Enter valid details to see your estimated returns.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Deposit Amount</p>
                  <p className="text-2xl font-bold">{formatCurrency(result.depositAmount)}</p>
                </div>
                
                <div className="pt-4 border-t border-white/10">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-bold text-slate-300">Gross Interest</p>
                    <p className="font-bold">{formatCurrency(result.grossInterest)}</p>
                  </div>
                  <div className="flex justify-between items-center text-slate-400 text-xs font-medium mb-2">
                    <p>Tax Amount ({taxRate}%)</p>
                    <p>- {formatCurrency(result.taxAmount)}</p>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <p className="text-xs font-bold text-slate-300">Net Interest</p>
                    <p className="font-bold text-green-400">{formatCurrency(result.netInterest)}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10 mt-6">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Estimated Maturity Value</p>
                  <p className="text-4xl font-black tracking-tight text-blue-400">{formatCurrency(result.estimatedMaturityValue)}</p>
                </div>
              </div>
            )}
          </div>
          <div className="bg-slate-800 p-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
            Estimates only. Actual returns may vary depending on bank conditions.
          </div>
        </div>
      </div>
    </div>
  );
}
