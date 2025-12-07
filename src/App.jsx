import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';

// Auth Pages
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';

// Owner Pages
import OwnerDashboard from './pages/Owner/Dashboard';
import OwnerListings from './pages/Owner/Listings';
import OwnerLeads from './pages/Owner/Leads';
import OwnerSubscription from './pages/Owner/Subscription';
import OwnerSettings from './pages/Owner/Settings';

// Renter Pages
import RenterBrowse from './pages/Renter/Browse';
import RenterDetails from './pages/Renter/Details';

// Scout Pages
import ScoutSubmit from './pages/Scout/Submit';
import ScoutHistory from './pages/Scout/History';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminApprovals from './pages/Admin/Approvals';
import AdminLeads from './pages/Admin/Leads';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import PWAInstallBanner from './components/PWAInstallBanner';
import OfflineIndicator from './components/OfflineIndicator';

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchUserRole(session.user.id);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          fetchUserRole(session.user.id);
        } else {
          setUser(null);
          setUserRole(null);
        }
      }
    );

    return () => subscription?.unsubscribe();
  }, []);

  const fetchUserRole = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', userId)
        .single();

      if (data) {
        setUserRole(data.role);
      }
    } catch (err) {
      console.error('Error fetching user role:', err);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <OfflineIndicator />
      <PWAInstallBanner />
      {user && <Navbar user={user} role={userRole} />}
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Owner Routes */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute requiredRole="owner">
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/listings"
          element={
            <ProtectedRoute requiredRole="owner">
              <OwnerListings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/leads"
          element={
            <ProtectedRoute requiredRole="owner">
              <OwnerLeads />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/subscription"
          element={
            <ProtectedRoute requiredRole="owner">
              <OwnerSubscription />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/settings"
          element={
            <ProtectedRoute requiredRole="owner">
              <OwnerSettings />
            </ProtectedRoute>
          }
        />

        {/* Renter Routes */}
        <Route
          path="/renter/browse"
          element={
            <ProtectedRoute requiredRole="renter">
              <RenterBrowse />
            </ProtectedRoute>
          }
        />
        <Route
          path="/renter/property/:id"
          element={
            <ProtectedRoute requiredRole="renter">
              <RenterDetails />
            </ProtectedRoute>
          }
        />

        {/* Scout Routes */}
        <Route
          path="/scout/submit"
          element={
            <ProtectedRoute requiredRole="scout">
              <ScoutSubmit />
            </ProtectedRoute>
          }
        />
        <Route
          path="/scout/history"
          element={
            <ProtectedRoute requiredRole="scout">
              <ScoutHistory />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/approvals"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminApprovals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/leads"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLeads />
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;