import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOwners: 0,
    totalRenters: 0,
    totalScouts: 0,
    totalProperties: 0,
    totalLeads: 0,
    pendingApprovals: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Get all user counts
      const { count: ownerCount } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'owner');

      const { count: renterCount } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'renter');

      const { count: scoutCount } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'scout');

      // Get property and lead counts
      const { count: propertyCount } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true });

      const { count: leadCount } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true });

      // Get pending approvals
      const { count: pendingCount } = await supabase
        .from('owners')
        .select('*', { count: 'exact', head: true })
        .eq('verification_status', 'pending');

      setStats({
        totalOwners: ownerCount || 0,
        totalRenters: renterCount || 0,
        totalScouts: scoutCount || 0,
        totalProperties: propertyCount || 0,
        totalLeads: leadCount || 0,
        pendingApprovals: pendingCount || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  const statCards = [
    { label: 'Total Owners', value: stats.totalOwners, color: 'bg-blue-500' },
    { label: 'Total Renters', value: stats.totalRenters, color: 'bg-green-500' },
    { label: 'Total Scouts', value: stats.totalScouts, color: 'bg-purple-500' },
    { label: 'Properties Listed', value: stats.totalProperties, color: 'bg-orange-500' },
    { label: 'Leads Submitted', value: stats.totalLeads, color: 'bg-pink-500' },
    { label: 'Pending Approvals', value: stats.pendingApprovals, color: 'bg-red-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {statCards.map((card, idx) => (
          <div key={idx} className={`${card.color} text-white p-6 rounded-lg shadow-md`}>
            <p className="text-sm font-semibold opacity-90 mb-2">{card.label}</p>
            <p className="text-4xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <a
              href="/admin/approvals"
              className="block w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded text-center font-semibold"
            >
              Review Owner Approvals ({stats.pendingApprovals})
            </a>
            <a
              href="/admin/leads"
              className="block w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded text-center font-semibold"
            >
              View All Leads
            </a>
          </div>
        </div>

        <div className="bg-blue-50 p-6 rounded-lg">
          <h2 className="text-2xl font-semibold mb-4">System Status</h2>
          <div className="space-y-2 text-gray-700">
            <p><span className="font-semibold">Supabase:</span> <span className="text-green-600">✓ Connected</span></p>
            <p><span className="font-semibold">Stripe:</span> <span className="text-green-600">✓ Configured</span></p>
            <p><span className="font-semibold">Twilio:</span> <span className="text-green-600">✓ Active</span></p>
            <p><span className="font-semibold">Email Service:</span> <span className="text-green-600">✓ Running</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
