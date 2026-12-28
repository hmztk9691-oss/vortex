'use client';

import { useState } from 'react';

type Props = {
  src: string;
  alt: string;
  fit?: 'cover' | 'contain';
};

export function GameCardImage({ src, alt, fit = 'cover' }: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <img
      src={src}
      alt={alt}
      className={`absolute inset-0 h-full w-full transition-transform duration-200 group-hover:scale-[1.02] ${fit === 'contain' ? 'object-contain p-3' : 'object-cover'}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
