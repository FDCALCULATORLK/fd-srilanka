import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { Bank, FDProduct } from '../../types/fd';
import { Plus, Edit2, ShieldAlert, Trash2 } from 'lucide-react';

export default function AdminRates() {
  const [rates, setRates] = useState<any[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRate, setEditingRate] = useState<Partial<FDProduct> | null>(null);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  // Filters
  const [filterBank, setFilterBank] = useState('');
  const [filterCustomer, setFilterCustomer] = useState('');
  const [clearing, setClearing] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ratesData, banksData] = await Promise.all([
        apiFetch('/api/admin/rates'),
        apiFetch('/api/admin/banks')
      ]);
      setRates(ratesData);
      setBanks(banksData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRate) return;
    setError('');

    try {
      if (editingRate.interestRate && editingRate.interestRate < 0) throw new Error("Interest rate cannot be negative");
      if (editingRate.tenure && editingRate.tenure <= 0) throw new Error("Tenure must be greater than zero");
      if (editingRate.minimumDeposit && editingRate.minimumDeposit < 0) throw new Error("Minimum deposit cannot be negative");
      if (editingRate.maximumDeposit && editingRate.minimumDeposit && editingRate.maximumDeposit < editingRate.minimumDeposit) {
        throw new Error("Maximum deposit must be >= minimum deposit");
      }
      if (editingRate.effectiveUntil && editingRate.effectiveFrom && new Date(editingRate.effectiveUntil) < new Date(editingRate.effectiveFrom)) {
        throw new Error("Effective until cannot be before effective from");
      }

      // Convert camelCase to snake_case for DB
      const dbPayload = {
        bank_id: editingRate.bankId,
        product_name: editingRate.productName,
        customer_type: editingRate.customerType,
        tenure: editingRate.tenure,
        tenure_unit: editingRate.tenureUnit,
        interest_rate: editingRate.interestRate,
        payment_frequency: editingRate.paymentFrequency,
        minimum_deposit: editingRate.minimumDeposit,
        maximum_deposit: editingRate.maximumDeposit,
        effective_from: editingRate.effectiveFrom || new Date().toISOString(),
        effective_until: editingRate.effectiveUntil,
        status: editingRate.status || 'active',
        is_demo: editingRate.isDemo ?? false,
        last_verified: new Date().toISOString(),
      };

      if (editingRate.id) {
        await apiFetch(`/api/admin/rates/${editingRate.id}`, {
          method: 'PUT',
          body: JSON.stringify(dbPayload)
        });
      } else {
        await apiFetch('/api/admin/rates', {
          method: 'POST',
          body: JSON.stringify(dbPayload)
        });
      }
      setEditingRate(null);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const confirmDelete = async (id: string) => {
    try {
      await apiFetch(`/api/admin/rates/${id}`, { method: 'DELETE' });
      setDeletingId(null);
      fetchData();
    } catch (err: any) {
      setError(`Deletion failed: ${err.message}`);
      setDeletingId(null);
    }
  };

  const executeClearDemoData = async () => {
    setClearing(true);
    setShowClearConfirm(false);
    try {
      const demoRates = rates.filter(r => r.is_demo);
      for (const rate of demoRates) {
        await apiFetch(`/api/admin/rates/${rate.id}`, { method: 'DELETE' });
      }
      await fetchData();
    } catch (err: any) {
      setError(`Bulk deletion failed: ${err.message}`);
    } finally {
      setClearing(false);
    }
  };

  const filteredRates = rates.filter(r => {
    if (filterBank && r.bank_id !== filterBank) return false;
    if (filterCustomer && r.customer_type !== filterCustomer) return false;
    return true;
  });

  if (loading && rates.length === 0) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Custom Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Rate</h3>
            <p className="text-slate-600 mb-6">Are you sure you want to delete this FD product/tenure?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeletingId(null)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={() => confirmDelete(deletingId)} className="px-4 py-2 bg-red-600 text-white font-medium hover:bg-red-700 rounded-lg transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Demo Data Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Clear Demo Data</h3>
            <p className="text-slate-600 mb-6">Are you sure you want to permanently delete all demo rates? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowClearConfirm(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={executeClearDemoData} className="px-4 py-2 bg-red-600 text-white font-medium hover:bg-red-700 rounded-lg transition-colors">Clear Data</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Manage FD Rates</h1>
        <div className="flex gap-3">
          {rates.some(r => r.is_demo) && (
            <button
              onClick={() => setShowClearConfirm(true)}
              disabled={clearing}
              className="bg-amber-100 text-amber-800 px-4 py-2 rounded-lg font-medium hover:bg-amber-200 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              {clearing ? 'Clearing...' : 'Clear Demo Data'}
            </button>
          )}
          <button
            onClick={() => setEditingRate({ status: 'active', customerType: 'individual', tenureUnit: 'months', paymentFrequency: 'at_maturity', minimumDeposit: 0, isDemo: false })}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Rate
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
          <ShieldAlert className="w-5 h-5" /> {error}
        </div>
      )}

      {editingRate && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
          <h2 className="text-xl font-bold mb-4">{editingRate.id ? 'Edit FD Rate' : 'Add New FD Rate'}</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-700 mb-1">Bank *</label>
                <select required value={editingRate.bankId || ''} onChange={e => setEditingRate({...editingRate, bankId: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  <option value="">Select Bank</option>
                  {banks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
                <input required type="text" value={editingRate.productName || ''} onChange={e => setEditingRate({...editingRate, productName: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Customer Type *</label>
                <select required value={editingRate.customerType || 'individual'} onChange={e => setEditingRate({...editingRate, customerType: e.target.value as any})} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  <option value="individual">Individual</option>
                  <option value="senior_citizen">Senior Citizen</option>
                  <option value="corporate">Corporate</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tenure (Number) *</label>
                <input required type="number" min="1" step="1" value={editingRate.tenure || ''} onChange={e => setEditingRate({...editingRate, tenure: Number(e.target.value)})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tenure Unit *</label>
                <select required value={editingRate.tenureUnit || 'months'} onChange={e => setEditingRate({...editingRate, tenureUnit: e.target.value as any})} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  <option value="days">Days</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Interest Rate (%) *</label>
                <input required type="number" step="0.01" min="0" value={editingRate.interestRate || ''} onChange={e => setEditingRate({...editingRate, interestRate: Number(e.target.value)})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Payment Freq *</label>
                <select required value={editingRate.paymentFrequency || 'at_maturity'} onChange={e => setEditingRate({...editingRate, paymentFrequency: e.target.value as any})} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  <option value="at_maturity">At Maturity</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="annually">Annually</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Min Deposit</label>
                <input required type="number" min="0" value={editingRate.minimumDeposit ?? 0} onChange={e => setEditingRate({...editingRate, minimumDeposit: Number(e.target.value)})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Max Deposit</label>
                <input type="number" min="0" value={editingRate.maximumDeposit ?? ''} onChange={e => setEditingRate({...editingRate, maximumDeposit: e.target.value ? Number(e.target.value) : undefined})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="No limit" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select required value={editingRate.status || 'active'} onChange={e => setEditingRate({...editingRate, status: e.target.value as any})} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              
              <div className="flex items-center mt-6">
                <input type="checkbox" id="isDemo" checked={editingRate.isDemo || false} onChange={e => setEditingRate({...editingRate, isDemo: e.target.checked})} className="w-4 h-4 text-blue-600 rounded border-slate-300" />
                <label htmlFor="isDemo" className="ml-2 text-sm font-medium text-slate-700">Mark as Demo / Sample Data</label>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => setEditingRate(null)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700">Save Rate</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <select value={filterBank} onChange={e => setFilterBank(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option value="">All Banks</option>
          {banks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select value={filterCustomer} onChange={e => setFilterCustomer(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option value="">All Customer Types</option>
          <option value="individual">Individual</option>
          <option value="senior_citizen">Senior</option>
          <option value="corporate">Corporate</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-600">
                <th className="p-4">Bank</th>
                <th className="p-4">Product</th>
                <th className="p-4">Tenure</th>
                <th className="p-4 text-right">Rate</th>
                <th className="p-4 text-center">Update Type</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Last Updated</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRates.map(rate => (
                <tr key={rate.id} className="hover:bg-slate-50 transition-colors text-sm">
                  <td className="p-4 font-medium text-slate-900">{rate.banks?.name}</td>
                  <td className="p-4 text-slate-600">
                    {rate.product_name}
                    <div className="text-xs text-slate-400 capitalize">{rate.customer_type} • {rate.payment_frequency.replace('_', ' ')}</div>
                  </td>
                  <td className="p-4 text-slate-900 font-medium">{rate.tenure} {rate.tenure_unit}</td>
                  <td className="p-4 text-right font-bold text-blue-600">{Number(rate.interest_rate).toFixed(2)}%</td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                      {rate.sync_mode === 'automatic' ? 'Automatic' : 'Manual Rate'}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${rate.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>
                      {rate.status}
                    </span>
                    {rate.is_demo && <div className="mt-1"><span className="inline-flex bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-medium">Demo</span></div>}
                  </td>
                  <td className="p-4 text-right text-slate-500 text-xs">
                    {new Date(rate.last_verified || rate.updated_at || rate.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => setEditingRate({
                      id: rate.id,
                      bankId: rate.bank_id,
                      productName: rate.product_name,
                      customerType: rate.customer_type,
                      tenure: rate.tenure,
                      tenureUnit: rate.tenure_unit,
                      interestRate: rate.interest_rate,
                      paymentFrequency: rate.payment_frequency,
                      minimumDeposit: rate.minimum_deposit,
                      maximumDeposit: rate.maximum_deposit,
                      effectiveFrom: rate.effective_from,
                      effectiveUntil: rate.effective_until,
                      status: rate.status,
                      isDemo: rate.is_demo
                    })} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeletingId(rate.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRates.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">No FD rates found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
