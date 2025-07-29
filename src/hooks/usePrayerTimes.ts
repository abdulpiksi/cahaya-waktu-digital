import { useState, useEffect } from 'react';

export interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  imsak: string;
  terbit: string;
  dhuha: string;
}

interface PrayerTimesResponse {
  status: boolean;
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

export const usePrayerTimes = (cityId: string | null) => {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<string>('');

  useEffect(() => {
    if (!cityId) return;

    const fetchPrayerTimes = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
        const response = await fetch(`https://api.myquran.com/v2/sholat/jadwal/${cityId}/${today}`);
        const data: PrayerTimesResponse = await response.json();
        
        if (data.status) {
          setPrayerTimes({
            fajr: data.data.jadwal.subuh,
            dhuhr: data.data.jadwal.dzuhur,
            asr: data.data.jadwal.ashar,
            maghrib: data.data.jadwal.maghrib,
            isha: data.data.jadwal.isya,
            imsak: data.data.jadwal.imsak,
            terbit: data.data.jadwal.terbit,
            dhuha: data.data.jadwal.dhuha
          });
          setLocation(`${data.data.lokasi}, ${data.data.daerah}`);
        } else {
          setError('Failed to fetch prayer times');
        }
      } catch (err) {
        setError('Error fetching prayer times');
        console.error('Error fetching prayer times:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrayerTimes();
  }, [cityId]);

  return { prayerTimes, loading, error, location };
};