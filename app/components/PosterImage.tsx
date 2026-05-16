'use client'

import { useEffect, useState } from 'react'

interface PosterImageProps {
  src: string
  alt: string
  className?: string
}

export default function PosterImage({ src, alt, className = '' }: PosterImageProps) {
  const hasValidSrc = Boolean(src && src !== 'N/A')
  const [showFallback, setShowFallback] = useState(!hasValidSrc)

  useEffect(() => {
    setShowFallback(!src || src === 'N/A')
  }, [src])

  if (showFallback) {
    return (
      <div
        className={`${className} bg-zinc-800 flex flex-col items-center justify-center gap-2 text-zinc-500`}
        aria-label={alt}
      >
        <span className="text-4xl" aria-hidden>
          🎬
        </span>
        <span className="text-xs font-medium px-2 text-center">Sin poster</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setShowFallback(true)}
    />
  )
}
