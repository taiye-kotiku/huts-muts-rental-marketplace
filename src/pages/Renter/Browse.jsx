import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function RenterBrowse() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('status', 'active');

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Browse Properties</h1>

      {loading ? (
        <p>Loading properties...</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          {/* Map Placeholder */}
          <div className="md:col-span-2">
            <div className="bg-gray-200 h-96 rounded-lg flex items-center justify-center text-gray-600 mb-8">
              <p>Map integration with Mapbox goes here</p>
            </div>
          </div>

          {/* Properties List */}
          <div className="md:col-span-1">
            <div className="space-y-4 max-h-screen overflow-y-auto">
              {properties.length === 0 ? (
                <p>No properties available</p>
              ) : (
                properties.map((property) => (
                  <div
                    key={property.id}
                    onClick={() => setSelectedProperty(property)}
                    className={`p-4 rounded-lg cursor-pointer transition ${
                      selectedProperty?.id === property.id
                        ? 'bg-blue-100 border-2 border-blue-500'
                        : 'bg-white border border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <h3 className="font-semibold text-lg mb-1">{property.address}</h3>
                    <p className="text-gray-600 text-sm mb-2">{property.city}, {property.state}</p>
                    <div className="flex justify-between text-sm mb-2">
                      <span>{property.bedrooms} bed</span>
                      <span>{property.bathrooms} bath</span>
                      <span>${property.rent_price}/mo</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Property Details */}
      {selectedProperty && (
        <div className="mt-8 bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-3xl font-bold mb-4">{selectedProperty.address}</h2>
          <p className="text-gray-600 mb-4">{selectedProperty.city}, {selectedProperty.state} {selectedProperty.zip_code}</p>
          
          <div className="grid md:grid-cols-2 gap-8 mb-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">Property Details</h3>
              <div className="space-y-2 text-gray-700">
                <p><span className="font-semibold">Type:</span> {selectedProperty.property_type}</p>
                <p><span className="font-semibold">Bedrooms:</span> {selectedProperty.bedrooms}</p>
                <p><span className="font-semibold">Bathrooms:</span> {selectedProperty.bathrooms}</p>
                <p><span className="font-semibold">SQFT:</span> {selectedProperty.sqft}</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Rental Info</h3>
              <p className="text-3xl font-bold text-green-600 mb-4">${selectedProperty.rent_price}/month</p>
              <a
                href="https://www.turbotenant.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded font-semibold inline-block"
              >
                Apply Now
              </a>
            </div>
          </div>

          {selectedProperty.description && (
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Description</h3>
              <p className="text-gray-700">{selectedProperty.description}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
