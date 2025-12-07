import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Navbar({ user, role }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getNavLinks = () => {
    const baseLinks = [
      { label: 'Logout', onClick: handleLogout, className: 'bg-red-500 hover:bg-red-600' }
    ];

    switch (role) {
      case 'owner':
        return [
          { label: 'Dashboard', href: '/owner/dashboard' },
          { label: 'Listings', href: '/owner/listings' },
          { label: 'Leads', href: '/owner/leads' },
          { label: 'Subscription', href: '/owner/subscription' },
          ...baseLinks
        ];
      case 'renter':
        return [
          { label: 'Browse Properties', href: '/renter/browse' },
          ...baseLinks
        ];
      case 'scout':
        return [
          { label: 'Submit Lead', href: '/scout/submit' },
          { label: 'My Leads', href: '/scout/history' },
          ...baseLinks
        ];
      case 'admin':
        return [
          { label: 'Dashboard', href: '/admin/dashboard' },
          { label: 'Approvals', href: '/admin/approvals' },
          { label: 'Leads', href: '/admin/leads' },
          ...baseLinks
        ];
      default:
        return baseLinks;
    }
  };

  return (
    <nav className="bg-gray-800 text-white px-6 py-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">Rental Marketplace</h1>
        <div className="flex gap-4 items-center">
          {getNavLinks().map((link, idx) => (
            link.href ? (
              <Link key={idx} to={link.href} className="hover:text-gray-300">
                {link.label}
              </Link>
            ) : (
              <button
                key={idx}
                onClick={link.onClick}
                className={`px-3 py-1 rounded text-white ${link.className}`}
              >
                {link.label}
              </button>
            )
          ))}
          <span className="text-sm text-gray-400">({role})</span>
        </div>
      </div>
    </nav>
  );
}
