import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  showBlurEffect?: boolean;
  priority?: boolean;
  sizes?: string;
  onLoad?: () => void;
}

/**
 * Production-ready responsive image component with blur-up effect
 * Optimizes image delivery for mobile, tablet, and desktop screens
 * Inspired by Myntra & Nykaa's image optimization strategies
 */
const ResponsiveImage = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = '',
  showBlurEffect = true,
  priority = false,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  onLoad,
}: ResponsiveImageProps) => {
  const [isLoaded, setIsLoaded] = useState(priority);
  const [blurHash, setBlurHash] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;

    const img = new Image();
    img.src = src;
    img.onload = () => {
      setIsLoaded(true);
      onLoad?.();
    };
    img.onerror = () => {
      setIsLoaded(true); // Still mark as loaded to avoid blocking
    };

    // For real production, consider using blurhash library
    // For now, use a simple base64 blur placeholder
    if (showBlurEffect) {
      setBlurHash(
        'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"%3E%3Cfilter id="b"%3E%3CfeGaussianBlur stdDeviation="20"/%3E%3C/filter%3E%3Crect fill="%23f5f5f5" width="400" height="500"/%3E%3C/svg%3E'
      );
    }
  }, [src, priority, showBlurEffect, onLoad]);

  return (
    <div className={cn('relative overflow-hidden', containerClassName)}>
      {/* Blur placeholder - shown while loading */}
      {!isLoaded && blurHash && (
        <img
          src={blurHash}
          alt=""
          aria-hidden="true"
          className={cn(className, 'animate-pulse')}
        />
      )}

      {/* Main image */}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        className={cn(
          className,
          'transition-opacity duration-300',
          isLoaded ? 'opacity-100' : 'opacity-0'
        )}
        onLoad={() => {
          setIsLoaded(true);
          onLoad?.();
        }}
        sizes={sizes}
      />

      {/* Loading skeleton fallback */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
      )}
    </div>
  );
};

export default ResponsiveImage;
