import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function ScoutSubmit() {
  const [formData, setFormData] = useState({
    property_address: '',
    city: '',
    state: '',
    zip_code: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setSuccess(false);

    try {
      // Check for duplicates
      const { data: duplicates, error: checkError } = await supabase
        .from('leads')
        .select('id')
        .eq('property_address', formData.property_address)
        .eq('city', formData.city)
        .eq('state', formData.state)
        .eq('zip_code', formData.zip_code);

      if (checkError) throw checkError;

      if (duplicates && duplicates.length > 0) {
        setMessage('A lead has already been submitted for this address.');
        setLoading(false);
        return;
      }

      // Submit lead
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      const { error: insertError } = await supabase
        .from('leads')
        .insert([
          {
            ...formData,
            scout_id: userId,
          },
        ]);

      if (insertError) throw insertError;

      setMessage('Lead submitted successfully!');
      setSuccess(true);
      setFormData({
        property_address: '',
        city: '',
        state: '',
        zip_code: '',
        notes: '',
      });

      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error submitting lead:', error);
      setMessage(error.message || 'Error submitting lead');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Submit Property Lead</h1>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md">
        <div className="space-y-6">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Property Address *</label>
            <input
              type="text"
              placeholder="e.g., 123 Main St"
              value={formData.property_address}
              onChange={(e) => setFormData({ ...formData, property_address: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">City *</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">State *</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">ZIP Code *</label>
            <input
              type="text"
              value={formData.zip_code}
              onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Notes (Optional)</label>
            <textarea
              placeholder="Any additional information about the property"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="5"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Submit Lead'}
          </button>
        </div>
      </form>

      <div className="mt-8 bg-blue-50 p-6 rounded-lg">
        <h3 className="font-semibold text-lg mb-2">Instructions</h3>
        <ul className="space-y-2 text-gray-700">
          <li>• Fill out the property details accurately</li>
          <li>• Duplicate addresses will be automatically rejected</li>
          <li>• The property owner will be notified automatically</li>
          <li>• You'll receive confirmation when your lead is submitted</li>
        </ul>
      </div>
    </div>
  );
}
