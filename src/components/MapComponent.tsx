import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Trees,
  Sprout,
  Landmark,
  Shield,
  Search,
  Plus,
  ListFilter,
  Download,
  FileJson,
  Edit3,
  Trash2,
  MapPin,
  Crosshair,
  Layers,
  Compass,
  Sun,
  Moon,
  Menu,
  X,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import {
  AssetCategory,
  CATEGORY_CONFIG,
  DISTRICT_PRESETS,
  DistrictFilter,
  DlhkAsset,
} from '../types/asset';
import {
  exportAssetsToCsv,
  exportAssetsToJson,
  INITIAL_TANJUNGPINANG_ASSETS,
  loadStoredAssets,
  saveStoredAssets,
} from '../data/initialAssets';
import AssetForm from './AssetForm';

interface MapComponentProps {
  apiKey: string;
  isDarkMode: boolean;
  setIsDarkMode: (isDark: boolean) => void;
}

const TANJUNGPINANG_DEFAULT_CENTER = { lat: 0.9186, lng: 104.4665 };
const TANJUNGPINANG_DEFAULT_ZOOM = 13;

// Hilangkan poin-poin komersial (toko, restoran, hotel, dll.) agar citra satelit bersih
const CLEAN_MAP_STYLES: google.maps.MapTypeStyle[] = [
  {
    featureType: 'poi',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.business',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.attraction',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.medical',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.school',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.sports_complex',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'transit',
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
];

function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: AssetCategory;
  className?: string;
}) {
  switch (category) {
    case 'taman_kota':
      return <Trees className={className} />;
    case 'jalur_hijau':
      return <Sprout className={className} />;
    case 'tpu':
      return <Landmark className={className} />;
    case 'pemakaman_khusus':
      return <Shield className={className} />;
  }
}

function getConditionTextClass(kondisi: DlhkAsset['kondisi']): string {
  if (kondisi === 'Baik') return 'text-emerald-700 dark:text-emerald-400';
  if (kondisi === 'Perlu Perawatan') return 'text-amber-700 dark:text-amber-400';
  return 'text-rose-700 dark:text-rose-400';
}

// Helper component inside <GoogleMap> to expose imperative pan/zoom via useMap()
function MapController({
  onMapReady,
  isPickMode,
}: {
  onMapReady: (panFn: (lat: number, lng: number, zoom?: number) => void) => void;
  isPickMode: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    onMapReady((lat: number, lng: number, zoom?: number) => {
      map.panTo({ lat, lng });
      if (typeof zoom === 'number') {
        map.setZoom(zoom);
      }
    });
  }, [map, onMapReady]);

  useEffect(() => {
    if (!map) return;
    map.setOptions({
      draggableCursor: isPickMode ? 'crosshair' : undefined,
    });
  }, [map, isPickMode]);

  return null;
}

