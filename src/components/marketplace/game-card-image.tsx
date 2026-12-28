'use client';

import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

type Props = {
  src: string;
  alt: string;
  fit?: 'cover' | 'contain';
};

function initials(value: string) {
  const words = value.trim().split(/\\s+/).filter(Boolean);
  if (words.length > 1) return words.slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  return (words[0] ?? 'VG').slice(0, 2).toUpperCase();
}

export function GameCardImage({ src, alt, fit = 'cover' }: Props) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 z-[1] flex items-center justify-center bg-vortex-black-3">
        <div className="flex flex-col items-center gap-2">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-vortex-border-strong bg-vortex-black-2 font-display text-xl font-black text-vortex-yellow">
            {initials(alt)}
          </span>
          <Gamepad2 className="h-4 w-4 text-vortex-muted" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`absolute inset-0 z-[1] h-full w-full transition-transform duration-200 group-hover:scale-[1.025] ${fit === 'contain' ? 'object-contain p-4 sm:p-5' : 'object-cover'}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}