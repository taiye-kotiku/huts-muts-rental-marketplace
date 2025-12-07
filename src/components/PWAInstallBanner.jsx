import React, { useState, useEffect } from 'react';
import { usePWA } from '../hooks/usePWA';

export default function PWAInstallBanner() {
  const { isInstallable, isOffline, installApp } = usePWA();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (isInstallable) {
      // Delay showing banner to avoid interrupting user
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isInstallable]);

  if (!showBanner || !isInstallable) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 shadow-lg z-50 safe-area-inset-bottom">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-bold mb-1">Install App</h3>
          <p className="text-sm opacity-90">
            Add Rental Marketplace to your home screen for quick access
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowBanner(false)}
            className="px-4 py-2 rounded bg-blue-400 hover:bg-blue-300 text-white font-semibold"
          >
            Not Now
          </button>
          <button
            onClick={async () => {
              const installed = await installApp();
              if (installed) {
                setShowBanner(false);
              }
            }}
            className="px-4 py-2 rounded bg-white text-blue-600 hover:bg-gray-100 font-semibold"
          >
            Install
          </button>
        </div>
      </div>
    </div>
  );
}
