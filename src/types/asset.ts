export type AssetCategory =
  | 'taman_kota'
  | 'jalur_hijau'
  | 'tpu'
  | 'pemakaman_khusus';

export type DistrictName =
  | 'Kec. Tanjungpinang Barat'
  | 'Kec. Tanjungpinang Kota'
  | 'Kec. Tanjungpinang Timur'
  | 'Kec. Bukit Bestari';

export type DistrictFilter = 'Semua Wilayah' | DistrictName;

export type FacilityCondition = 'Baik' | 'Perlu Perawatan' | 'Rusak';

export interface DlhkAsset {
  id: string;
  nama: string;
  kategori: AssetCategory;
  kecamatan: DistrictName;
  alamat: string;
  lat: number;
  lng: number;
  luasArea: number;
  kondisi: FacilityCondition;
  catatan: string;
  updatedAt: string;
}

export interface CategoryConfig {
  id: AssetCategory;
  label: string;
  shortLabel: string;
  markerBg: string;
  markerBorder: string;
  markerRing: string;
  textColor: string;
  dotColor: string;
}

export const CATEGORY_CONFIG: Record<AssetCategory, CategoryConfig> = {
  taman_kota: {
    id: 'taman_kota',
    label: 'Taman Kota & Ruang Terbuka Hijau (RTH)',
    shortLabel: 'Taman Kota & RTH',
    markerBg: '#15803d',
    markerBorder: '#ffffff',
    markerRing: 'rgba(21, 128, 61, 0.28)',
    textColor: 'text-emerald-700 dark:text-emerald-400',
    dotColor: 'bg-emerald-700',
  },
  jalur_hijau: {
    id: 'jalur_hijau',
    label: 'Taman Median & Jalur Hijau Jalan',
    shortLabel: 'Jalur Hijau Jalan',
    markerBg: '#65a30d',
    markerBorder: '#ffffff',
    markerRing: 'rgba(101, 163, 13, 0.28)',
    textColor: 'text-lime-700 dark:text-lime-400',
    dotColor: 'bg-lime-600',
  },
  tpu: {
    id: 'tpu',
    label: 'Tempat Pemakaman Umum (TPU)',
    shortLabel: 'TPU',
    markerBg: '#334155',
    markerBorder: '#38bdf8',
    markerRing: 'rgba(56, 189, 248, 0.30)',
    textColor: 'text-sky-700 dark:text-sky-400',
    dotColor: 'bg-slate-700',
  },
  pemakaman_khusus: {
    id: 'pemakaman_khusus',
    label: 'Pemakaman Bukan Umum / Khusus',
    shortLabel: 'Pemakaman Khusus',
    markerBg: '#7e22ce',
    markerBorder: '#ffffff',
    markerRing: 'rgba(126, 34, 206, 0.28)',
    textColor: 'text-purple-700 dark:text-purple-400',
    dotColor: 'bg-purple-700',
  },
};

export const DISTRICT_PRESETS: {
  id: DistrictFilter;
  label: string;
  center: { lat: number; lng: number };
  zoom: number;
}[] = [
  {
    id: 'Semua Wilayah',
    label: 'Semua Wilayah (Tanjungpinang)',
    center: { lat: 0.9186, lng: 104.4665 },
    zoom: 13,
  },
  {
    id: 'Kec. Tanjungpinang Barat',
    label: 'Kec. Tanjungpinang Barat',
    center: { lat: 0.9255, lng: 104.4440 },
    zoom: 14,
  },
  {
    id: 'Kec. Tanjungpinang Kota',
    label: 'Kec. Tanjungpinang Kota',
    center: { lat: 0.9490, lng: 104.4585 },
    zoom: 13,
  },
  {
    id: 'Kec. Tanjungpinang Timur',
    label: 'Kec. Tanjungpinang Timur',
    center: { lat: 0.9155, lng: 104.4980 },
    zoom: 13,
  },
  {
    id: 'Kec. Bukit Bestari',
    label: 'Kec. Bukit Bestari',
    center: { lat: 0.9055, lng: 104.4620 },
    zoom: 14,
  },
];

export const DISTRICT_OPTIONS: DistrictName[] = [
  'Kec. Tanjungpinang Barat',
  'Kec. Tanjungpinang Kota',
  'Kec. Tanjungpinang Timur',
  'Kec. Bukit Bestari',
];

export const CONDITION_OPTIONS: FacilityCondition[] = [
  'Baik',
  'Perlu Perawatan',
  'Rusak',
];
