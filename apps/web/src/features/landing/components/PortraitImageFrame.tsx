import { useImageLoaded } from '../../../shared/hooks/useImageLoaded';
import { cn } from '../../../shared/lib/cn';
import { Skeleton } from '../../../shared/ui/Skeleton';
import type { PortraitImageFrameProps } from '../types/landing.types';

export function PortraitImageFrame({
  src,
  alt,
  containerClassName,
}: PortraitImageFrameProps) {
  const { isLoaded, handleLoad, imgRef } = useImageLoaded(src);

  return (
    <div
      className={cn(
        'relative aspect-[4/5] w-full overflow-hidden rounded-md',
        containerClassName,
      )}
    >
      {!isLoaded && (
        <Skeleton
          tone="dark"
          className="absolute inset-0 h-full w-full rounded-none"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={handleLoad}
        onError={handleLoad}
        className={cn(
          'h-full w-full object-cover object-top transition-opacity duration-300 motion-reduce:transition-none',
          isLoaded ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  );
}
