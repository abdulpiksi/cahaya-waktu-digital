import { useState, useEffect } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export const PrayerTimeDisplay = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prayerTimes] = useState<PrayerTimes>({
    fajr: '05:15',
    dhuhr: '12:30',
    asr: '15:45',
    maghrib: '18:20',
    isha: '19:40'
  });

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
            <span>Jakarta, Indonesia</span>
          </div>
        </div>
      </Card>

      {/* Prayer Times Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Object.entries(prayerTimes).map(([name, time]) => (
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
        ))}
      </div>
    </div>
  );
};