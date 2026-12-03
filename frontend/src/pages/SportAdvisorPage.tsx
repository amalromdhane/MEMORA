import { useState, type FormEvent } from 'react'
import {
  Bike,
  CheckCircle2,
  Footprints,
  Headphones,
  Leaf,
  Recycle,
  Ruler,
  Wrench,
} from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { GRAVEL_BIKE_HOTSPOTS, SOCKS_HOTSPOTS } from '../data/exhibitVisuals'
import { HotspotImage } from '../components/HotspotImage'
import { RoomNavigator } from '../components/RoomNavigator'
import type {
  SkillLevel,
  SportProductCategory,
  SportRecommendation,
} from '../types/api'

const USAGE_OPTIONS: Record<SportProductCategory, { value: string; label: string }[]> = {
  gravel_bicycle: [
    { value: 'bikepacking', label: 'Bikepacking & voyage' },
    { value: 'mixed_terrain', label: 'Chemins mixtes & gravier' },
    { value: 'daily_commute', label: 'Vélotaf quotidien' },
    { value: 'long_distance_trail', label: 'Longue distance' },
  ],
  sports_socks: [
    { value: 'long_distance_trail', label: 'Trail longue distance' },
    { value: 'running', label: 'Course à pied' },
    { value: 'gravel_cycling', label: 'Gravel / Cyclisme' },
    { value: 'daily_commute', label: 'Quotidien & salle' },
  ],
}

