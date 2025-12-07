import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export default function RenterDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setProperty(data);
    } catch (error) {
      console.error('Error fetching property:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!property) return <div className="p-8 text-center">Property not found</div>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-4">{property.address}</h1>
      <p className="text-gray-600 mb-8">{property.city}, {property.state} {property.zip_code}</p>

      <div className="bg-white p-8 rounded-lg shadow-md mb-8">
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Property Information</h2>
            <div className="space-y-3 text-gray-700">
              <p><span className="font-semibold">Type:</span> {property.property_type}</p>
              <p><span className="font-semibold">Bedrooms:</span> {property.bedrooms}</p>
              <p><span className="font-semibold">Bathrooms:</span> {property.bathrooms}</p>
              <p><span className="font-semibold">SQFT:</span> {property.sqft}</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-4">Rental Information</h2>
            <p className="text-5xl font-bold text-green-600 mb-6">${property.rent_price}</p>
            <p className="text-gray-600 mb-6">per month</p>
            <a
              href="https://www.turbotenant.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 hover:bg-green-600 text-white py-3 px-8 rounded-lg font-semibold inline-block"
            >
              Apply Now on TurboTenant
            </a>
          </div>
        </div>

        {property.description && (
          <div className="border-t pt-8">
            <h2 className="text-2xl font-semibold mb-4">Description</h2>
            <p className="text-gray-700 leading-relaxed">{property.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
