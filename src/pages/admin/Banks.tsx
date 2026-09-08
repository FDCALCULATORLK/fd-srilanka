import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { Bank } from '../../types/fd';
import { Plus, Edit2, Check, X, ShieldAlert } from 'lucide-react';

export default function AdminBanks() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBank, setEditingBank] = useState<Partial<Bank> | null>(null);
  const [error, setError] = useState('');

  const fetchBanks = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/admin/banks');
      setBanks(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBank) return;
    setError('');

    try {
      if (editingBank.id) {
        await apiFetch(`/api/admin/banks/${editingBank.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingBank)
        });
      } else {
        await apiFetch('/api/admin/banks', {
          method: 'POST',
          body: JSON.stringify(editingBank)
        });
      }
      setEditingBank(null);
      fetchBanks();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading && banks.length === 0) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Manage Banks</h1>
        <button
          onClick={() => setEditingBank({ status: 'active' })}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add Bank
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
          <ShieldAlert className="w-5 h-5" /> {error}
        </div>
      )}

      {editingBank && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
          <h2 className="text-xl font-bold mb-4">{editingBank.id ? 'Edit Bank' : 'Add New Bank'}</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                <input required type="text" value={editingBank.name || ''} onChange={e => setEditingBank({...editingBank, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Slug *</label>
                <input required type="text" value={editingBank.slug || ''} onChange={e => setEditingBank({...editingBank, slug: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Logo Text/URL</label>
                <input type="text" value={editingBank.logo || ''} onChange={e => setEditingBank({...editingBank, logo: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
                <input type="text" value={editingBank.website || ''} onChange={e => setEditingBank({...editingBank, website: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <input type="text" value={editingBank.phone || ''} onChange={e => setEditingBank({...editingBank, phone: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={editingBank.status || 'active'} onChange={e => setEditingBank({...editingBank, status: e.target.value as any})} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea rows={3} value={editingBank.description || ''} onChange={e => setEditingBank({...editingBank, description: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => setEditingBank(null)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700">Save Bank</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-600">
                <th className="p-4">Name</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {banks.map(bank => (
                <tr key={bank.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-medium text-slate-900">{bank.name}</td>
                  <td className="p-4 text-slate-500">{bank.slug}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bank.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>
                      {bank.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => setEditingBank(bank)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
