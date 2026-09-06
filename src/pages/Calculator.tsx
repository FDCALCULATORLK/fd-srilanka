import FDCalculatorForm from '../components/FDCalculatorForm';
import { SectionHeading } from '../components/Shared';

export default function Calculator() {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <SectionHeading 
          title="Fixed Deposit Calculator" 
          subtitle="Estimate your Fixed Deposit returns, including interest earned and tax deductions, using our simple calculator."
        />
        <FDCalculatorForm />
      </div>
    </div>
  );
}
