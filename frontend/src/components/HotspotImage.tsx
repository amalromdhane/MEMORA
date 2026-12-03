import { useState } from 'react'
import { Info } from 'lucide-react'
import type { ImageHotspot } from '../data/exhibitVisuals'

interface HotspotImageProps {
  src: string
  alt: string
  caption?: string
  hotspots?: ImageHotspot[]
  aspectClass?: string
}

export function HotspotImage({
  src,
  alt,
  caption,
  hotspots = [],
  aspectClass = 'aspect-[16/10]',
}: HotspotImageProps) {
  const [activeId, setActiveId] = useState<string | null>(hotspots[0]?.id ?? null)
  const activeHotspot = hotspots.find((h) => h.id === activeId) ?? null

  return (
    <figure className="space-y-2.5">
      <div className={`relative overflow-hidden rounded-2xl border-2 border-[#D8CBB4] bg-[#EFE6D5] ${aspectClass}`}>
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {hotspots.map((spot, idx) => {
          const isActive = spot.id === activeId
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveId(isActive ? null : spot.id)}
              aria-label={`Point d'inspection ${idx + 1} : ${spot.title}`}
              aria-expanded={isActive}
              style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-mono text-xs font-bold flex items-center justify-center border-2 transition-all shadow-lg ${
                isActive
                  ? 'bg-[#9E7334] text-white border-[#FFFDF8] scale-110 ring-4 ring-[#9E7334]/35'
                  : 'bg-[#FFFDF8]/95 text-[#2B2118] border-[#9E7334] hover:scale-110'
              }`}
            >
              {idx + 1}
            </button>
          )
        })}
      </div>

      {activeHotspot && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#9E7334] shrink-0 mt-0.5" />
          <div>
            <p className="font-display font-bold text-base text-[#2B2118] leading-snug">
              {activeHotspot.title}
            </p>
            <p className="text-xs text-[#615244] mt-0.5 leading-relaxed">{activeHotspot.detail}</p>
          </div>
        </div>
      )}

      {caption && (
        <figcaption className="text-[11px] font-mono text-[#615244] italic px-1">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
