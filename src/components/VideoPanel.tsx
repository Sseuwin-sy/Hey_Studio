import { useState } from 'react'

interface VideoPanelProps {
  src: string
  title: string
  poster: string
  ratio: 'landscape' | 'portrait'
  missingMessage: string
}

export function VideoPanel({ src, title, poster, ratio, missingMessage }: VideoPanelProps) {
  const [failed, setFailed] = useState(false)

  return (
    <figure className={`video-panel ${ratio === 'portrait' ? 'video-panel--portrait' : ''}`}>
      <div className={`video-frame ${ratio === 'portrait' ? 'aspect-[9/16]' : 'aspect-video'}`}>
        {!failed ? (
          <video
            controls
            playsInline
            preload="metadata"
            poster={poster}
            aria-label={title}
            onError={() => setFailed(true)}
          >
            <source src={src} type="video/mp4" />
          </video>
        ) : (
          <div className="video-fallback" role="status">
            <span className="video-fallback__icon">▶</span>
            <p>{missingMessage}</p>
          </div>
        )}
      </div>
      <figcaption>
        <span>PLAYBACK / MP4</span>
        <strong>{title}</strong>
      </figcaption>
    </figure>
  )
}
