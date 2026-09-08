import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { Building2, Percent, CheckCircle, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/admin/metrics')
      .then(data => {
        setMetrics(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div className="text-red-500">Error: {error}</div>;

  const statCards = [
    { title: 'Total Banks', value: metrics?.totalBanks || 0, icon: Building2, color: 'bg-blue-500' },
    { title: 'Total FD Rates', value: metrics?.totalRates || 0, icon: Percent, color: 'bg-purple-500' },
    { title: 'Active Rates', value: metrics?.activeRates || 0, icon: CheckCircle, color: 'bg-emerald-500' },
    { title: 'Demo Rates', value: metrics?.demoRates || 0, icon: Database, color: 'bg-amber-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-2">Overview of your FD data and quick actions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`${stat.color} p-4 rounded-xl text-white`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-medium text-slate-500">{stat.title}</div>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/admin/banks" className="p-4 border border-slate-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center gap-4 group">
            <div className="bg-slate-100 p-3 rounded-lg group-hover:bg-blue-100 text-slate-700 group-hover:text-blue-700 transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-slate-900 group-hover:text-blue-900">Manage Banks</div>
              <div className="text-sm text-slate-500">Add or edit bank profiles</div>
            </div>
          </Link>
          <Link to="/admin/rates" className="p-4 border border-slate-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center gap-4 group">
            <div className="bg-slate-100 p-3 rounded-lg group-hover:bg-blue-100 text-slate-700 group-hover:text-blue-700 transition-colors">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-slate-900 group-hover:text-blue-900">Manage FD Rates</div>
              <div className="text-sm text-slate-500">Update interest rates and tenures</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