export function SportAdvisorPage() {
  const { visitorCode, refreshPassport } = usePassport()
  const { playAudio } = useMuseumExperience()
  const roomMeta = MUSEUM_ROOMS.find((r) => r.id === 'sport')!

  const [category, setCategory] = useState<SportProductCategory>('gravel_bicycle')
  const [usage, setUsage] = useState('bikepacking')
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('intermediate')
  const [size, setSize] = useState('M')
  const [riderHeight, setRiderHeight] = useState(176)
  const [priority, setPriority] = useState<'durability' | 'repairability' | 'low_carbon'>(
    'repairability',
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recommendations, setRecommendations] = useState<SportRecommendation[]>([])

  const switchCategory = (next: SportProductCategory) => {
    setCategory(next)
    setRecommendations([])
    if (next === 'gravel_bicycle') {
      setUsage('bikepacking')
      setSize('M')
    } else {
      setUsage('long_distance_trail')
      setSize('39-42')
    }
  }

  const handleRecommend = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await museumApi.recommendSport({
        category,
        usage,
        skill_level: skillLevel,
        size,
        rider_height_cm: category === 'gravel_bicycle' ? riderHeight : null,
        priority,
        limit: 3,
        visitor_code: visitorCode,
      })
      setRecommendations(res.recommendations)
      if (visitorCode) void refreshPassport()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du calcul des recommandations.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Exhibition Header */}
      <section className="museum-frame p-6 sm:p-8 bg-gradient-to-br from-[#FFFDF8] to-[#EFE6D5]/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-widest text-[#9E7334] font-bold">
            Salle V • Galerie Innovation Decathlon &amp; Mobilité Circulaire
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#2B2118]">
            Exposition Sport Circulaire &amp; Conseiller 2046
          </h1>
          <p className="text-sm text-[#615244] leading-relaxed">
            Inspectez les prototypes exposés (vélo Gravel en acier chromoly et chaussettes en
            mérinos recyclé), puis configurez l&apos;équipement adapté à votre pratique et à sa
            seconde vie.
          </p>
        </div>

        <button
          type="button"
          onClick={() => playAudio(roomMeta.audioTrack)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#D8CBB4] text-xs font-semibold text-[#2B2118] hover:border-[#2E5A50] self-start"
        >
          <Headphones className="w-4 h-4 text-[#2E5A50]" /> Audio de la galerie
        </button>
      </section>

      {/* Interactive Prototype Vitrine with Clickable Hotspots */}
      <section className="museum-frame p-6 sm:p-8 space-y-5">
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => switchCategory('gravel_bicycle')}
            className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
              category === 'gravel_bicycle'
                ? 'bg-[#E4EFEA] border-[#2E5A50] shadow-sm'
                : 'bg-[#FAF7F0] border-[#D8CBB4] hover:border-[#9E7334]'
            }`}
          >
            <Bike className="w-6 h-6 text-[#2E5A50] shrink-0" />
            <div>
              <p className="font-display font-bold text-lg text-[#2B2118]">
                Vitrine A : Vélo Gravel 2046
              </p>
              <p className="text-xs text-[#615244]">Cadres chromoly réparables, taille, entretien</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => switchCategory('sports_socks')}
            className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
              category === 'sports_socks'
                ? 'bg-[#E8EEF5] border-[#2B466B] shadow-sm'
                : 'bg-[#FAF7F0] border-[#D8CBB4] hover:border-[#9E7334]'
            }`}
          >
            <Footprints className="w-6 h-6 text-[#2B466B] shrink-0" />
            <div>
              <p className="font-display font-bold text-lg text-[#2B2118]">
                Vitrine B : Chaussettes Circulaires
              </p>
              <p className="text-xs text-[#615244]">Mérinos recyclé, lavage doux, reprisage</p>
            </div>
          </button>
        </div>

        <HotspotImage
          src={
            category === 'gravel_bicycle'
              ? '/images/artifact-gravel-bike.jpg'
              : '/images/artifact-sport-socks.jpg'
          }
          alt={
            category === 'gravel_bicycle'
              ? 'Vélo Gravel en acier chromoly exposé sur socle de musée'
              : 'Chaussettes techniques circulaires exposées avec pelotes de laine et champignon à repriser'
          }
          caption="Cliquez sur les pastilles numérotées de la photographie pour examiner l'éco-conception de l'objet exposé."
          hotspots={category === 'gravel_bicycle' ? GRAVEL_BIKE_HOTSPOTS : SOCKS_HOTSPOTS}
        />

        {/* Dynamic Configurator */}
        <form onSubmit={handleRecommend} className="pt-4 border-t border-[#D8CBB4] space-y-5">
          <h2 className="font-display font-bold text-2xl text-[#2B2118]">
            Configurer votre équipement sur mesure
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#2B2118]">Usage principal</span>
              <select
                value={usage}
                onChange={(e) => setUsage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
              >
                {USAGE_OPTIONS[category].map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#2B2118]">Niveau</span>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
              >
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
              </select>
            </label>

            {category === 'gravel_bicycle' ? (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#2B2118]">
                  Taille cycliste : <strong className="font-mono">{riderHeight} cm</strong>
                </span>
                <input
                  type="range"
                  min={150}
                  max={200}
                  value={riderHeight}
                  onChange={(e) => setRiderHeight(Number(e.target.value))}
                  className="w-full accent-[#2E5A50] mt-2"
                />
              </label>
            ) : (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#2B2118]">Pointure EU</span>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
                >
                  <option value="35-38">35-38</option>
                  <option value="39-42">39-42</option>
                  <option value="43-46">43-46</option>
                  <option value="47-49">47-49</option>
                </select>
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#2B2118]">Priorité circulaire</span>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as 'durability' | 'repairability' | 'low_carbon')
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
              >
                <option value="repairability">Réparabilité maximale</option>
                <option value="durability">Durabilité</option>
                <option value="low_carbon">Empreinte carbone minimale</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-[#2E5A50] text-white font-semibold hover:bg-[#23473F] shadow-glowTeal transition-all"
          >
            {loading ? 'Calcul en cours...' : 'Générer ma fiche de conseil'}
          </button>
        </form>
      </section>

      {error && (
        <div className="rounded-2xl bg-[#F6E5E1] border border-[#8E3E2E]/30 p-4 text-sm text-[#8E3E2E]">
          {error}
        </div>
      )}

      {/* Tailored Product Placards */}
      <div className="space-y-6">
        {recommendations.map((rec, index) => (
          <article key={rec.product.id} className="museum-frame p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE6D5] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E4EFEA] text-[#2E5A50]">
                    #{index + 1} • Pertinence {rec.match_score}%
                  </span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#EFE6D5] text-[#615244]">
                    {rec.product.price_eur} € • {rec.product.carbon_footprint_kg} kg CO2e
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#2B2118]">
                  {rec.product.name}
                </h3>
                <p className="text-sm text-[#615244]">{rec.product.tagline}</p>
              </div>

              <div className="text-right px-4 py-2.5 rounded-2xl bg-[#E4EFEA] border border-[#B8D4C9]">
                <p className="text-[11px] font-mono uppercase text-[#2E5A50] font-semibold">
                  Indice Réparabilité
                </p>
                <p className="text-2xl font-mono font-bold text-[#2E5A50]">
                  {rec.product.repairability_score}/10
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#E8EEF5] border border-[#C0CEDF] space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#2B466B]">
                  <Ruler className="w-3.5 h-3.5" /> Taille : {rec.recommended_size}
                </p>
                <p className="text-xs text-[#2B2118] leading-relaxed">{rec.size_guidance}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#E4EFEA] border border-[#B8D4C9] space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#2E5A50]">
                  <Leaf className="w-3.5 h-3.5" /> Usage &amp; Niveau
                </p>
                <p className="text-xs text-[#2B2118] leading-relaxed">{rec.usage_reasoning}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#F4EBD9] border border-[#D8CBB4] space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#7C5824]">
                  <Wrench className="w-3.5 h-3.5" /> Réparabilité
                </p>
                <p className="text-xs text-[#2B2118] leading-relaxed">{rec.repairability_summary}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h4 className="font-display font-bold text-lg text-[#2B2118]">
                  Entretien recommandé
                </h4>
                <ul className="space-y-1.5">
                  {rec.maintenance_advice.map((tip) => (
                    <li key={tip} className="flex items-start gap-2 text-xs sm:text-sm text-[#615244]">
                      <CheckCircle2 className="w-4 h-4 text-[#2E5A50] shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-display font-bold text-lg text-[#2B2118] flex items-center gap-1.5">
                  <Recycle className="w-4 h-4 text-[#2B466B]" /> Filières de Seconde Vie
                </h4>
                <ul className="space-y-1.5">
                  {rec.second_life_advice.map((opt) => (
                    <li key={opt} className="flex items-start gap-2 text-xs sm:text-sm text-[#615244]">
                      <Recycle className="w-4 h-4 text-[#2B466B] shrink-0 mt-0.5" />
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>

      <RoomNavigator currentRoomId="sport" />
    </div>
  )
}
