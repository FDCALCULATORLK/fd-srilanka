import React, { useState, useEffect } from 'react';
import { useAuth } from '../../components/AuthProvider';

export default function AdminSync() {
  const { session } = useAuth();
  const [banks, setBanks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncingBank, setSyncingBank] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const [pendingReviews, setPendingReviews] = useState<any[]>([]);
  const [loadingPending, setLoadingPending] = useState(true);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewMessage, setReviewMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    fetchBanks();
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const response = await fetch('/api/admin/sync/pending', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      const data = await response.json();
      setPendingReviews(Array.isArray(data) ? data : []);
      setLoadingPending(false);
    } catch (err) {
      console.error(err);
      setLoadingPending(false);
    }
  };

  const handleApprove = async (id: string) => {
    setReviewingId(id);
    setReviewMessage(null);
    try {
      const response = await fetch(`/api/admin/sync/approve/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      const data = await response.json();
      if (data.success) {
        setReviewMessage({ type: 'success', text: 'Rate successfully verified and published.' });
        fetchPending();
      } else {
        setReviewMessage({ type: 'error', text: data.error || 'Failed to approve' });
      }
    } catch (err) {
      setReviewMessage({ type: 'error', text: 'Failed to approve' });
    } finally {
      setReviewingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setReviewingId(id);
    setReviewMessage(null);
    try {
      const response = await fetch(`/api/admin/sync/reject/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      const data = await response.json();
      if (data.success) {
        setReviewMessage({ type: 'success', text: 'Rate rejected and excluded from public results.' });
        fetchPending();
      } else {
        setReviewMessage({ type: 'error', text: data.error || 'Failed to reject' });
      }
    } catch (err) {
      setReviewMessage({ type: 'error', text: 'Failed to reject' });
    } finally {
      setReviewingId(null);
    }
  };

  const fetchBanks = async () => {
    try {
      const response = await fetch('/api/admin/banks', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      const data = await response.json();
      setBanks(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleTestSync = async (bankSlug: string) => {
    setSyncingBank(bankSlug);
    setTestResult(null);
    try {
      const response = await fetch(`/api/admin/sync/test/${bankSlug}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      const data = await response.json();
      setTestResult({ bankSlug, data });
    } catch (err) {
      console.error(err);
      alert('Error triggering test sync');
    } finally {
      setSyncingBank(null);
    }
  };

  const handleRealSync = async (bankId: string) => {
    setSyncingBank(bankId);
    try {
      const response = await fetch(`/api/admin/sync/trigger/${bankId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      const data = await response.json();
      setReviewMessage({ type: 'success', text: `Sync completed. Extracted: ${data.extracted || 0}, Updated: ${data.updated || 0}. Check Pending Reviews if Aggregators were used.` });
      fetchPending();
      fetchBanks();
    } catch (err) {
      console.error(err);
      alert('Error triggering sync');
    } finally {
      setSyncingBank(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rate Sync</h1>
          <p className="text-slate-500">Manage automated rate extraction and verification</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-12">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h2 className="font-bold text-slate-800">Bank Source Status</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Bank</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Last Sync</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-4 text-center">Loading...</td></tr>
              ) : banks.map(bank => (
                <tr key={bank.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{bank.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {bank.last_sync_status === 'success' ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Success</span>
                    ) : bank.last_sync_status === 'failed' ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Failed</span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-800">No data</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {bank.last_sync_at ? new Date(bank.last_sync_at).toLocaleString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => handleTestSync(bank.slug)}
                      disabled={syncingBank === bank.slug}
                      className="text-blue-600 hover:text-blue-900 mr-4 font-bold"
                    >
                      Test Mode
                    </button>
                    <button 
                      onClick={() => handleRealSync(bank.id)}
                      disabled={syncingBank === bank.id}
                      className="text-amber-600 hover:text-amber-900 font-bold"
                    >
                      Real Sync
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      
      {/* Pending Reviews Section */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-200 overflow-hidden mb-12">
        <div className="px-6 py-4 border-b border-amber-200 bg-amber-50 flex justify-between items-center">
          <div>
            <h2 className="font-bold text-amber-900">Pending Reviews</h2>
            <p className="text-sm text-amber-700">Rates from unofficial aggregators waiting for manual verification before going live.</p>
          </div>
        </div>
        
        {reviewMessage && (
          <div className={`px-6 py-3 ${reviewMessage.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'} border-b`}>
            {reviewMessage.text}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Bank</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Old → New Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Source</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {loadingPending ? (
                <tr><td colSpan={6} className="px-6 py-4 text-center text-slate-500">Loading...</td></tr>
              ) : pendingReviews.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-4 text-center text-slate-500">No rates pending review.</td></tr>
              ) : pendingReviews.map(review => (
                <tr key={review.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{review.banks?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{review.product_name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    <div>{review.tenure} {review.tenure_unit}</div>
                    <div className="text-xs">{review.payment_frequency} • {review.customer_type}</div>
                    <div className="text-xs">
                      Min {review.minimum_deposit === 0 ? 'Not published' : `Rs. ${review.minimum_deposit}`}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {review.previous_interest_rate ? (
                      <span className="line-through text-slate-400 mr-2">{review.previous_interest_rate}%</span>
                    ) : (
                      <span className="text-slate-400 mr-2">New</span>
                    )}
                    <span className="font-bold text-amber-600">{review.new_interest_rate}%</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800 mb-1">{review.source_type}</span>
                    <div className="text-xs truncate max-w-[200px]" title={review.source_url}>{review.source_url}</div>
                    <div className="text-xs mt-1">{new Date(review.created_at).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => handleApprove(review.id)}
                      disabled={reviewingId === review.id}
                      className="text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100 px-3 py-1 rounded mr-2 disabled:opacity-50"
                    >
                      {reviewingId === review.id ? '...' : 'Approve'}
                    </button>
                    <button 
                      onClick={() => handleReject(review.id)}
                      disabled={reviewingId === review.id}
                      className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded disabled:opacity-50"
                    >
                      {reviewingId === review.id ? '...' : 'Reject'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {testResult && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-12">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h2 className="font-bold text-slate-800">Test Results: {testResult.bankSlug}</h2>
          </div>
          <div className="p-6">
             <pre className="text-xs bg-slate-100 p-4 rounded overflow-auto max-h-96">
               {JSON.stringify(testResult.data, null, 2)}
             </pre>
          </div>
        </div>
      )}
    </div>
  );
}
