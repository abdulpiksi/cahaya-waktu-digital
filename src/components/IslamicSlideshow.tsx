import { useState, useEffect } from 'react';
import mosqueImage from '@/assets/mosque-sunset.jpg';

interface SlideshowProps {
  images?: string[];
  interval?: number;
  isActive?: boolean;
}

export const IslamicSlideshow = ({ 
  images = [mosqueImage], 
  interval = 10000, 
  isActive = true 
}: SlideshowProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [fadeClass, setFadeClass] = useState('opacity-100');

  useEffect(() => {
    if (!isActive || images.length <= 1) return;

    const timer = setInterval(() => {
      setFadeClass('opacity-0');
      
      setTimeout(() => {
        setCurrentImageIndex((prevIndex) => 
          (prevIndex + 1) % images.length
        );
        setFadeClass('opacity-100');
      }, 500);
    }, interval);

    return () => clearInterval(timer);
  }, [images.length, interval, isActive]);

  if (!isActive) return null;

  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg shadow-glow">
      <div 
        className={`absolute inset-0 transition-opacity duration-500 ${fadeClass}`}
        style={{
          backgroundImage: `url(${images[currentImageIndex]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-earth-dark/70 via-transparent to-transparent" />
      
      {/* Islamic Pattern Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      
      {/* Slide Indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {images.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentImageIndex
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