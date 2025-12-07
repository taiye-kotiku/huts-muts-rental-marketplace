import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function OwnerListings() {
  const [listings, setListings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    zip_code: '',
    property_type: 'apartment',
    bedrooms: 1,
    bathrooms: 1,
    sqft: 0,
    rent_price: 0,
    description: '',
  });

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('owner_id', userId);

      if (error) throw error;
      setListings(data || []);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;

      const { data, error } = await supabase
        .from('properties')
        .insert([
          {
            ...formData,
            owner_id: userId,
          },
        ])
        .select();

      if (error) throw error;

      setListings([...listings, data[0]]);
      setShowForm(false);
      setFormData({
        address: '',
        city: '',
        state: '',
        zip_code: '',
        property_type: 'apartment',
        bedrooms: 1,
        bathrooms: 1,
        sqft: 0,
        rent_price: 0,
        description: '',
      });
    } catch (error) {
      console.error('Error creating listing:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this listing?')) {
      try {
        const { error } = await supabase
          .from('properties')
          .delete()
          .eq('id', id);

        if (error) throw error;
        setListings(listings.filter(l => l.id !== id));
      } catch (error) {
        console.error('Error deleting listing:', error);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">My Listings</h1>

      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-8 bg-green-500 hover:bg-green-600 text-white py-2 px-6 rounded font-semibold"
      >
        {showForm ? 'Cancel' : 'Add New Listing'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md mb-8">
          <h2 className="text-2xl font-semibold mb-6">Create New Property Listing</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Address - Full Width */}
            <div className="col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">Street Address *</label>
              <input
                type="text"
                placeholder="e.g., 123 Main St"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">City *</label>
              <input
                type="text"
                placeholder="e.g., New York"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* State */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">State *</label>
              <input
                type="text"
                placeholder="e.g., NY"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* ZIP Code */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">ZIP Code *</label>
              <input
                type="text"
                placeholder="e.g., 10001"
                value={formData.zip_code}
                onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Property Type *</label>
              <select
                value={formData.property_type}
                onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="condo">Condo</option>
                <option value="townhouse">Townhouse</option>
              </select>
            </div>

            {/* Bedrooms */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Bedrooms *</label>
              <input
                type="number"
                min="1"
                value={formData.bedrooms}
                onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Bathrooms */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Bathrooms *</label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={formData.bathrooms}
                onChange={(e) => setFormData({ ...formData, bathrooms: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Square Footage */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Square Footage *</label>
              <input
                type="number"
                min="0"
                placeholder="e.g., 1500"
                value={formData.sqft}
                onChange={(e) => setFormData({ ...formData, sqft: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Monthly Rent */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Monthly Rent ($) *</label>
              <input
                type="number"
                min="0"
                step="100"
                placeholder="e.g., 2000"
                value={formData.rent_price}
                onChange={(e) => setFormData({ ...formData, rent_price: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Description - Full Width */}
            <div className="col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">Description</label>
              <textarea
                placeholder="e.g., Beautiful apartment with modern amenities, hardwood floors, etc."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="4"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded font-semibold disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Listing'}
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : listings.length === 0 ? (
        <div className="bg-gray-100 p-8 rounded-lg text-center">
          <p className="text-gray-600 text-lg">No listings yet. Create your first property listing!</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {listings.map((listing) => (
            <div key={listing.id} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-semibold mb-1">{listing.address}</h3>
                  <p className="text-gray-600">{listing.city}, {listing.state} {listing.zip_code}</p>
                </div>
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold capitalize">
                  {listing.property_type}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded">
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Bedrooms</p>
                  <p className="text-xl font-bold text-blue-600">{listing.bedrooms}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Bathrooms</p>
                  <p className="text-xl font-bold text-blue-600">{listing.bathrooms}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Square Feet</p>
                  <p className="text-xl font-bold text-blue-600">{listing.sqft.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Monthly Rent</p>
                  <p className="text-xl font-bold text-green-600">${listing.rent_price.toLocaleString()}</p>
                </div>
              </div>

              {listing.description && (
                <p className="text-gray-700 mb-4 p-4 bg-gray-50 rounded">{listing.description}</p>
              )}

              <button
                onClick={() => handleDelete(listing.id)}
                className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded font-semibold"
              >
                Delete Listing
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}