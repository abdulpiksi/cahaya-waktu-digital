import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Search, Check } from 'lucide-react';
import { useCities, City } from '@/hooks/useCities';

interface CitySelectorProps {
  selectedCityId: string | null;
  onCitySelect: (cityId: string, cityName: string) => void;
}

export const CitySelector = ({ selectedCityId, onCitySelect }: CitySelectorProps) => {
  const { cities, loading, error } = useCities();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCities, setFilteredCities] = useState<City[]>([]);
  const [selectedCityName, setSelectedCityName] = useState('');

  useEffect(() => {
    if (cities.length > 0) {
      const filtered = cities.filter(city =>
        city.lokasi.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCities(filtered);
    }
  }, [cities, searchTerm]);

  useEffect(() => {
    if (selectedCityId && cities.length > 0) {
      const city = cities.find(c => c.id === selectedCityId);
      if (city) {
        setSelectedCityName(city.lokasi);
      }
    }
  }, [selectedCityId, cities]);

  const handleCitySelect = (cityId: string) => {
    const city = cities.find(c => c.id === cityId);
    if (city) {
      onCitySelect(cityId, city.lokasi);
    }
  };

  if (loading) {
    return (
      <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
        <div className="flex items-center gap-2 text-accent mb-2">
          <MapPin className="w-5 h-5" />
          <span className="font-semibold">Pilih Lokasi</span>
        </div>
        <p className="text-muted-foreground">Memuat daftar kota...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
        <div className="flex items-center gap-2 text-accent mb-2">
          <MapPin className="w-5 h-5" />
          <span className="font-semibold">Pilih Lokasi</span>
        </div>
        <p className="text-red-500 text-sm">Error: {error}</p>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-accent mb-2">
          <MapPin className="w-5 h-5" />
          <span className="font-semibold">Pilih Lokasi</span>
        </div>

        {selectedCityName && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-primary/10 rounded-lg p-2">
            <Check className="w-4 h-4 text-primary" />
            <span>Terpilih: {selectedCityName}</span>
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari kota..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={selectedCityId || ''} onValueChange={handleCitySelect}>
          <SelectTrigger>
            <SelectValue placeholder="Pilih kota/kabupaten" />
          </SelectTrigger>
          <SelectContent className="bg-card border-primary/20 shadow-lg max-h-[200px]">
            {filteredCities.map((city) => (
              <SelectItem 
                key={city.id} 
                value={city.id}
                className="hover:bg-primary/10 focus:bg-primary/10"
              >
                {city.lokasi}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {filteredCities.length === 0 && searchTerm && (
          <p className="text-sm text-muted-foreground text-center">
            Tidak ada kota yang ditemukan untuk "{searchTerm}"
          </p>
        )}
      </div>
    </Card>
  );
};