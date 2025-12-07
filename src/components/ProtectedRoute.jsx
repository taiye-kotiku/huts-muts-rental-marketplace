import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function ProtectedRoute({ children, requiredRole }) {
  const [isAuthorized, setIsAuthorized] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthorization();
  }, []);

  const checkAuthorization = async () => {
    const session = await supabase.auth.getSession();
    
    if (!session.data.session) {
      setIsAuthorized(false);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.data.session.user.id)
      .single();

    if (data && data.role === requiredRole) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!isAuthorized) {
    return <Navigate to="/login" />;
  }

  return children;
}
