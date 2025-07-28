import { useState, useEffect } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';

export const PrayerTimeDisplay = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { prayerTimes, loading, error } = usePrayerTimes();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Current Time Display */}
      <Card className="bg-gradient-card border-primary/20 shadow-glow p-8 text-center">
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-accent mb-4">
            <Clock className="w-6 h-6" />
            <span className="text-lg font-semibold">Waktu Sekarang</span>
          </div>
          <div className="text-6xl font-bold text-foreground mb-2 animate-glow-pulse">
            {formatTime(currentTime)}
          </div>
          <div className="text-xl text-muted-foreground">
            {formatDate(currentTime)}
          </div>
          <div className="flex items-center justify-center gap-2 text-accent/80 mt-4">
            <MapPin className="w-4 h-4" />
            <span>
              {loading ? 'Memuat lokasi...' : 
               error ? 'Error memuat lokasi' : 
               prayerTimes ? `${prayerTimes.location}, ${prayerTimes.region}` : 'Jakarta, Indonesia'}
            </span>
          </div>
        </div>
      </Card>

      {/* Prayer Times Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {loading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <Card key={index} className="bg-gradient-card border-primary/10 shadow-soft p-4 text-center">
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-primary/20 rounded"></div>
                <div className="h-8 bg-primary/20 rounded"></div>
              </div>
            </Card>
          ))
        ) : error ? (
          <div className="col-span-full text-center text-red-500 p-4">
            Error memuat jadwal sholat. Menggunakan waktu default.
          </div>
        ) : prayerTimes ? (
          Object.entries({
            fajr: prayerTimes.fajr,
            dhuhr: prayerTimes.dhuhr,
            asr: prayerTimes.asr,
            maghrib: prayerTimes.maghrib,
            isha: prayerTimes.isha
          }).map(([name, time]) => (
            <Card key={name} className="bg-gradient-card border-primary/10 shadow-soft p-4 text-center hover:shadow-glow transition-all duration-300">
              <div className="space-y-2">
                <h3 className="text-accent font-semibold capitalize">
                  {name === 'dhuhr' ? 'Zuhur' : name === 'asr' ? 'Ashar' : name}
                </h3>
                <div className="text-2xl font-bold text-foreground">
                  {time}
                </div>
              </div>
            </Card>
          ))
        ) : null}
      </div>
    </div>
  );
};