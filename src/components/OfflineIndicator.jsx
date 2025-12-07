import React from 'react';
import { usePWA } from '../hooks/usePWA';

export default function OfflineIndicator() {
  const { isOffline } = usePWA();

  if (!isOffline) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 bg-red-500 text-white px-4 py-2 z-40 safe-area-inset-top">
      <div className="max-w-6xl mx-auto flex items-center gap-2">
        <span className="inline-block w-2 h-2 bg-white rounded-full animate-pulse"></span>
        <p className="text-sm font-semibold">
          You are offline. Some features may be limited.
        </p>
      </div>
    </div>
  );
}
