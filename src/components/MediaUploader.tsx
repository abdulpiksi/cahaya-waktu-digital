import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2, Plus, Image, Video } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  name: string;
}

interface MediaUploaderProps {
  mediaItems: MediaItem[];
  onMediaUpdate: (items: MediaItem[]) => void;
}

export const MediaUploader = ({ mediaItems, onMediaUpdate }: MediaUploaderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const { toast } = useToast();

  const addMediaFromUrl = () => {
    if (!urlInput.trim()) {
      toast({
        title: "Error",
        description: "Masukkan URL media terlebih dahulu",
        variant: "destructive"
      });
      return;
    }

    // Simple URL validation and type detection
    const isVideo = urlInput.includes('.mp4') || urlInput.includes('.webm') || urlInput.includes('.ogg') || urlInput.includes('youtube') || urlInput.includes('vimeo');
    
    const newItem: MediaItem = {
      id: Date.now().toString(),
      url: urlInput,
      type: isVideo ? 'video' : 'image',
      name: nameInput || `Media ${mediaItems.length + 1}`
    };

    onMediaUpdate([...mediaItems, newItem]);
    setUrlInput('');
    setNameInput('');
    setIsOpen(false);
    
    toast({
      title: "Berhasil",
      description: `${isVideo ? 'Video' : 'Gambar'} berhasil ditambahkan`
    });
  };

  const removeMedia = (id: string) => {
    onMediaUpdate(mediaItems.filter(item => item.id !== id));
    toast({
      title: "Berhasil",
      description: "Media berhasil dihapus"
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const url = URL.createObjectURL(file);
    
    const newItem: MediaItem = {
      id: Date.now().toString(),
      url,
      type: isVideo ? 'video' : 'image',
      name: file.name
    };

    onMediaUpdate([...mediaItems, newItem]);
    toast({
      title: "Berhasil",
      description: `${isVideo ? 'Video' : 'Gambar'} berhasil ditambahkan`
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Media Slideshow</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Tambah Media
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Media Baru</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Upload File
                </label>
                <Input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="cursor-pointer"
                />
              </div>
              
              <div className="text-center text-muted-foreground">atau</div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  URL Media
                </label>
                <Input
                  placeholder="https://example.com/image.jpg"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Nama (Opsional)
                </label>
                <Input
                  placeholder="Nama media"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>
              
              <Button onClick={addMediaFromUrl} className="w-full">
                Tambah Media
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3">
        {mediaItems.map((item) => (
          <Card key={item.id} className="p-3 bg-gradient-card border-primary/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {item.type === 'video' ? (
                  <Video className="w-5 h-5 text-accent" />
                ) : (
                  <Image className="w-5 h-5 text-accent" />
                )}
                <div>
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.type === 'video' ? 'Video' : 'Gambar'}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeMedia(item.id)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
        
        {mediaItems.length === 0 && (
          <Card className="p-6 text-center bg-gradient-card border-primary/20">
            <p className="text-muted-foreground">Belum ada media yang ditambahkan</p>
            <p className="text-sm text-muted-foreground mt-1">
              Klik "Tambah Media" untuk menambahkan gambar atau video
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};