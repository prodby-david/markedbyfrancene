import { useImageLoaded } from '../../../shared/hooks/useImageLoaded';
import { cn } from '../../../shared/lib/cn';
import { Skeleton } from '../../../shared/ui/Skeleton';
import type { ShimmedImageProps } from '../types/adminNav.types';

export function ShimmedImage({
  src,
  alt,
  width,
  height,
  loading,
  className,
  containerClassName,
}: ShimmedImageProps) {
  const { isLoaded, handleLoad, imgRef } = useImageLoaded(src);

  return (
    <div className={cn('relative overflow-hidden bg-sand', containerClassName)}>
      {!isLoaded && (
        <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
      )}
      <img
        key={src}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        ref={imgRef}
        onLoad={handleLoad}
        onError={handleLoad}
        className={cn(
          'transition-opacity duration-200',
          isLoaded ? 'opacity-100' : 'opacity-0',
          className,
        )}
      />
    </div>
  );
}
