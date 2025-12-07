import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export default function OwnerSettings() {
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone_number: '',
    company_name: '',
  });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchOwnerData();
  }, []);

  const fetchOwnerData = async () => {
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      const { data, error } = await supabase
        .from('owners')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setOwner(data);
      setFormData({
        phone_number: data?.phone_number || '',
        company_name: data?.company_name || '',
      });
    } catch (error) {
      console.error('Error fetching owner data:', error);
      setMessage('Error loading settings');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      const { error } = await supabase
        .from('owners')
        .update(formData)
        .eq('id', userId);

      if (error) throw error;
      setMessage('Settings updated successfully!');
      setEditing(false);
      fetchOwnerData();
    } catch (error) {
      console.error('Error updating settings:', error);
      setMessage('Error updating settings');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Settings</h1>

      {message && (
        <div className={`mb-6 p-4 rounded ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {/* Account Information */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-semibold mb-4">Account Information</h2>
        <div className="mb-4">
          <label className="block text-gray-700 font-semibold mb-2">Email</label>
          <p className="text-gray-600">{owner?.email || 'N/A'}</p>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 font-semibold mb-2">Verification Status</label>
          <p className={`font-semibold ${owner?.verification_status === 'approved' ? 'text-green-600' : 'text-yellow-600'}`}>
            {owner?.verification_status?.toUpperCase() || 'PENDING'}
          </p>
        </div>
      </div>

      {/* Business Information */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Business Information</h2>
          <button
            onClick={() => setEditing(!editing)}
            className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded font-semibold"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Company Name</label>
              <input
                type="text"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Your Company Name"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Phone Number</label>
              <input
                type="tel"
                value={formData.phone_number}
                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Your Phone Number"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded font-semibold disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Company Name</label>
              <p className="text-gray-600">{formData.company_name || 'Not set'}</p>
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Phone Number</label>
              <p className="text-gray-600">{formData.phone_number || 'Not set'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Subscription Information */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-semibold mb-4">Subscription</h2>
        <div className="mb-4">
          <label className="block text-gray-700 font-semibold mb-2">Status</label>
          <p className={`text-lg font-semibold ${owner?.subscription_status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
            {owner?.subscription_status === 'active' ? 'Active' : 'Inactive'}
          </p>
        </div>
        <a
          href="/owner/subscription"
          className="bg-purple-500 hover:bg-purple-600 text-white py-2 px-4 rounded font-semibold inline-block"
        >
          Manage Subscription
        </a>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 p-6 rounded-lg border-2 border-red-200">
        <h2 className="text-2xl font-semibold mb-4 text-red-600">Danger Zone</h2>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded font-semibold"
        >
          Logout
        </button>
      </div>
    </div>
  );
}