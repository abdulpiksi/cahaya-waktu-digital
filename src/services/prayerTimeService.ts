interface PrayerTimeResponse {
  status: boolean;
  request: {
    path: string;
  };
  data: {
    id: number;
    lokasi: string;
    daerah: string;
    jadwal: {
      tanggal: string;
      imsak: string;
      subuh: string;
      terbit: string;
      dhuha: string;
      dzuhur: string;
      ashar: string;
      maghrib: string;
      isya: string;
      date: string;
    };
  };
}

export interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  location: string;
  region: string;
  date: string;
}

export interface CityInfo {
  id: number;
  name: string;
  region: string;
}

// Common Indonesian cities with their API IDs
export const CITIES: CityInfo[] = [
  { id: 1301, name: "JAKARTA", region: "DKI JAKARTA" },
  { id: 1632, name: "KOTA KEDIRI", region: "JAWA TIMUR" },
  { id: 1204, name: "BANDUNG", region: "JAWA BARAT" },
  { id: 1507, name: "SURABAYA", region: "JAWA TIMUR" },
  { id: 1625, name: "MALANG", region: "JAWA TIMUR" },
  { id: 1201, name: "BOGOR", region: "JAWA BARAT" },
  { id: 1401, name: "SEMARANG", region: "JAWA TENGAH" },
  { id: 1471, name: "YOGYAKARTA", region: "D.I. YOGYAKARTA" },
  { id: 1501, name: "DENPASAR", region: "BALI" },
  { id: 1801, name: "MEDAN", region: "SUMATERA UTARA" },
];

export const fetchPrayerTimes = async (cityId: number, date?: string): Promise<PrayerTimes> => {
  const today = date || new Date().toISOString().split('T')[0];
  
  try {
    const response = await fetch(`https://api.myquran.com/v2/sholat/jadwal/${cityId}/${today}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: PrayerTimeResponse = await response.json();
    
    if (!data.status) {
      throw new Error('API returned error status');
    }
    
    return {
      fajr: data.data.jadwal.subuh,
      dhuhr: data.data.jadwal.dzuhur,
      asr: data.data.jadwal.ashar,
      maghrib: data.data.jadwal.maghrib,
      isha: data.data.jadwal.isya,
      location: data.data.lokasi,
      region: data.data.daerah,
      date: data.data.jadwal.date
    };
  } catch (error) {
    console.error('Error fetching prayer times:', error);
    throw error;
  }
};

// Storage helpers
export const saveSelectedCity = (cityId: number) => {
  localStorage.setItem('selectedCityId', cityId.toString());
};

export const getSelectedCity = (): number | null => {
  const saved = localStorage.getItem('selectedCityId');
  return saved ? parseInt(saved, 10) : null;
};

export const getCityById = (cityId: number): CityInfo | undefined => {
  return CITIES.find(city => city.id === cityId);
};