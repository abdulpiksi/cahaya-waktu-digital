import { useState, useEffect } from 'react';
import { PrayerTimeDisplay } from '@/components/PrayerTimeDisplay';
import { CitySelector } from '@/components/CitySelector';
import { IslamicSlideshow } from '@/components/IslamicSlideshow';
import { CameraView } from '@/components/CameraView';
import { MediaUploader } from '@/components/MediaUploader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Play, Pause, Settings, Monitor, Camera, Check, X } from 'lucide-react';
import mosqueImage from '@/assets/mosque-sunset.jpg';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  name: string;
}

type AppMode = 'dashboard' | 'slideshow' | 'camera' | 'off';

const Index = () => {
  const [currentMode, setCurrentMode] = useState<AppMode>('dashboard');
  const [cameraUrl, setCameraUrl] = useState('');
  const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3001/api';
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [isEditingCamera, setIsEditingCamera] = useState(false);
  const [tempCameraUrl, setTempCameraUrl] = useState('');
  const [selectedCityId, setSelectedCityId] = useState<string | null>(() => {
    return localStorage.getItem('selectedCityId') || null;
  });
  const [selectedCityName, setSelectedCityName] = useState<string>(() => {
    return localStorage.getItem('selectedCityName') || '';
  });
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([
    { id: '1', url: mosqueImage, type: 'image', name: 'Masjid Default' }
  ]);

  const { prayerTimes } = usePrayerTimes(selectedCityId);

  // Fallback prayer times for calculations when API data is not available
  const fallbackPrayerTimes = {
    fajr: '05:15',
    dhuhr: '12:30',
    asr: '15:45',
    maghrib: '18:20',
    isha: '19:40'
  };

  // Helpers for auto mode scheduling based on prayer times
  const parseTimeToToday = (hhmm: string, base: Date = new Date()) => {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date(base);
    d.setHours(h || 0, m || 0, 0, 0);

  // Load last selected city from server (centralized) on boot
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${API_BASE}/settings/city`);
        if (r.ok) {
          const j = await r.json();
          if (j.cityId) {
            setSelectedCityId(j.cityId);
            setSelectedCityName(j.cityName || '');
            localStorage.setItem('selectedCityId', j.cityId);
            localStorage.setItem('selectedCityName', j.cityName || '');
          }
        }
      } catch {}
    })();
  }, []);

    return d;
  };
  const computeAutoMode = (pt: { fajr?: string; dhuhr?: string; asr?: string; maghrib?: string; isha?: string; }): AppMode => {
    const now = new Date();
    const windowMinutes = 30;
    const seq = [pt.fajr, pt.dhuhr, pt.asr, pt.maghrib, pt.isha];
    for (const t of seq) {
      if (!t) continue;
      const adzan = parseTimeToToday(t, now);
      const preStart = new Date(adzan.getTime() - windowMinutes * 60 * 1000);
      const postEnd = new Date(adzan.getTime() + windowMinutes * 60 * 1000);
      if (now >= preStart && now < adzan) return 'slideshow';
      if (now >= adzan && now < postEnd) return 'camera';
    }
    return 'off';
  };


  // Function to handle city selection (persist to server + local)
  const handleCitySelect = async (cityId: string, cityName: string) => {
    setSelectedCityId(cityId);
    setSelectedCityName(cityName);
    localStorage.setItem('selectedCityId', cityId);
    localStorage.setItem('selectedCityName', cityName);
    try {
      await fetch(`${API_BASE}/settings/city`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityId, cityName })
      });
    } catch (e) {
      console.error('Failed to persist city to server', e);
    }
  };

  // Function to get next prayer
  const getNextPrayer = () => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    // Use API prayer times if available, otherwise use fallback
    const activePrayerTimes = prayerTimes || fallbackPrayerTimes;

    const prayers = [
      { name: 'Fajr', time: activePrayerTimes.fajr, displayName: 'Subuh' },
      { name: 'Dhuhr', time: activePrayerTimes.dhuhr, displayName: 'Zuhur' },
      { name: 'Asr', time: activePrayerTimes.asr, displayName: 'Ashar' },
      { name: 'Maghrib', time: activePrayerTimes.maghrib, displayName: 'Maghrib' },
      { name: 'Isha', time: activePrayerTimes.isha, displayName: 'Isha' }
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

  // Automatic mode switching based on prayer times
  useEffect(() => {
    if (!isAutoMode) return;

    const tick = () => {
      const pt = prayerTimes || fallbackPrayerTimes;
      const desired = computeAutoMode(pt);
      setCurrentMode(desired);
    };

    tick(); // run immediately
    const id = setInterval(tick, 30000); // check every 30s
    return () => clearInterval(id);
  }, [isAutoMode, prayerTimes]);

  const handleModeChange = (mode: AppMode) => {
    setCurrentMode(mode);
    setIsAutoMode(false);
  };

  const toggleAutoMode = () => {
    const next = !isAutoMode;
    setIsAutoMode(next);
    if (next) {
      const pt = prayerTimes || fallbackPrayerTimes;
      setCurrentMode(computeAutoMode(pt));
    }
  };

  const handleCameraEdit = () => {
    setTempCameraUrl(cameraUrl);
    setIsEditingCamera(true);
  };

  const handleCameraSave = async () => {
    try {
      await fetch(`${API_BASE}/cctv`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: tempCameraUrl })
      });
      setCameraUrl(tempCameraUrl);
    } catch (e) {
      console.error('Failed to save CCTV URL', e);
    } finally {
      setIsEditingCamera(false);
    }
  };

  const handleCameraCancel = () => {
    setTempCameraUrl('');
    setIsEditingCamera(false);
  };

  // Load initial CCTV url and media from backend
  useEffect(() => {
    (async () => {
      try {
        const cctvRes = await fetch(`${API_BASE}/cctv`);
        if (cctvRes.ok) {
          const j = await cctvRes.json();
          setCameraUrl(j.url || '');
        }
      } catch {}

      try {
        const mediaRes = await fetch(`${API_BASE}/media`);
        if (mediaRes.ok) {
          const media = await mediaRes.json();
          if (Array.isArray(media) && media.length) {
            const baseOrigin = String(API_BASE).replace(/\/api$/, '');
            const adjusted = media.map((it: any) => ({
              ...it,
              url: `${baseOrigin}${it.url}`
            }));
            setMediaItems(adjusted);
          }
        }
      } catch {}
    })();
  }, []);

  // Fullscreen auto mode - only show slideshow
  if (isAutoMode && (currentMode === 'slideshow' || currentMode === 'camera')) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        {currentMode === 'slideshow' && (
          <IslamicSlideshow
            mediaItems={mediaItems}
            interval={10000}
            isActive={true}
          />
        )}
        {currentMode === 'camera' && (
          <CameraView
            ipCameraUrl={cameraUrl}
            isActive={true}
            onCameraUrlChange={setCameraUrl}
          />
        )}

        {/* Exit fullscreen button - appears on hover */}
        <div className="absolute top-4 right-4 opacity-0 hover:opacity-100 transition-opacity duration-300 group">
          <Button
            variant="secondary"
            onClick={() => setIsAutoMode(false)}
            size="sm"
            className="bg-black/50 hover:bg-black/70 text-white border-white/20"
          >
            <Monitor className="w-4 h-4 mr-2" />
            Exit Fullscreen
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Header Controls */}
      <div className="p-4 border-b border-primary/20">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Cahaya Waktu Digital
            </h1>
            <p className="text-muted-foreground">Sistem Otomatis Adzan & Slideshow</p>
          </div>

          <div className="flex gap-2">
            <Button
              variant={currentMode === 'dashboard' ? 'default' : 'secondary'}
              onClick={() => handleModeChange('dashboard')}
              size="sm"
            >
              <Monitor className="w-4 h-4 mr-2" />
              Dashboard
            </Button>

            <Button
              variant={isAutoMode ? 'default' : 'secondary'}
              onClick={toggleAutoMode}
              size="sm"
              className={isAutoMode ? 'bg-gradient-primary animate-glow-pulse' : ''}
            >
              {isAutoMode ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
              {isAutoMode ? 'Stop Auto' : 'Mode Auto'}
            </Button>

            <Button
              variant="outline"
              onClick={() => handleModeChange('off')}
              size="sm"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4 h-[calc(100vh-120px)]">
        {currentMode === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <PrayerTimeDisplay selectedCityId={selectedCityId} />
              </div>
              <div>
                <CitySelector
                  selectedCityId={selectedCityId}
                  onCitySelect={handleCitySelect}
                />
              </div>
            </div>

            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
                <h3 className="font-semibold text-accent mb-2">Mode Saat Ini</h3>
                <p className="text-2xl font-bold text-foreground capitalize">
                  {isAutoMode ? 'Otomatis' : currentMode}
                </p>
              </Card>

              <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
                <h3 className="font-semibold text-accent mb-2">Adzan Berikutnya</h3>
                <p className="text-lg font-bold text-foreground">{getNextPrayer().name}</p>
                <p className="text-muted-foreground">{getNextPrayer().time} ({getNextPrayer().timeLeft})</p>
              </Card>

              <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-accent">Status Kamera</h3>
                  {!isEditingCamera && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCameraEdit}
                      className="h-6 px-2 text-xs"
                    >
                      <Camera className="w-3 h-3 mr-1" />
                      {cameraUrl ? 'Edit' : 'Setup'}
                    </Button>
                  )}
                </div>

                {isEditingCamera ? (
                  <div className="space-y-2">
                    <Input
                      value={tempCameraUrl}
                      onChange={(e) => setTempCameraUrl(e.target.value)}
                      placeholder="http://ip-camera-url:port/stream"
                      className="text-sm"
                    />
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCameraSave}
                        className="h-7 px-2 text-xs text-green-600 hover:bg-green-50"
                      >
                        <Check className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCameraCancel}
                        className="h-7 px-2 text-xs text-red-600 hover:bg-red-50"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {cameraUrl ? 'Terkonfigurasi' : 'Belum Diatur'}
                    </p>
                    {cameraUrl && (
                      <p className="text-xs text-muted-foreground truncate mt-1">
                        {cameraUrl}
                      </p>
                    )}
                  </div>
                )}
              </Card>
            </div>

            {/* Media Management and Preview Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
                <MediaUploader
                  mediaItems={mediaItems}
                  onMediaUpdate={setMediaItems}
                />
              </Card>

              <Card className="bg-gradient-card border-primary/20 shadow-soft p-4">
                <h3 className="font-semibold text-accent mb-4">Preview Slideshow</h3>
                <div className="h-64 rounded-lg overflow-hidden">
                  <IslamicSlideshow
                    mediaItems={mediaItems}
                    interval={5000}
                    isActive={true}
                  />
                </div>
              </Card>
            </div>
          </div>
        )}

        {currentMode === 'slideshow' && (
          <div className="h-full animate-fade-in">
            <IslamicSlideshow
              mediaItems={mediaItems}
              interval={10000}
              isActive={true}
            />
          </div>
        )}

        {currentMode === 'camera' && (
          <div className="h-full animate-fade-in">
            <CameraView
              ipCameraUrl={cameraUrl}
              isActive={true}
              onCameraUrlChange={setCameraUrl}
            />
          </div>
        )}

        {currentMode === 'off' && (
          <div className="h-full flex items-center justify-center animate-fade-in">
            <Card className="bg-gradient-card border-primary/20 shadow-soft p-8 text-center">
              <h2 className="text-3xl font-bold text-foreground mb-4">Sistem Nonaktif</h2>
              <p className="text-muted-foreground mb-6">
                Aplikasi dalam mode standby. Klik tombol di atas untuk mengaktifkan.
              </p>
              <Button
                onClick={() => setCurrentMode('dashboard')}
                className="bg-gradient-primary hover:shadow-glow"
              >
                Aktifkan Dashboard
              </Button>
            </Card>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="border-t border-primary/20 px-4 py-2 bg-card/50">
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>Cahaya Waktu Digital v1.0</span>
          <span className="flex items-center gap-2">
            Status:
            <span className={`font-semibold ${isAutoMode ? 'text-primary' : 'text-accent'}`}>
              {isAutoMode ? 'Mode Otomatis Aktif' : 'Manual'}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Index;
