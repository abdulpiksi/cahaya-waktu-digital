import { useState, useEffect } from 'react';
import mosqueImage from '@/assets/mosque-sunset.jpg';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  name: string;
}

interface SlideshowProps {
  mediaItems?: MediaItem[];
  interval?: number;
  isActive?: boolean;
}

export const IslamicSlideshow = ({ 
  mediaItems = [{ id: '1', url: mosqueImage, type: 'image', name: 'Default' }], 
  interval = 10000, 
  isActive = true 
}: SlideshowProps) => {
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [fadeClass, setFadeClass] = useState('opacity-100');

  useEffect(() => {
    if (!isActive || mediaItems.length <= 1) return;

    const timer = setInterval(() => {
      setFadeClass('opacity-0');
      
      setTimeout(() => {
        setCurrentMediaIndex((prevIndex) => 
          (prevIndex + 1) % mediaItems.length
        );
        setFadeClass('opacity-100');
      }, 500);
    }, interval);

    return () => clearInterval(timer);
  }, [mediaItems.length, interval, isActive]);

  if (!isActive) return null;

  const currentMedia = mediaItems[currentMediaIndex];

  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg shadow-glow">
      {currentMedia.type === 'video' ? (
        <video
          key={currentMedia.id}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${fadeClass}`}
          autoPlay
          loop
          muted
          src={currentMedia.url}
        />
      ) : (
        <div 
          className={`absolute inset-0 transition-opacity duration-500 ${fadeClass}`}
          style={{
            backgroundImage: `url(${currentMedia.url})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        />
      )}
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-earth-dark/70 via-transparent to-transparent" />
      
      {/* Islamic Pattern Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      
      {/* Slide Indicators */}
      {mediaItems.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {mediaItems.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentMediaIndex
                  ? 'bg-accent shadow-gold'
                  : 'bg-foreground/30'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};