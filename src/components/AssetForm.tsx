import React, { useEffect, useState } from 'react';
import {
  Crosshair,
  LocateFixed,
  Loader2,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  AssetCategory,
  CATEGORY_CONFIG,
  CONDITION_OPTIONS,
  DISTRICT_OPTIONS,
  DistrictName,
  DlhkAsset,
  FacilityCondition,
} from '../types/asset';

interface AssetFormProps {
  editingAsset: DlhkAsset | null;
  pickedCoordinates: { lat: number; lng: number } | null;
  isPickMode: boolean;
  onTogglePickMode: () => void;
  onSave: (
    data: Omit<DlhkAsset, 'id' | 'updatedAt'>,
    editingId?: string
  ) => void;
  onCancelEdit: () => void;
  onCenterMap: (lat: number, lng: number, zoom?: number) => void;
}

export default function AssetForm({
  editingAsset,
  pickedCoordinates,
  isPickMode,
  onTogglePickMode,
  onSave,
  onCancelEdit,
  onCenterMap,
}: AssetFormProps) {
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState<AssetCategory>('taman_kota');
  const [kecamatan, setKecamatan] = useState<DistrictName>(
    'Kec. Tanjungpinang Barat'
  );
  const [alamat, setAlamat] = useState('');
  const [latStr, setLatStr] = useState('0.918600');
  const [lngStr, setLngStr] = useState('104.466500');
  const [luasStr, setLuasStr] = useState('');
  const [kondisi, setKondisi] = useState<FacilityCondition>('Baik');
  const [catatan, setCatatan] = useState('');

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (editingAsset) {
      setNama(editingAsset.nama);
      setKategori(editingAsset.kategori);
      setKecamatan(editingAsset.kecamatan);
      setAlamat(editingAsset.alamat);
      setLatStr(editingAsset.lat.toFixed(6));
      setLngStr(editingAsset.lng.toFixed(6));
      setLuasStr(String(editingAsset.luasArea));
      setKondisi(editingAsset.kondisi);
      setCatatan(editingAsset.catatan);
      setFormError(null);
      setGpsMessage(null);
    } else {
      setNama('');
      setKategori('taman_kota');
      setKecamatan('Kec. Tanjungpinang Barat');
      setAlamat('');
      setLatStr('0.918600');
      setLngStr('104.466500');
      setLuasStr('');
      setKondisi('Baik');
      setCatatan('');
      setFormError(null);
    }
  }, [editingAsset]);

  useEffect(() => {
    if (pickedCoordinates) {
      setLatStr(pickedCoordinates.lat.toFixed(6));
      setLngStr(pickedCoordinates.lng.toFixed(6));
      setGpsMessage({
        type: 'success',
        text: `Koordinat diperbarui dari titik peta: ${pickedCoordinates.lat.toFixed(6)}, ${pickedCoordinates.lng.toFixed(6)}`,
      });
      setFormError(null);
    }
  }, [pickedCoordinates]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsMessage({
        type: 'error',
        text: 'Peramban tidak mendukung fitur GPS Geolocation.',
      });
      return;
    }

    setGpsLoading(true);
    setGpsMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        setLatStr(lat.toFixed(6));
        setLngStr(lng.toFixed(6));
        setGpsLoading(false);
        setGpsMessage({
          type: 'success',
          text: `Lokasi GPS aktif berhasil diambil (akurasi ±${Math.round(position.coords.accuracy)} m).`,
        });
        onCenterMap(lat, lng, 16);
      },
      (err) => {
        setGpsLoading(false);
        let msg = 'Gagal membaca lokasi GPS perangkat.';
        if (err.code === err.PERMISSION_DENIED) {
          msg =
            'Izin lokasi GPS ditolak. Aktifkan izin lokasi di browser atau klik titik langsung di peta.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = 'Sinyal lokasi GPS tidak tersedia saat ini.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'Waktu tunggu pembacaan lokasi GPS habis.';
        }
        setGpsMessage({ type: 'error', text: msg });
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedNama = nama.trim();
    const trimmedAlamat = alamat.trim();
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    const luasArea = parseFloat(luasStr || '0');

    if (!trimmedNama) {
      setFormError('Nama Taman / TPU wajib diisi.');
      return;
    }
    if (!trimmedAlamat) {
      setFormError('Alamat / Kelurahan wajib diisi.');
      return;
    }
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      setFormError('Nilai Latitude tidak valid.');
      return;
    }
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      setFormError('Nilai Longitude tidak valid.');
      return;
    }
    if (Number.isNaN(luasArea) || luasArea < 0) {
      setFormError('Luas area (m²) harus berupa angka positif.');
      return;
    }

    onSave(
      {
        nama: trimmedNama,
        kategori,
        kecamatan,
        alamat: trimmedAlamat,
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
        luasArea: Math.round(luasArea),
        kondisi,
        catatan: catatan.trim(),
      },
      editingAsset?.id
    );

    if (!editingAsset) {
      setNama('');
      setAlamat('');
      setLuasStr('');
      setCatatan('');
      setGpsMessage(null);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {editingAsset ? 'Edit Data Aset DLHK' : 'Tambah / Input Data Aset DLHK'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Klik titik di peta satelit atau gunakan GPS untuk koordinat.
          </p>
        </div>
        {editingAsset && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            Batal
          </button>
        )}
      </div>

      {/* Coordinate capture controls */}
      <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2.5">
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={onTogglePickMode}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              isPickMode
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            {isPickMode
              ? 'Mode Klik Peta Aktif (Klik Citra Satelit)'
              : 'Klik Peta untuk Ambil Koordinat'}
          </button>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsLoading}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            {gpsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            )}
            Gunakan Lokasi GPS Saya Saat Ini
          </button>
        </div>

        {gpsMessage && (
          <div
            className={`flex items-start gap-2 text-[11px] leading-snug pt-1 ${
              gpsMessage.type === 'success'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {gpsMessage.type === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            )}
            <span>{gpsMessage.text}</span>
          </div>
        )}
      </div>

      {formError && (
        <div className="flex items-start gap-2 p-2.5 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Nama Taman / TPU *
          </label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Taman Median Jl. Basuki Rahmat"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Kategori Aset DLHK *
          </label>
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value as AssetCategory)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {(Object.keys(CATEGORY_CONFIG) as AssetCategory[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_CONFIG[key].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Kecamatan *
          </label>
          <select
            value={kecamatan}
            onChange={(e) => setKecamatan(e.target.value as DistrictName)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {DISTRICT_OPTIONS.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Alamat / Kelurahan *
          </label>
          <input
            type="text"
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            placeholder="Contoh: Jl. Ahmad Yani, Kel. Sei Jang"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Latitude *
            </label>
            <input
              type="number"
              step="0.000001"
              value={latStr}
              onChange={(e) => setLatStr(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Longitude *
            </label>
            <input
              type="number"
              step="0.000001"
              value={lngStr}
              onChange={(e) => setLngStr(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Luas Area (m²) *
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={luasStr}
              onChange={(e) => setLuasStr(e.target.value)}
              placeholder="Contoh: 2500"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Kondisi Fasilitas *
            </label>
            <select
              value={kondisi}
              onChange={(e) => setKondisi(e.target.value as FacilityCondition)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {CONDITION_OPTIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Catatan Lapangan
          </label>
          <textarea
            rows={3}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Misal: jumlah pohon peneduh, ketersediaan petak makam, kondisi lampu taman & drainase..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-none"
          />
        </div>
      </div>

      <div className="pt-2 flex items-center gap-2">
        <button
          type="submit"
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Save className="w-4 h-4 shrink-0" />
          {editingAsset ? 'Simpan Perubahan' : 'Simpan Data Aset'}
        </button>
      </div>
    </form>
  );
}
