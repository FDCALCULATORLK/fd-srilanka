import React, { useState, useEffect } from 'react';

export default function LoadingState() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 600),
      setTimeout(() => setStep(2), 1200),
      setTimeout(() => setStep(3), 1800),
      setTimeout(() => setStep(4), 2400)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const steps = [
    "Checking available banks",
    "Comparing FD rates",
    "Checking your deposit amount",
    "Finding the best available option"
  ];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-12 max-w-lg w-full relative overflow-hidden">
        {/* Subtle background pulse */}
        <div className="absolute top-0 left-0 w-full h-1 bg-blue-100">
          <div className="h-full bg-blue-600 animate-pulse" style={{ width: '100%' }}></div>
        </div>

        <div className="text-center mb-8">
          <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
            <svg className="w-6 h-6 text-blue-600 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Checking Today's FD Rates</h2>
          <p className="text-slate-500 text-sm">We're checking the latest available rates to find the best FD options for you.</p>
        </div>

        <div className="space-y-4 mb-8">
          {steps.map((text, index) => (
            <div key={index} className={`flex items-center gap-4 transition-all duration-500 ${step >= index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${step > index ? 'bg-green-100 text-green-600' : step === index ? 'bg-blue-100 text-blue-600 animate-pulse' : 'bg-slate-100 text-slate-300'}`}>
                {step > index ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : step === index ? (
                  <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                ) : (
                  <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                )}
              </div>
              <span className={`text-sm font-medium ${step >= index ? 'text-slate-700' : 'text-slate-400'}`}>
                {text}
              </span>
            </div>
          ))}
        </div>

        <div className="text-center pt-6 border-t border-slate-100">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Finding Your Best FD Deal</p>
          <p className="text-xs text-slate-400">Please wait while we compare the available options...</p>
        </div>
      </div>
    </div>
  );
}
