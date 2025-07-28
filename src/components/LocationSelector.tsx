import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Check, X } from 'lucide-react';
import { CITIES, saveSelectedCity, getCityById } from '@/services/prayerTimeService';

interface LocationSelectorProps {
  selectedCityId: number | null;
  onCityChange: (cityId: number) => void;
  onClose?: () => void;
}

export const LocationSelector = ({ selectedCityId, onCityChange, onClose }: LocationSelectorProps) => {
  const [tempSelectedCity, setTempSelectedCity] = useState<string>(
    selectedCityId?.toString() || CITIES[0].id.toString()
  );
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = () => {
    const cityId = parseInt(tempSelectedCity, 10);
    onCityChange(cityId);
    saveSelectedCity(cityId);
    setIsOpen(false);
    onClose?.();
  };

  const handleCancel = () => {
    setTempSelectedCity(selectedCityId?.toString() || CITIES[0].id.toString());
    setIsOpen(false);
    onClose?.();
  };

  const selectedCity = selectedCityId ? getCityById(selectedCityId) : null;

  if (!isOpen) {
    return (
      <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-accent">Lokasi Jadwal Sholat</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(true)}
            className="h-6 px-2 text-xs"
          >
            <MapPin className="w-3 h-3 mr-1" />
            Ubah
          </Button>
        </div>
        
        <div>
          <p className="text-lg font-bold text-foreground">
            {selectedCity?.name || 'Belum Dipilih'}
          </p>
          <p className="text-xs text-muted-foreground">
            {selectedCity?.region || 'Pilih lokasi untuk jadwal sholat yang akurat'}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-accent">Pilih Lokasi</h3>
      </div>
      
      <div className="space-y-4">
        <Select value={tempSelectedCity} onValueChange={setTempSelectedCity}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Pilih kota..." />
          </SelectTrigger>
          <SelectContent>
            {CITIES.map((city) => (
              <SelectItem key={city.id} value={city.id.toString()}>
                <div className="flex flex-col">
                  <span className="font-medium">{city.name}</span>
                  <span className="text-xs text-muted-foreground">{city.region}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <div className="flex gap-2">
          <Button
            variant="default"
            size="sm"
            onClick={handleSave}
            className="flex-1 bg-gradient-primary hover:shadow-glow"
          >
            <Check className="w-4 h-4 mr-2" />
            Simpan
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            className="flex-1"
          >
            <X className="w-4 h-4 mr-2" />
            Batal
          </Button>
        </div>
      </div>
    </Card>
  );
};