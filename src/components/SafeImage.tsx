import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-xs bg-light-surface-alt dark:bg-dark-surface-alt text-light-primary dark:text-dark-primary p-md text-center ${className}`}
      >
        <span className="material-symbols-outlined text-3xl" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
