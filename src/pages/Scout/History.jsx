import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function ScoutHistory() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('scout_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'matched':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">My Leads</h1>

      <div className="mb-8 p-4 bg-blue-50 rounded-lg">
        <p className="text-gray-700">
          <span className="font-semibold">Total Leads Submitted:</span> {leads.length}
        </p>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : leads.length === 0 ? (
        <p className="text-gray-600">You haven't submitted any leads yet. <a href="/scout/submit" className="text-blue-500 hover:underline">Submit one now</a></p>
      ) : (
        <div className="grid gap-6">
          {leads.map((lead) => (
            <div key={lead.id} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-semibold mb-1">{lead.property_address}</h3>
                  <p className="text-gray-600">{lead.city}, {lead.state} {lead.zip_code}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(lead.status)}`}>
                  {lead.status.toUpperCase()}
                </span>
              </div>

              {lead.notes && (
                <div className="bg-gray-50 p-4 rounded mb-4">
                  <p className="text-sm text-gray-700"><span className="font-semibold">Notes:</span> {lead.notes}</p>
                </div>
              )}

              <p className="text-xs text-gray-500">
                Submitted: {new Date(lead.created_at).toLocaleDateString()} at {new Date(lead.created_at).toLocaleTimeString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
