/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import AboutModal from './components/AboutModal';
import MapComponent from './components/MapComponent';
import { Loader2, Info, Trees } from 'lucide-react';

export default function App() {
  const [apiKey, setApiKey] = useState<string | null>(() => {
    const viteKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    return typeof viteKey === 'string' && viteKey.trim() ? viteKey.trim() : null;
  });
  const [checking, setChecking] = useState<boolean>(() => {
    const viteKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    return !(typeof viteKey === 'string' && viteKey.trim());
  });
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    if (!apiKey) {
      checkApiKey();
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setIsDarkMode(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const checkApiKey = async () => {
    try {
      const viteKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      if (typeof viteKey === 'string' && viteKey.trim()) {
        setApiKey(viteKey.trim());
        return true;
      }
      const res = await fetch('/api/config');
      const data = await res.json();
      if (data.apiKey) {
        setApiKey(data.apiKey);
        return true;
      }
    } catch (err) {
      console.error('Gagal memeriksa konfigurasi peta:', err);
    } finally {
      setChecking(false);
    }
    return false;
  };

  // Bounded polling check when API key is not yet configured
  useEffect(() => {
    if (apiKey || checking) return;

    const MAX_POLL_ATTEMPTS = 60;
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts += 1;
      const found = await checkApiKey();
      if (found || attempts >= MAX_POLL_ATTEMPTS) {
        clearInterval(interval);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [apiKey, checking]);

  if (checking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950 transition-colors">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-700 dark:text-emerald-400" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Memuat Sistem Informasi Geografis DLHK Kota Tanjungpinang...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <AboutModal
        isOpen={showAboutModal}
        onClose={() => setShowAboutModal(false)}
      />

      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Official Government Header */}
      <header className="bg-slate-900 dark:bg-slate-950 text-white px-4 sm:px-6 py-3 flex items-center justify-between gap-4 z-40 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-emerald-700 flex items-center justify-center shrink-0">
            <Trees className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-white truncate">
            Peta Pendataan Pertamanan &amp; Pemakaman - DLHK Kota Tanjungpinang
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAboutModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Info className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Informasi Sistem</span>
          <span className="sm:hidden">Info</span>
        </button>
      </header>

      <main className="flex-1 relative min-h-0">
        {apiKey ? (
          <MapComponent
            apiKey={apiKey}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-50 dark:bg-slate-950">
            <div className="max-w-md space-y-5 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center mx-auto">
                <Info className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Konfigurasi Kunci API Peta Diperlukan
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Untuk menampilkan citra satelit Kota Tanjungpinang, silakan tambahkan{' '}
                <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-xs">
                  GOOGLE_MAPS_API_KEY
                </code>{' '}
                atau{' '}
                <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-xs">
                  VITE_GOOGLE_MAPS_API_KEY
                </code>{' '}
                pada pengaturan Secrets.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
