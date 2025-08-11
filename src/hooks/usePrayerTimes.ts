import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api';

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
        const data: PrayerTimesResponse = await apiGet(`/prayer?cityId=${encodeURIComponent(cityId)}&date=${today}`);

        if ((data as any).status) {
          const src = (data as any).data;
          setPrayerTimes({
            fajr: src.fajr ?? src.jadwal?.subuh,
            dhuhr: src.dhuhr ?? src.jadwal?.dzuhur,
            asr: src.asr ?? src.jadwal?.ashar,
            maghrib: src.maghrib ?? src.jadwal?.maghrib,
            isha: src.isha ?? src.jadwal?.isya,
            imsak: src.imsak ?? src.jadwal?.imsak,
            terbit: src.terbit ?? src.jadwal?.terbit,
            dhuha: src.dhuha ?? src.jadwal?.dhuha
          });
          setLocation(`${src.lokasi ?? ''}${src.daerah ? ', ' + src.daerah : ''}`);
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