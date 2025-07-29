import { useState, useEffect } from 'react';

export interface City {
  id: string;
  lokasi: string;
}

interface CitiesResponse {
  status: boolean;
  data: City[];
}

export const useCities = () => {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://api.myquran.com/v2/sholat/kota/semua');
        const data: CitiesResponse = await response.json();
        
        if (data.status) {
          setCities(data.data);
        } else {
          setError('Failed to fetch cities');
        }
      } catch (err) {
        setError('Error fetching cities');
        console.error('Error fetching cities:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, []);

  return { cities, loading, error };
};