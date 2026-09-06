import { Link } from 'react-router-dom';
import { Landmark } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-50 border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">SL</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">Sri Lanka <span className="text-blue-600">FD Rates</span></span>
            </Link>
            <p className="text-slate-500 text-sm mb-6 max-w-md leading-relaxed">
              Your independent platform to compare Fixed Deposit options from leading Sri Lankan banks. Calculate estimated returns and find the best rates for your savings.
            </p>
          </div>
          
          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase mb-4">Quick Links</h3>
            <ul className="space-y-3 text-sm font-medium">
              <li><Link to="/" className="text-slate-500 hover:text-blue-600 transition-colors">Home</Link></li>
              <li><Link to="/calculator" className="text-slate-500 hover:text-blue-600 transition-colors">Calculator</Link></li>
              <li><Link to="/compare" className="text-slate-500 hover:text-blue-600 transition-colors">Compare</Link></li>
              <li><Link to="/banks" className="text-slate-500 hover:text-blue-600 transition-colors">Banks</Link></li>
              <li><Link to="/about" className="text-slate-500 hover:text-blue-600 transition-colors">About</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase mb-4">Contact</h3>
            <ul className="space-y-3 text-sm font-medium">
              <li className="text-slate-500">contact@srilankafd.lk</li>
              <li className="text-slate-500">Colombo, Sri Lanka</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-200">
          <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-6 mb-8">
            <p className="text-sm text-amber-800 font-bold mb-1">Disclaimer</p>
            <p className="text-xs text-amber-700/80 leading-relaxed">
              Rates displayed on this website may change without notice. Always confirm the latest Fixed Deposit rates and conditions directly with the relevant bank before making a financial decision. We are an independent comparison tool and do not provide financial advice.
            </p>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center text-xs font-medium text-slate-400">
            <p>&copy; {currentYear} Sri Lanka FD Rates. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link to="/about" className="hover:text-slate-900 transition-colors">Privacy Policy</Link>
              <Link to="/about" className="hover:text-slate-900 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
