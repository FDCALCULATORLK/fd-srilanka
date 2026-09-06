import { mockBanks } from '../data/mockData';
import BankCard from '../components/BankCard';
import { SectionHeading } from '../components/Shared';

export default function Banks() {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <SectionHeading 
          title="Sri Lankan Banks" 
          subtitle="Explore our sample directory of leading banks in Sri Lanka offering Fixed Deposit products."
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {mockBanks.map(bank => (
            <BankCard key={bank.id} bank={bank} />
          ))}
        </div>
      </div>
    </div>
  );
}
