import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trees, X, Crosshair, Download, Layers, MapPin } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutModal({ isOpen, onClose }: AboutModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 relative z-10 custom-scrollbar"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup informasi sistem"
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex items-start gap-4 pr-8">
                <div className="w-12 h-12 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <Trees className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Pemerintah Kota Tanjungpinang · Provinsi Kepulauan Riau
                  </p>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                    Sistem Informasi Pendataan Pertamanan &amp; Pemakaman
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Dinas Lingkungan Hidup dan Kehutanan (DLHK) Kota Tanjungpinang
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-800 pt-4">
                <p>
                  Aplikasi WebGIS ini digunakan untuk memetakan, mendata, dan memantau kondisi aset Ruang Terbuka Hijau (RTH), jalur hijau jalan, serta Tempat Pemakaman Umum (TPU) di empat kecamatan Kota Tanjungpinang di atas citra satelit beresolusi tinggi.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      <Layers className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      Citra Satelit Bersih
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Bebas ikon komersial dengan pilihan tampilan Satelit Bersih dan Satelit + Label.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      <Crosshair className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      Input Titik Lapangan
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Klik langsung di peta satelit atau ambil posisi GPS perangkat dengan presisi 6 desimal.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      Filter 4 Kecamatan
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tanjungpinang Barat, Tanjungpinang Kota, Tanjungpinang Timur, dan Bukit Bestari.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      <Download className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      Ekspor Laporan Dinas
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Penyimpanan otomatis di browser dan ekspor data ke format Excel (CSV) serta JSON.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Didukung oleh Google Maps JavaScript API
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Tutup &amp; Lanjutkan
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
