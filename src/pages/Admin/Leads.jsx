import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLeads();
  }, [filter]);

  const fetchLeads = async () => {
    try {
      let query = supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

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
      <h1 className="text-4xl font-bold mb-8">All Leads</h1>

      {/* Filter Tabs */}
      <div className="flex gap-4 mb-8 border-b">
        {['all', 'pending', 'matched', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 font-semibold ${
              filter === tab
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : leads.length === 0 ? (
        <p className="text-gray-600">No leads found.</p>
      ) : (
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <p className="font-semibold">Total Leads: {leads.length}</p>
          </div>

          {leads.map((lead) => (
            <div key={lead.id} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold mb-1">{lead.property_address}</h3>
                  <p className="text-gray-600">{lead.city}, {lead.state} {lead.zip_code}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(lead.status)}`}>
                  {lead.status.toUpperCase()}
                </span>
              </div>

              {lead.notes && (
                <div className="bg-gray-50 p-3 rounded mb-4 text-sm text-gray-700">
                  <span className="font-semibold">Notes:</span> {lead.notes}
                </div>
              )}

              <div className="text-xs text-gray-500">
                <p>Submitted: {new Date(lead.created_at).toLocaleDateString()} at {new Date(lead.created_at).toLocaleTimeString()}</p>
                <p>Lead ID: {lead.id}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
