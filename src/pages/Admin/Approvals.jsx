import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminApprovals() {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingOwners();
  }, []);

  const fetchPendingOwners = async () => {
    try {
      const { data, error } = await supabase
        .from('owners')
        .select('id, company_name, phone_number, verification_status, created_at, users(name, email)')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setOwners(data || []);
    } catch (error) {
      console.error('Error fetching owners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (ownerId) => {
    try {
      const { error } = await supabase
        .from('owners')
        .update({ verification_status: 'approved' })
        .eq('id', ownerId);

      if (error) throw error;
      setOwners(owners.map(o => o.id === ownerId ? { ...o, verification_status: 'approved' } : o));
    } catch (error) {
      console.error('Error approving owner:', error);
    }
  };

  const handleReject = async (ownerId) => {
    try {
      const { error } = await supabase
        .from('owners')
        .update({ verification_status: 'rejected' })
        .eq('id', ownerId);

      if (error) throw error;
      setOwners(owners.map(o => o.id === ownerId ? { ...o, verification_status: 'rejected' } : o));
    } catch (error) {
      console.error('Error rejecting owner:', error);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || colors.pending;
  };

  const pendingOwners = owners.filter(o => o.verification_status === 'pending');

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Owner Verification Approvals</h1>

      {loading ? (
        <p>Loading...</p>
      ) : pendingOwners.length === 0 ? (
        <p className="text-gray-600">No pending approvals.</p>
      ) : (
        <div className="space-y-6">
          {owners.map((owner) => (
            <div key={owner.id} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-semibold mb-1">{owner.users?.name}</h3>
                  <p className="text-gray-600 mb-2">{owner.users?.email}</p>
                  {owner.company_name && (
                    <p className="text-gray-600">Company: {owner.company_name}</p>
                  )}
                  <p className="text-gray-600">Phone: {owner.phone_number}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadge(owner.verification_status)}`}>
                  {owner.verification_status.toUpperCase()}
                </span>
              </div>

              {owner.verification_status === 'pending' && (
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    onClick={() => handleApprove(owner.id)}
                    className="bg-green-500 hover:bg-green-600 text-white py-2 px-6 rounded font-semibold"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(owner.id)}
                    className="bg-red-500 hover:bg-red-600 text-white py-2 px-6 rounded font-semibold"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-12 bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Verification Summary</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-4xl font-bold text-yellow-600">{owners.filter(o => o.verification_status === 'pending').length}</p>
            <p className="text-gray-600 mt-2">Pending</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-green-600">{owners.filter(o => o.verification_status === 'approved').length}</p>
            <p className="text-gray-600 mt-2">Approved</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-red-600">{owners.filter(o => o.verification_status === 'rejected').length}</p>
            <p className="text-gray-600 mt-2">Rejected</p>
          </div>
        </div>
      </div>
    </div>
  );
}
