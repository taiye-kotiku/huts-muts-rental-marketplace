import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function OwnerLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      // Get leads for properties owned by this user
      const { data: properties } = await supabase
        .from('properties')
        .select('id')
        .eq('owner_id', userId);

      const propertyAddresses = properties?.map(p => p.address) || [];

      if (propertyAddresses.length === 0) {
        setLeads([]);
        setLoading(false);
        return;
      }

      // Get matching leads
      const { data: leadsData, error } = await supabase
        .from('leads')
        .select('*')
        .in('property_address', propertyAddresses);

      if (error) throw error;
      setLeads(leadsData || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Property Leads</h1>

      {loading ? (
        <p>Loading...</p>
      ) : leads.length === 0 ? (
        <p className="text-gray-600">No leads received yet.</p>
      ) : (
        <div className="grid gap-6">
          {leads.map((lead) => (
            <div key={lead.id} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
              <h3 className="text-2xl font-semibold mb-2">{lead.property_address}</h3>
              <p className="text-gray-600 mb-4">{lead.city}, {lead.state} {lead.zip_code}</p>
              <div className="mb-4">
                <p className="text-sm text-gray-600"><span className="font-semibold">Status:</span> {lead.status}</p>
                <p className="text-sm text-gray-600"><span className="font-semibold">Submitted:</span> {new Date(lead.created_at).toLocaleDateString()}</p>
              </div>
              {lead.notes && (
                <div className="bg-gray-50 p-4 rounded mb-4">
                  <p className="text-sm text-gray-700"><span className="font-semibold">Notes:</span> {lead.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
