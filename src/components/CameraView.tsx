import { useState } from 'react';
import { Camera, AlertCircle, Settings } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CameraViewProps {
  ipCameraUrl?: string;
  isActive?: boolean;
  onCameraUrlChange?: (url: string) => void;
}

export const CameraView = ({ 
  ipCameraUrl = '', 
  isActive = false,
  onCameraUrlChange 
}: CameraViewProps) => {
  const [cameraUrl, setCameraUrl] = useState(ipCameraUrl);
  const [showSettings, setShowSettings] = useState(false);
  const [connectionError, setConnectionError] = useState(false);

  const handleUrlSave = () => {
    if (onCameraUrlChange) {
      onCameraUrlChange(cameraUrl);
    }
    setShowSettings(false);
    setConnectionError(false);
  };

  const handleImageError = () => {
    setConnectionError(true);
  };

  if (!isActive) return null;

  return (
    <div className="relative w-full h-full">
      {/* Camera Stream */}
      {cameraUrl && !connectionError ? (
        <div className="relative w-full h-full rounded-lg overflow-hidden shadow-glow">
          <img 
            src={cameraUrl}
            alt="Live Camera Feed"
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
          
          {/* Live Indicator */}
          <div className="absolute top-4 left-4">
            <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              <span className="text-sm font-semibold">LIVE</span>
            </div>
          </div>

          {/* Settings Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowSettings(true)}
            className="absolute top-4 right-4 opacity-80 hover:opacity-100"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        /* No Camera or Error State */
        <Card className="bg-gradient-card border-primary/20 shadow-soft h-full flex flex-col items-center justify-center p-8">
          <div className="text-center space-y-4">
            {connectionError ? (
              <>
                <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
                <h3 className="text-xl font-semibold text-foreground">Koneksi Kamera Gagal</h3>
                <p className="text-muted-foreground">Tidak dapat terhubung ke kamera IP</p>
              </>
            ) : (
              <>
                <Camera className="w-16 h-16 text-accent mx-auto" />
                <h3 className="text-xl font-semibold text-foreground">Kamera IP Tidak Terkonfigurasi</h3>
                <p className="text-muted-foreground">Atur URL kamera IP untuk menampilkan streaming langsung</p>
              </>
            )}
            
            <Button 
              onClick={() => setShowSettings(true)}
              className="bg-gradient-primary hover:shadow-glow"
            >
              <Settings className="w-4 h-4 mr-2" />
              Pengaturan Kamera
            </Button>
          </div>
        </Card>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 bg-earth-dark/80 flex items-center justify-center p-4 z-50">
          <Card className="bg-gradient-card border-primary/20 shadow-gold p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-foreground mb-4">Pengaturan Kamera IP</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="camera-url">URL Kamera IP</Label>
                <Input
                  id="camera-url"
                  type="url"
                  placeholder="http://192.168.1.100:8080/video"
                  value={cameraUrl}
                  onChange={(e) => setCameraUrl(e.target.value)}
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Masukkan URL streaming kamera IP (MJPEG/HTTP)
                </p>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={handleUrlSave}
                  className="bg-gradient-primary hover:shadow-glow flex-1"
                >
                  Simpan
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => setShowSettings(false)}
                  className="flex-1"
                >
                  Batal
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};