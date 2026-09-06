import { SectionHeading } from '../components/Shared';

export default function About() {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <SectionHeading title="About Sri Lanka FD Rates" />
        
        <div className="prose prose-blue prose-lg text-gray-600 space-y-8">
          <p className="lead text-xl text-gray-900 font-medium">
            This platform is designed to make comparing Fixed Deposit options simpler and more transparent for Sri Lankan consumers.
          </p>
          
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Goal</h2>
            <p>
              We want to help users compare Fixed Deposit products from multiple major Sri Lankan banks in one place. By bringing the options together, we aim to save you time and help you make better financial decisions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">How We Compare</h2>
            <p>
              When the full system is completed, users will be able to enter an amount and tenure and compare eligible products based on key factors such as:
            </p>
            <ul className="list-disc pl-5 mt-4 space-y-2">
              <li>Interest rate (p.a.)</li>
              <li>Minimum deposit requirements</li>
              <li>Available tenures</li>
              <li>Payment frequency options</li>
              <li>Estimated net return</li>
            </ul>
          </section>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mt-10">
            <h2 className="text-xl font-bold text-amber-900 mb-3">Important Disclaimer</h2>
            <ul className="space-y-3 text-sm text-amber-800">
              <li className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                This website is an independent comparison tool.
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                It is not a bank or financial institution.
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                It does not provide financial advice.
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                Displayed rates should always be confirmed with the respective bank.
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                Estimated returns may differ from actual bank calculations due to variations in rounding, compounding, and tax policies.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
