import { CATEGORY_CONFIG, DlhkAsset } from '../types/asset';

export const STORAGE_KEY = 'dlhk_tanjungpinang_assets_v1';

export const INITIAL_TANJUNGPINANG_ASSETS: DlhkAsset[] = [
  {
    id: 'dlhk-tpi-001',
    nama: 'Taman Laman Boenda Tepi Laut',
    kategori: 'taman_kota',
    kecamatan: 'Kec. Tanjungpinang Barat',
    alamat: 'Jl. Hang Tuah, Kawasan Tepi Laut, Kel. Tanjungpinang Barat',
    lat: 0.9288,
    lng: 104.4422,
    luasArea: 14500,
    kondisi: 'Baik',
    catatan:
      'Taman ruang publik utama pesisir (Ikon Gedung Gonggong). Tersedia 64 pohon peneduh, jalur pedestrian, dan 28 titik lampu taman aktif.',
    updatedAt: '2026-12-01T08:30:00.000Z',
  },
  {
    id: 'dlhk-tpi-002',
    nama: 'Taman Batu 10',
    kategori: 'taman_kota',
    kecamatan: 'Kec. Tanjungpinang Timur',
    alamat: 'Jl. Raya Tanjung Uban KM 10, Kel. Air Raja',
    lat: 0.9168,
    lng: 104.5125,
    luasArea: 8200,
    kondisi: 'Baik',
    catatan:
      'Area RTH kawasan permukiman timur. Terdapat fasilitas bermain anak, jalur jogging, 42 pohon pelindung, dan tempat duduk taman terawat.',
    updatedAt: '2026-12-01T09:15:00.000Z',
  },
  {
    id: 'dlhk-tpi-003',
    nama: 'Hutan Kota Bukit Manuk / Senggarang',
    kategori: 'taman_kota',
    kecamatan: 'Kec. Tanjungpinang Kota',
    alamat: 'Kawasan Bukit Manuk, Kel. Senggarang',
    lat: 0.9554,
    lng: 104.4589,
    luasArea: 45000,
    kondisi: 'Perlu Perawatan',
    catatan:
      'Kawasan konservasi vegetasi hutan kota (akasia, mahoni, pulai). Memerlukan pembersihan semak dan perbaikan papan informasi jalur selatan.',
    updatedAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'dlhk-tpi-004',
    nama: 'Taman Gurindam 12',
    kategori: 'taman_kota',
    kecamatan: 'Kec. Tanjungpinang Barat',
    alamat: 'Kawasan Pesisir Gurindam 12, Kel. Kemboja',
    lat: 0.9235,
    lng: 104.443,
    luasArea: 22000,
    kondisi: 'Baik',
    catatan:
      'Koridor RTH pesisir dan taman tematik. Terdata 85 pohon palem & ketapang kencana, lampu PJU dekoratif berfungsi baik.',
    updatedAt: '2026-12-02T14:20:00.000Z',
  },
  {
    id: 'dlhk-tpi-005',
    nama: 'TPU Batu 7 / Jl. DI Panjaitan',
    kategori: 'tpu',
    kecamatan: 'Kec. Tanjungpinang Timur',
    alamat: 'Jl. DI Panjaitan KM 7, Kel. Melayu Kota Piring',
    lat: 0.9152,
    lng: 104.482,
    luasArea: 32000,
    kondisi: 'Perlu Perawatan',
    catatan:
      'Ketersediaan lahan makam tersisa sekitar 280 petak. Drainase sisi timur blok B perlu normalisasi berkala, pagar keliling kondisi baik.',
    updatedAt: '2026-12-03T11:10:00.000Z',
  },
  {
    id: 'dlhk-tpi-006',
    nama: 'TPU Taman Bahagia',
    kategori: 'tpu',
    kecamatan: 'Kec. Bukit Bestari',
    alamat: 'Jl. Taman Bahagia, Kel. Tanjung Ayun Sakti',
    lat: 0.9105,
    lng: 104.455,
    luasArea: 18500,
    kondisi: 'Baik',
    catatan:
      'Akses jalan aspal baik, pemetaan blok makam aktif rapi, pos jaga dan penerangan gerbang utama beroperasi normal.',
    updatedAt: '2026-12-04T08:45:00.000Z',
  },
];

export function loadStoredAssets(): DlhkAsset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TANJUNGPINANG_ASSETS));
      return INITIAL_TANJUNGPINANG_ASSETS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (err) {
    console.error('Gagal memuat data aset dari localStorage:', err);
  }
  return INITIAL_TANJUNGPINANG_ASSETS;
}

export function saveStoredAssets(assets: DlhkAsset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
  } catch (err) {
    console.error('Gagal menyimpan data aset ke localStorage:', err);
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportAssetsToCsv(assets: DlhkAsset[]): void {
  const headers = [
    'ID Aset',
    'Nama Taman / TPU',
    'Kategori',
    'Kecamatan',
    'Alamat / Kelurahan',
    'Latitude',
    'Longitude',
    'Luas Area (m2)',
    'Kondisi Fasilitas',
    'Catatan Lapangan',
    'Pembaruan Terakhir',
  ];

  const rows = assets.map((item) => [
    escapeCsvCell(item.id),
    escapeCsvCell(item.nama),
    escapeCsvCell(CATEGORY_CONFIG[item.kategori]?.label || item.kategori),
    escapeCsvCell(item.kecamatan),
    escapeCsvCell(item.alamat),
    escapeCsvCell(item.lat.toFixed(6)),
    escapeCsvCell(item.lng.toFixed(6)),
    escapeCsvCell(item.luasArea),
    escapeCsvCell(item.kondisi),
    escapeCsvCell(item.catatan),
    escapeCsvCell(new Date(item.updatedAt).toLocaleString('id-ID')),
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `data-pertamanan-pemakaman-dlhk-tanjungpinang-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAssetsToJson(assets: DlhkAsset[]): void {
  const payload = {
    instansi: 'Dinas Lingkungan Hidup dan Kehutanan (DLHK) Kota Tanjungpinang',
    wilayah: 'Kota Tanjungpinang, Provinsi Kepulauan Riau',
    tanggalEkspor: new Date().toISOString(),
    jumlahData: assets.length,
    data: assets,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `data-pertamanan-pemakaman-dlhk-tanjungpinang-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
