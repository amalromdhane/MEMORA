import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Headphones, Leaf, Sparkles } from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { CATEGORY_VISUALS } from '../data/exhibitVisuals'
import { HotspotImage } from '../components/HotspotImage'
import { RoomNavigator } from '../components/RoomNavigator'
import type { Innovation } from '../types/api'

export function Horizon2046Page() {
  const { playAudio } = useMuseumExperience()
  const roomMeta = MUSEUM_ROOMS.find((r) => r.id === 'horizon')!
  const [futureArtifacts, setFutureArtifacts] = useState<Innovation[]>([])

  useEffect(() => {
    museumApi
      .getInnovations({ min_year: 2039, max_year: 2046, page_size: 6 })
      .then((res) => setFutureArtifacts(res.items))
      .catch(() => setFutureArtifacts([]))
  }, [])

  const domeVisual = CATEGORY_VISUALS['ecological-transition']

  return (
    <div className="space-y-10">
      {/* Final Panoramic Dome */}
      <section className="museum-frame p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EFE6D5] pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-[#9E7334] font-bold">
              Coupole VI • Salle Finale de Contemplation
            </span>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-[#2B2118]">
              Imaginer l&apos;Humanité en 2046
            </h1>
            <p className="text-sm sm:text-base text-[#615244] leading-relaxed">
              Vous atteignez le dôme panoramique du musée. Vingt ans après 2026, les sociétés n&apos;ont
              pas résolu les crises par la fuite technologique, mais par la sobriété heureuse,
              l&apos;accessibilité et la coopération locale.
            </p>
          </div>
          <button
            type="button"
            onClick={() => playAudio(roomMeta.audioTrack)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFE6D5] text-xs font-semibold text-[#2B2118] hover:bg-[#DFD2BC] shrink-0 self-start"
          >
            <Headphones className="w-4 h-4 text-[#2E5A50]" /> Audio final ({roomMeta.audioTrack.durationLabel})
          </button>
        </div>

        <HotspotImage
          src="/images/horizon-2046-dome.jpg"
          alt="Maquette panoramique d'une ville écologique et solidaire de 2046 sous la coupole du musée"
          caption="Explorez les repères numérotés de la maquette Horizon 2046 au centre de la coupole."
          hotspots={domeVisual.hotspots}
          aspectClass="aspect-[16/9]"
        />
      </section>

      {/* Horizon 2039-2046 Artifacts */}
      {futureArtifacts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#9E7334]" />
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#2B2118]">
              Les grandes réussites exposées (2039–2046)
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {futureArtifacts.map((art) => (
              <article key={art.id} className="museum-plaque p-6 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#2E5A50] font-bold">Horizon {art.year_horizon}</span>
                  <span className="text-[#615244]">{art.artifact_code}</span>
                </div>
                <h3 className="text-xl font-display font-bold text-[#2B2118]">{art.title}</h3>
                <p className="text-sm text-[#615244] leading-relaxed">{art.summary}</p>
                <p className="text-xs text-[#2E5A50] font-medium pt-2 border-t border-[#EFE6D5]">
                  {art.impact_description}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Call to Action: Seal a Commitment before leaving */}
      <section className="museum-frame p-6 sm:p-10 bg-gradient-to-br from-[#F4EBD9] to-[#E4EFEA] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase font-bold text-[#2E5A50]">
            <Leaf className="w-4 h-4" /> De 2026 à 2046
          </span>
          <h2 className="text-3xl font-display font-bold text-[#2B2118]">
            Que rapportez-vous de ce voyage ?
          </h2>
          <p className="text-sm text-[#2B2118]/85 leading-relaxed">
            Avant de quitter le musée, ouvrez votre Carnet &amp; Passeport anonyme pour consulter
            vos objets sauvegardés et sceller au moins un engagement réel pour les mois à venir.
          </p>
        </div>

        <Link
          to="/passport"
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#9E7334] hover:bg-[#7C5824] text-white font-semibold shadow-lg transition-colors shrink-0"
        >
          <Award className="w-5 h-5" />
          Sceller mon engagement
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <RoomNavigator currentRoomId="horizon" />
    </div>
  )
}
