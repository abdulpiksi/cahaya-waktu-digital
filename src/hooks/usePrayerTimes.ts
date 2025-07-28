import { useState, useEffect } from 'react';
import { PrayerTimes, fetchPrayerTimes, getSelectedCity, CITIES } from '@/services/prayerTimeService';

export const usePrayerTimes = () => {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCityId, setSelectedCityId] = useState<number | null>(null);

  // Load selected city from storage on mount
  useEffect(() => {
    const savedCityId = getSelectedCity();
    setSelectedCityId(savedCityId || CITIES[0].id); // Default to Jakarta if none selected
  }, []);

  // Fetch prayer times when city changes
  useEffect(() => {
    if (!selectedCityId) return;

    const loadPrayerTimes = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const times = await fetchPrayerTimes(selectedCityId);
        setPrayerTimes(times);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch prayer times');
        // Fallback to default times if API fails
        setPrayerTimes({
          fajr: '05:15',
          dhuhr: '12:30',
          asr: '15:45',
          maghrib: '18:20',
          isha: '19:40',
          location: 'DEFAULT',
          region: 'INDONESIA',
          date: new Date().toISOString().split('T')[0]
        });
      } finally {
        setLoading(false);
      }
    };

    loadPrayerTimes();
  }, [selectedCityId]);

  // Function to get next prayer
  const getNextPrayer = () => {
    if (!prayerTimes) return null;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const prayers = [
      { name: 'Fajr', time: prayerTimes.fajr, displayName: 'Fajr' },
      { name: 'Dhuhr', time: prayerTimes.dhuhr, displayName: 'Zuhr' },
      { name: 'Asr', time: prayerTimes.asr, displayName: 'Ashar' },
      { name: 'Maghrib', time: prayerTimes.maghrib, displayName: 'Maghrib' },
      { name: 'Isha', time: prayerTimes.isha, displayName: 'Isha' }
    ];

    // Convert prayer times to minutes
    const prayerMinutes = prayers.map(prayer => {
      const [hours, minutes] = prayer.time.split(':').map(Number);
      return {
        ...prayer,
        minutes: hours * 60 + minutes
      };
    });

    // Find next prayer
    for (const prayer of prayerMinutes) {
      if (currentTime < prayer.minutes) {
        const timeDiff = prayer.minutes - currentTime;
        const hours = Math.floor(timeDiff / 60);
        const minutes = timeDiff % 60;
        
        let timeLeft = '';
        if (hours > 0) {
          timeLeft = `${hours} jam ${minutes > 0 ? minutes + ' menit' : ''}`;
        } else {
          timeLeft = `${minutes} menit`;
        }
        
        return {
          name: prayer.displayName,
          time: prayer.time,
          timeLeft: timeLeft.trim() + ' lagi'
        };
      }
    }

    // If no prayer today, next prayer is Fajr tomorrow
    const fajrTomorrow = prayerMinutes[0];
    const minutesUntilMidnight = (24 * 60) - currentTime;
    const fajrMinutes = fajrTomorrow.minutes;
    const totalMinutes = minutesUntilMidnight + fajrMinutes;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    let timeLeft = '';
    if (hours > 0) {
      timeLeft = `${hours} jam ${minutes > 0 ? minutes + ' menit' : ''}`;
    } else {
      timeLeft = `${minutes} menit`;
    }
    
    return {
      name: fajrTomorrow.displayName,
      time: fajrTomorrow.time,
      timeLeft: timeLeft.trim() + ' lagi'
    };
  };

  return {
    prayerTimes,
    loading,
    error,
    selectedCityId,
    setSelectedCityId,
    getNextPrayer
  };
};