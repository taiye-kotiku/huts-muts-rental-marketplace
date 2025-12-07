import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function OwnerDashboard() {
  const [owner, setOwner] = useState(null);
  const [stats, setStats] = useState({ listings: 0, leads: 0, activeSubscription: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      // Fetch owner info
      const { data: ownerData } = await supabase
        .from('owners')
        .select('*')
        .eq('id', userId)
        .single();

      setOwner(ownerData);

      // Fetch property count
      const { count: listingCount } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('owner_id', userId);

      // Fetch lead count
      const { count: leadCount } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('scout_id', userId);

      setStats({
        listings: listingCount || 0,
        leads: leadCount || 0,
        activeSubscription: ownerData?.subscription_status === 'active'
      });
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Owner Dashboard</h1>

      {/* Verification Status */}
      <div className="mb-8 p-6 bg-blue-50 border-l-4 border-blue-500 rounded">
        <h2 className="text-xl font-semibold mb-2">Verification Status</h2>
        <p className="text-lg">
          Status: <span className={`font-bold ${owner?.verification_status === 'approved' ? 'text-green-600' : 'text-yellow-600'}`}>
            {owner?.verification_status?.toUpperCase()}
          </span>
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-500">
          <h3 className="text-gray-600 text-sm font-semibold mb-2">Active Listings</h3>
          <p className="text-4xl font-bold text-blue-600">{stats.listings}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-500">
          <h3 className="text-gray-600 text-sm font-semibold mb-2">Leads Received</h3>
          <p className="text-4xl font-bold text-green-600">{stats.leads}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-purple-500">
          <h3 className="text-gray-600 text-sm font-semibold mb-2">Subscription</h3>
          <p className={`text-2xl font-bold ${stats.activeSubscription ? 'text-green-600' : 'text-red-600'}`}>
            {stats.activeSubscription ? 'Active' : 'Inactive'}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/owner/listings" className="bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded text-center font-semibold">
            Manage Listings
          </a>
          <a href="/owner/leads" className="bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded text-center font-semibold">
            View Leads
          </a>
          <a href="/owner/subscription" className="bg-purple-500 hover:bg-purple-600 text-white py-3 px-4 rounded text-center font-semibold">
            Subscription
          </a>
          <a href="/owner/settings" className="bg-gray-500 hover:bg-gray-600 text-white py-3 px-4 rounded text-center font-semibold">
            Settings
          </a>
        </div>
      </div>
    </div>
  );
}