export default function MapComponent({
  apiKey,
  isDarkMode,
  setIsDarkMode,
}: MapComponentProps) {
  const [assets, setAssets] = useState<DlhkAsset[]>(() => loadStoredAssets());
  const [activeTab, setActiveTab] = useState<'list' | 'input'>('list');
  const [selectedDistrict, setSelectedDistrict] =
    useState<DistrictFilter>('Semua Wilayah');
  const [selectedCategory, setSelectedCategory] = useState<
    AssetCategory | 'all'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedAsset, setSelectedAsset] = useState<DlhkAsset | null>(null);
  const [editingAsset, setEditingAsset] = useState<DlhkAsset | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // 'satellite' = Satelit Bersih (Tanpa Label Jalan), 'hybrid' = Satelit + Label
  const [mapTypeId, setMapTypeId] = useState<'satellite' | 'hybrid'>('satellite');
  const [isPickMode, setIsPickMode] = useState(false);
  const [pickedCoordinates, setPickedCoordinates] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const panToFnRef = useRef<
    ((lat: number, lng: number, zoom?: number) => void) | null
  >(null);

  const handleMapReady = useCallback(
    (fn: (lat: number, lng: number, zoom?: number) => void) => {
      panToFnRef.current = fn;
    },
    []
  );

  const centerMap = useCallback((lat: number, lng: number, zoom?: number) => {
    if (panToFnRef.current) {
      panToFnRef.current(lat, lng, zoom);
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    saveStoredAssets(assets);
  }, [assets]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((item) => {
      if (
        selectedDistrict !== 'Semua Wilayah' &&
        item.kecamatan !== selectedDistrict
      ) {
        return false;
      }
      if (selectedCategory !== 'all' && item.kategori !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay =
          `${item.nama} ${item.alamat} ${item.kecamatan} ${item.catatan}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, selectedDistrict, selectedCategory, searchQuery]);

  const totalAreaFiltered = useMemo(
    () => filteredAssets.reduce((sum, item) => sum + (item.luasArea || 0), 0),
    [filteredAssets]
  );

  const handleDistrictChange = (district: DistrictFilter) => {
    setSelectedDistrict(district);
    setSelectedAsset(null);
    const preset = DISTRICT_PRESETS.find((d) => d.id === district);
    if (preset) {
      centerMap(preset.center.lat, preset.center.lng, preset.zoom);
    }
  };

  const handleMapClick = (ev: { detail: { latLng: { lat: number; lng: number } | null } }) => {
    const latLng = ev.detail.latLng;
    if (!latLng) return;

    if (activeTab === 'input' || isPickMode) {
      const picked = {
        lat: Number(latLng.lat.toFixed(6)),
        lng: Number(latLng.lng.toFixed(6)),
      };
      setPickedCoordinates(picked);
      setActiveTab('input');
      if (!isPickMode) {
        setIsPickMode(true);
      }
      if (!isSidebarOpen) {
        setIsSidebarOpen(true);
      }
    } else {
      setSelectedAsset(null);
      setConfirmDeleteId(null);
    }
  };

  const handleSaveAsset = (
    data: Omit<DlhkAsset, 'id' | 'updatedAt'>,
    editingId?: string
  ) => {
    const now = new Date().toISOString();
    if (editingId) {
      const updatedList = assets.map((item) =>
        item.id === editingId ? { ...item, ...data, updatedAt: now } : item
      );
      setAssets(updatedList);
      const updatedItem = updatedList.find((item) => item.id === editingId) || null;
      setSelectedAsset(updatedItem);
      setEditingAsset(null);
      setIsPickMode(false);
      setPickedCoordinates(null);
      setActiveTab('list');
      centerMap(data.lat, data.lng, 16);
      showToast(`Data "${data.nama}" berhasil diperbarui.`);
    } else {
      const newAsset: DlhkAsset = {
        ...data,
        id: `dlhk-tpi-${Date.now()}`,
        updatedAt: now,
      };
      setAssets((prev) => [newAsset, ...prev]);
      setSelectedAsset(newAsset);
      setIsPickMode(false);
      setPickedCoordinates(null);
      setActiveTab('list');
      centerMap(newAsset.lat, newAsset.lng, 16);
      showToast(`Data aset baru "${newAsset.nama}" berhasil disimpan.`);
    }
  };

  const handleStartEdit = (asset: DlhkAsset) => {
    setEditingAsset(asset);
    setPickedCoordinates({ lat: asset.lat, lng: asset.lng });
    setActiveTab('input');
    setIsPickMode(true);
    setConfirmDeleteId(null);
    centerMap(asset.lat, asset.lng, 16);
    if (!isSidebarOpen) setIsSidebarOpen(true);
  };

  const handleDeleteAsset = (id: string) => {
    const target = assets.find((a) => a.id === id);
    setAssets((prev) => prev.filter((item) => item.id !== id));
    if (selectedAsset?.id === id) setSelectedAsset(null);
    if (editingAsset?.id === id) setEditingAsset(null);
    setConfirmDeleteId(null);
    if (target) {
      showToast(`Data "${target.nama}" telah dihapus.`);
    }
  };

  const handleResetDemoData = () => {
    setAssets(INITIAL_TANJUNGPINANG_ASSETS);
    setSelectedDistrict('Semua Wilayah');
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedAsset(null);
    setEditingAsset(null);
    centerMap(
      TANJUNGPINANG_DEFAULT_CENTER.lat,
      TANJUNGPINANG_DEFAULT_CENTER.lng,
      TANJUNGPINANG_DEFAULT_ZOOM
    );
    showToast('Database dipulihkan ke 6 titik data awal Kota Tanjungpinang.');
  };

  return (
    <div className="w-full h-full relative overflow-hidden font-sans bg-slate-100 dark:bg-slate-950">
      <APIProvider
        apiKey={apiKey}
        libraries={['marker', 'core']}
        language="id"
        region="ID"
        version="weekly"
      >
        <GoogleMap
          defaultCenter={TANJUNGPINANG_DEFAULT_CENTER}
          defaultZoom={TANJUNGPINANG_DEFAULT_ZOOM}
          mapId="DEMO_MAP_ID"
          mapTypeId={mapTypeId}
          styles={CLEAN_MAP_STYLES}
          clickableIcons={false}
          disableDefaultUI={false}
          mapTypeControl={false}
          fullscreenControl={false}
          streetViewControl={true}
          gestureHandling="greedy"
          onClick={handleMapClick}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="w-full h-full"
        >
          <MapController onMapReady={handleMapReady} isPickMode={isPickMode || activeTab === 'input'} />

          {/* Markers for filtered DLHK assets */}
          {filteredAssets.map((asset) => {
            const cfg = CATEGORY_CONFIG[asset.kategori];
            const isSelected = selectedAsset?.id === asset.id;

            return (
              <AdvancedMarker
                key={asset.id}
                position={{ lat: asset.lat, lng: asset.lng }}
                title={`${asset.nama} (${cfg.shortLabel})`}
                onClick={() => {
                  setSelectedAsset(asset);
                  setConfirmDeleteId(null);
                  centerMap(asset.lat, asset.lng);
                }}
              >
                <div
                  className={`flex items-center justify-center rounded-full border-2 shadow-lg transition-transform duration-150 cursor-pointer ${
                    isSelected ? 'w-10 h-10 scale-115' : 'w-8 h-8 hover:scale-110'
                  }`}
                  style={{
                    backgroundColor: cfg.markerBg,
                    borderColor: cfg.markerBorder,
                    boxShadow: isSelected
                      ? `0 0 0 5px ${cfg.markerRing}, 0 8px 18px rgba(0,0,0,0.4)`
                      : '0 4px 10px rgba(0,0,0,0.38)',
                  }}
                >
                  <CategoryIcon
                    category={asset.kategori}
                    className="w-4 h-4 text-white"
                  />
                </div>
              </AdvancedMarker>
            );
          })}

          {/* Temporary coordinate picker marker */}
          {pickedCoordinates && (activeTab === 'input' || isPickMode) && (
            <AdvancedMarker
              position={pickedCoordinates}
              title="Titik Koordinat Terpilih"
            >
              <div className="flex flex-col items-center -translate-y-1/2 pointer-events-none">
                <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-white shadow-xl flex items-center justify-center ring-4 ring-amber-400/35">
                  <Crosshair className="w-4 h-4 text-white" />
                </div>
              </div>
            </AdvancedMarker>
          )}

          {/* Asset Detail InfoWindow */}
          {selectedAsset && (
            <InfoWindow
              position={{ lat: selectedAsset.lat, lng: selectedAsset.lng }}
              onCloseClick={() => {
                setSelectedAsset(null);
                setConfirmDeleteId(null);
              }}
              pixelOffset={[0, -28]}
            >
              <div className="w-[310px] sm:w-[330px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans p-4 space-y-3">
                <div className="pr-6">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          CATEGORY_CONFIG[selectedAsset.kategori].markerBg,
                      }}
                    />
                    <span className="truncate">
                      {CATEGORY_CONFIG[selectedAsset.kategori].shortLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${getConditionTextClass(selectedAsset.kondisi)}`}
                    >
                      {selectedAsset.kondisi}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {selectedAsset.nama}
                  </h4>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5">
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {selectedAsset.kecamatan}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {selectedAsset.alamat}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                        Koordinat
                      </span>
                      <span className="font-mono tabular-nums text-[11px] font-medium text-slate-800 dark:text-slate-200">
                        {selectedAsset.lat.toFixed(6)},{' '}
                        {selectedAsset.lng.toFixed(6)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                        Luas Area
                      </span>
                      <span className="font-mono tabular-nums text-[11px] font-medium text-slate-800 dark:text-slate-200">
                        {selectedAsset.luasArea.toLocaleString('id-ID')} m²
                      </span>
                    </div>
                  </div>
                </div>

                {selectedAsset.catatan && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    {selectedAsset.catatan}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(selectedAsset)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  {confirmDeleteId === selectedAsset.id ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteAsset(selectedAsset.id)}
                      className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors whitespace-nowrap"
                    >
                      Konfirmasi Hapus
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedAsset.id)}
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  )}

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedAsset.lat},${selectedAsset.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors whitespace-nowrap"
                    title="Buka rute di Google Maps"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Rute
                  </a>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>

        {/* Mobile sidebar toggle */}
        <button
          type="button"
          onClick={() => setIsSidebarOpen((v) => !v)}
          className="md:hidden absolute top-3 left-3 z-30 p-2.5 rounded-lg shadow-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800"
          aria-label={isSidebarOpen ? 'Tutup panel data' : 'Buka panel data'}
        >
          {isSidebarOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>

        {/* Left WebGIS Panel */}
        <aside
          className={`absolute top-3 left-3 bottom-4 w-[calc(100%-1.5rem)] sm:w-[390px] z-20 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden transition-transform duration-200 ${
            isSidebarOpen
              ? 'translate-x-0'
              : '-translate-x-[calc(100%+2rem)] pointer-events-none'
          }`}
        >
          {/* Sidebar Header & Navigation Tabs */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2 pl-9 md:pl-0">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  Panel Pendataan Aset
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Pertamanan, RTH &amp; Pemakaman Kota Tanjungpinang
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0"
                title={isDarkMode ? 'Mode Terang' : 'Mode Gelap'}
                aria-label="Ubah tema tampilan"
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Segmented Control Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('list');
                  setIsPickMode(false);
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'list'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5 shrink-0" />
                Data Aset ({filteredAssets.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('input');
                  setIsPickMode(true);
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'input'
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                {editingAsset ? 'Edit Aset' : 'Input Data'}
              </button>
            </div>
          </div>

          {activeTab === 'list' ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Filters Section */}
              <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-2.5 bg-slate-50/70 dark:bg-slate-900/50 shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama taman, TPU, kelurahan..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Wilayah Kecamatan
                  </label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) =>
                      handleDistrictChange(e.target.value as DistrictFilter)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {DISTRICT_PRESETS.map((dist) => (
                      <option key={dist.id} value={dist.id}>
                        {dist.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category Filter Buttons */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Filter Kategori Aset
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      className={`col-span-2 flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selectedCategory === 'all'
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span>Semua Kategori Aset</span>
                      <span className="font-mono tabular-nums text-[11px] opacity-80">
                        {assets.length}
                      </span>
                    </button>

                    {(Object.keys(CATEGORY_CONFIG) as AssetCategory[]).map(
                      (catKey) => {
                        const cfg = CATEGORY_CONFIG[catKey];
                        const active = selectedCategory === catKey;
                        const count = assets.filter(
                          (a) => a.kategori === catKey
                        ).length;

                        return (
                          <button
                            key={catKey}
                            type="button"
                            onClick={() => setSelectedCategory(catKey)}
                            className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors text-left ${
                              active
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border-emerald-600 dark:border-emerald-500'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: cfg.markerBg }}
                              />
                              <span className="truncate">{cfg.shortLabel}</span>
                            </span>
                            <span className="font-mono tabular-nums text-[11px] opacity-75 shrink-0">
                              {count}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Summary & Export Controls */}
                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 border-t border-slate-200/70 dark:border-slate-800">
                  <span>
                    Terpilih:{' '}
                    <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {filteredAssets.length}
                    </strong>{' '}
                    titik
                  </span>
                  <span>
                    Total Luas:{' '}
                    <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {totalAreaFiltered.toLocaleString('id-ID')} m²
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportAssetsToCsv(filteredAssets)}
                    disabled={filteredAssets.length === 0}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Ekspor Data ke Excel (CSV)
                  </button>
                  <button
                    type="button"
                    onClick={() => exportAssetsToJson(filteredAssets)}
                    disabled={filteredAssets.length === 0}
                    className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
                    title="Unduh cadangan data JSON"
                  >
                    <FileJson className="w-3.5 h-3.5 shrink-0" />
                    JSON
                  </button>
                </div>
              </div>

              {/* Asset List */}
              <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-200 dark:divide-slate-800">
                {filteredAssets.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <MapPin className="w-8 h-8 text-slate-400 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Tidak ada data lokasi ditemukan
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Ubah filter kecamatan/kategori atau tambahkan titik aset baru di peta.
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDistrict('Semua Wilayah');
                          setSelectedCategory('all');
                          setSearchQuery('');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        Reset Filter
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('input');
                          setIsPickMode(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                      >
                        Input Data Baru
                      </button>
                    </div>
                  </div>
                ) : (
                  filteredAssets.map((asset) => {
                    const cfg = CATEGORY_CONFIG[asset.kategori];
                    const isSelected = selectedAsset?.id === asset.id;

                    return (
                      <div
                        key={asset.id}
                        className={`p-3.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                        onClick={() => {
                          setSelectedAsset(asset);
                          setConfirmDeleteId(null);
                          centerMap(asset.lat, asset.lng, 16);
                          if (window.innerWidth < 768) {
                            setIsSidebarOpen(false);
                          }
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: cfg.markerBg }}
                              />
                              <span className="truncate font-medium">
                                {cfg.shortLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-semibold shrink-0 ${getConditionTextClass(asset.kondisi)}`}
                              >
                                {asset.kondisi}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {asset.nama}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {asset.kecamatan} · {asset.alamat}
                            </p>
                            <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-0.5">
                              <span>
                                {asset.lat.toFixed(6)}, {asset.lng.toFixed(6)}
                              </span>
                              <span>·</span>
                              <span>
                                {asset.luasArea.toLocaleString('id-ID')} m²
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Actions row */}
                        <div
                          className="flex items-center justify-end gap-2 mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleStartEdit(asset)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          {confirmDeleteId === asset.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteAsset(asset.id)}
                                className="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors"
                              >
                                Hapus Permanen
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(asset.id)}
                              className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Subtle footer action to restore default Tanjungpinang seed data */}
              <div className="px-3.5 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                <span>Penyimpanan lokal aktif (localStorage)</span>
                <button
                  type="button"
                  onClick={handleResetDemoData}
                  className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Pulihkan Data Awal
                </button>
              </div>
            </div>
          ) : (
            <AssetForm
              editingAsset={editingAsset}
              pickedCoordinates={pickedCoordinates}
              isPickMode={isPickMode}
              onTogglePickMode={() => setIsPickMode((v) => !v)}
              onSave={handleSaveAsset}
              onCancelEdit={() => {
                setEditingAsset(null);
                setPickedCoordinates(null);
                setIsPickMode(false);
                setActiveTab('list');
              }}
              onCenterMap={centerMap}
            />
          )}
        </aside>

        {/* Top-Right Satellite Layer Control & Quick Reset */}
        <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 shadow-lg">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <Layers className="w-3.5 h-3.5" />
              Layer Peta
            </span>
            <button
              type="button"
              onClick={() => setMapTypeId('satellite')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                mapTypeId === 'satellite'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Satelit Bersih (Tanpa Label Jalan)
            </button>
            <button
              type="button"
              onClick={() => setMapTypeId('hybrid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                mapTypeId === 'hybrid'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Satelit + Label
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedDistrict('Semua Wilayah');
              centerMap(
                TANJUNGPINANG_DEFAULT_CENTER.lat,
                TANJUNGPINANG_DEFAULT_CENTER.lng,
                TANJUNGPINANG_DEFAULT_ZOOM
              );
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 shadow-md text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            Pusat Kota Tanjungpinang
          </button>
        </div>

        {/* Active Map-Pick Banner Hint */}
        {(activeTab === 'input' || isPickMode) && (
          <div className="hidden sm:flex absolute bottom-5 left-1/2 -translate-x-1/2 z-20 items-center gap-2 px-4 py-2 rounded-lg bg-slate-900/90 text-white text-xs font-medium shadow-xl border border-white/15">
            <Crosshair className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Klik di mana saja pada citra satelit untuk mengambil koordinat Latitude &amp; Longitude otomatis.
            </span>
          </div>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-xl border border-slate-700">
            {toastMessage}
          </div>
        )}

        {/* Bottom-Right Compact Legend */}
        <div className="hidden lg:block absolute bottom-4 right-14 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-lg max-w-[260px]">
          <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mb-2">
            Legenda Aset DLHK
          </p>
          <div className="space-y-1.5">
            {(Object.keys(CATEGORY_CONFIG) as AssetCategory[]).map((key) => {
              const cfg = CATEGORY_CONFIG[key];
              return (
                <div
                  key={key}
                  className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300"
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-white/80 shadow-xs"
                    style={{ backgroundColor: cfg.markerBg }}
                  />
                  <span className="truncate">{cfg.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </APIProvider>
    </div>
  );
}
