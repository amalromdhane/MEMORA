import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Filter,
  Globe2,
  Headphones,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { CATEGORY_VISUALS, getVisualForInnovation } from '../data/exhibitVisuals'
import { HotspotImage } from '../components/HotspotImage'
import { RoomNavigator } from '../components/RoomNavigator'
import type { Category, Exhibition, Innovation, TimelineEra } from '../types/api'

export function MuseumPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { visitorCode, recordModuleActivity, createPassport } = usePassport()
  const {
    toggleSaveArtifact,
    isArtifactSaved,
    playAudio,
  } = useMuseumExperience()

  const [viewMode, setViewMode] = useState<'gallery' | 'timeline'>('gallery')
  const [categories, setCategories] = useState<Category[]>([])
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const [innovations, setInnovations] = useState<Innovation[]>([])
  const [timeline, setTimeline] = useState<TimelineEra[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || '',
  )
  const [selectedExhibition, setSelectedExhibition] = useState<string>(
    searchParams.get('exhibition') || '',
  )
  const [searchText, setSearchText] = useState('')
  const [trlMin, setTrlMin] = useState<number>(1)
  const [activeArtifact, setActiveArtifact] = useState<Innovation | null>(null)
  const [visitedIds, setVisitedIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    Promise.all([museumApi.getCategories(), museumApi.getExhibitions({ page_size: 20 })])
      .then(([cats, exs]) => {
        setCategories(cats)
        setExhibitions(exs.items)
      })
      .catch(() => {
        setError('Impossible de charger les salles du musée.')
      })
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    if (viewMode === 'gallery') {
      museumApi
        .getInnovations({
          category_slug: selectedCategory || undefined,
          exhibition_id: selectedExhibition ? Number(selectedExhibition) : undefined,
          trl_min: trlMin > 1 ? trlMin : undefined,
          search: searchText.trim() || undefined,
          page,
          page_size: 6,
        })
        .then((res) => {
          setInnovations(res.items)
          setTotal(res.total)
        })
        .catch(() => setError('Erreur lors du chargement des objets exposés.'))
        .finally(() => setLoading(false))
    } else {
      museumApi
        .getTimeline({
          category_slug: selectedCategory || undefined,
          exhibition_id: selectedExhibition ? Number(selectedExhibition) : undefined,
        })
        .then((eras) => setTimeline(eras))
        .catch(() => setError('Erreur lors du chargement de la frise chronologique.'))
        .finally(() => setLoading(false))
    }
  }, [viewMode, selectedCategory, selectedExhibition, trlMin, searchText, page])

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug)
    setPage(1)
    const next = new URLSearchParams(searchParams)
    if (slug) next.set('category', slug)
    else next.delete('category')
    setSearchParams(next, { replace: true })
  }

  const handleMarkVisited = async (innovation: Innovation) => {
    if (!visitorCode) {
      await createPassport('Visiteur 2046')
    }
    await recordModuleActivity({
      activity_type: 'innovation_explored',
      module: 'museum',
      reference_id: innovation.slug,
      title: `Observé : ${innovation.title}`,
      points_earned: 20,
    })
    setVisitedIds((prev) => new Set(prev).add(innovation.id))
  }

  const handleSaveToCollection = (inn: Innovation) => {
    const visual = getVisualForInnovation(inn.slug, inn.category_name)
    toggleSaveArtifact({
      id: `inn-${inn.id}`,
      title: inn.title,
      category: inn.category_name || 'Collection Permanente',
      year: `${inn.year_introduced} → ${inn.year_horizon}`,
      artifactCode: inn.artifact_code,
      image: visual.image,
      summary: inn.summary,
    })
  }

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory)
  const roomVisual = selectedCategory
    ? CATEGORY_VISUALS[selectedCategory] ?? {
        image: '/images/gallery-exhibits.jpg',
        caption: 'Galeries permanentes de l’Aile Ouest',
        hotspots: [],
      }
    : {
        image: '/images/gallery-exhibits.jpg',
        caption: 'Vitrines de l’Aile Ouest — Objets historiques & prototypes 2006–2046',
        hotspots: [],
      }

  const totalPages = Math.max(1, Math.ceil(total / 6))
  const galleryAudio = MUSEUM_ROOMS[2].audioTrack

  return (
    <div className="space-y-8">
      {/* Large Photographic Exhibition Introduction Banner */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#D8CBB4] shadow-gallery bg-[#2B2118]">
        <img
          src={roomVisual.image}
          alt={activeCategoryObj ? activeCategoryObj.name : 'Galeries des Réussites Humaines'}
          className="w-full h-64 sm:h-72 object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1711]/90 via-[#1F1711]/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4 text-[#FAF7F0]">
          <div className="space-y-1.5 max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#E8C88A] font-bold">
              Aile Ouest • {activeCategoryObj ? activeCategoryObj.name : 'Toutes les Salles Thématiques'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold">
              {activeCategoryObj ? activeCategoryObj.name : 'Galeries des Réussites (2006–2046)'}
            </h1>
            <p className="text-sm text-[#EFE6D5]">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'Chaque vitrine présente un objet ou une découverte ayant marqué le passage de la sobriété technique vers 2046.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => playAudio(galleryAudio)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F0]/95 text-[#2B2118] text-xs font-semibold hover:bg-white"
            >
              <Headphones className="w-4 h-4 text-[#2E5A50]" /> Audio de salle
            </button>
            <div className="inline-flex rounded-xl bg-[#FAF7F0]/95 p-1">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  viewMode === 'gallery' ? 'bg-[#9E7334] text-white' : 'text-[#2B2118]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> Vitrines
              </button>
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  viewMode === 'timeline' ? 'bg-[#2E5A50] text-white' : 'text-[#2B2118]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Frise
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Curator Room Controls */}
      <div className="museum-plaque p-5 space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="relative block lg:col-span-2">
            <span className="sr-only">Rechercher un objet exposé</span>
            <Search className="w-4 h-4 text-[#615244] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value)
                setPage(1)
              }}
              placeholder="Rechercher un artefact, une région, une invention..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm focus:bg-white focus:border-[#9E7334] outline-none"
            />
          </label>

          <select
            aria-label="Filtrer par exposition"
            value={selectedExhibition}
            onChange={(e) => {
              setSelectedExhibition(e.target.value)
              setPage(1)
            }}
            className="px-3.5 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm text-[#2B2118]"
          >
            <option value="">Toutes les expositions</option>
            {exhibitions.map((ex) => (
              <option key={ex.id} value={String(ex.id)}>
                {ex.title} ({ex.year_start}–{ex.year_end})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0]">
            <Filter className="w-4 h-4 text-[#9E7334] shrink-0" />
            <label htmlFor="trl-range" className="text-xs font-mono font-semibold text-[#2B2118] shrink-0">
              TRL ≥ {trlMin}
            </label>
            <input
              id="trl-range"
              type="range"
              min={1}
              max={9}
              value={trlMin}
              onChange={(e) => {
                setTrlMin(Number(e.target.value))
                setPage(1)
              }}
              className="w-full accent-[#9E7334]"
            />
          </div>
        </div>

        {/* Thematic Rooms Filter */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategoryChange('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              selectedCategory === ''
                ? 'bg-[#2B2118] text-[#FAF7F0] border-[#2B2118]'
                : 'bg-[#FFFDF8] text-[#2B2118] border-[#D8CBB4] hover:border-[#9E7334]'
            }`}
          >
            Toutes les salles
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#9E7334] text-white border-[#9E7334]'
                  : 'bg-[#FFFDF8] text-[#2B2118] border-[#D8CBB4] hover:border-[#9E7334]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-[#F6E5E1] border border-[#8E3E2E]/30 p-4 text-sm text-[#8E3E2E]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="museum-plaque p-6 h-80 animate-pulse bg-[#EFE6D5]/70" />
          ))}
        </div>
      ) : viewMode === 'gallery' ? (
        <>
          {innovations.length === 0 ? (
            <div className="museum-plaque p-10 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-[#9E7334] mx-auto" />
              <p className="font-display font-bold text-xl text-[#2B2118]">
                Aucun objet trouvé dans cette vitrine.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchText('')
                  setSelectedCategory('')
                  setSelectedExhibition('')
                  setTrlMin(1)
                }}
                className="text-sm font-semibold text-[#9E7334] underline"
              >
                Afficher toute la collection
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {innovations.map((inn) => {
                const visual = getVisualForInnovation(inn.slug, inn.category_name)
                const saved = isArtifactSaved(`inn-${inn.id}`)
                return (
                  <article
                    key={inn.id}
                    className="museum-frame overflow-hidden flex flex-col justify-between hover:border-[#9E7334] transition-all group"
                  >
                    <div>
                      {/* Exhibit Display Case Image */}
                      <div className="relative h-44 bg-[#EFE6D5] overflow-hidden border-b border-[#D8CBB4]">
                        <img
                          src={visual.image}
                          alt={inn.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <span className="absolute top-3 left-3 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded bg-[#FFFDF8]/95 border border-[#D8CBB4] text-[#7C5824]">
                          {inn.artifact_code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSaveToCollection(inn)}
                          aria-label={saved ? 'Retirer de ma collection' : 'Enregistrer dans ma collection'}
                          className={`absolute top-3 right-3 p-2 rounded-full border transition-colors ${
                            saved
                              ? 'bg-[#9E7334] text-white border-[#FFFDF8]'
                              : 'bg-[#FFFDF8]/95 text-[#2B2118] border-[#D8CBB4] hover:border-[#9E7334]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Museum Placard Content */}
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#615244]">
                          <span className="text-[#2E5A50] font-bold">
                            {inn.year_introduced} → {inn.year_horizon}
                          </span>
                          <span>Maturité TRL {inn.trl_level}/9</span>
                        </div>
                        <h2 className="text-xl font-display font-bold text-[#2B2118] leading-snug">
                          {inn.title}
                        </h2>
                        <p className="text-xs font-semibold text-[#9E7334]">
                          {inn.category_name} • {inn.exhibition_title}
                        </p>
                        <p className="text-sm text-[#615244] leading-relaxed line-clamp-3">
                          {inn.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-[#EFE6D5] flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-[#615244]">
                        <Globe2 className="w-3.5 h-3.5 text-[#9E7334]" /> {inn.origin_region}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveArtifact(inn)}
                        className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#2B2118] text-[#FAF7F0] hover:bg-[#9E7334] transition-colors"
                      >
                        Inspecter l&apos;objet
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 rounded-xl border border-[#D8CBB4] bg-[#FFFDF8] text-sm font-semibold disabled:opacity-40"
              >
                Précédent
              </button>
              <span className="text-sm font-mono text-[#615244]">
                Salle {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 rounded-xl border border-[#D8CBB4] bg-[#FFFDF8] text-sm font-semibold disabled:opacity-40"
              >
                Suivant
              </button>
            </div>
          )}
        </>
      ) : (
        /* Chronological Museum Gallery Timeline */
        <div className="space-y-8">
          {timeline.map((era) => (
            <section key={era.era_label} className="museum-frame p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#D8CBB4] pb-4">
                <div>
                  <span className="text-xs font-mono font-bold text-[#9E7334] uppercase">
                    Période {era.year_start} — {era.year_end}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#2B2118]">
                    {era.era_label}
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EFE6D5] text-xs font-mono font-semibold text-[#7C5824]">
                  {era.innovations.length} pièces
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {era.innovations.map((inn) => (
                  <button
                    key={inn.id}
                    type="button"
                    onClick={() => setActiveArtifact(inn)}
                    className="text-left p-4 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] hover:bg-[#FFFDF8] hover:border-[#9E7334] transition-all space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[#2E5A50]">
                        {inn.year_introduced} → {inn.year_horizon}
                      </span>
                      <span className="text-[#615244]">{inn.artifact_code}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#2B2118]">{inn.title}</h3>
                    <p className="text-xs text-[#615244] line-clamp-2">{inn.summary}</p>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Detailed Artifact Inspection View with Interactive Hotspots */}
      {activeArtifact && (() => {
        const visual = getVisualForInnovation(activeArtifact.slug, activeArtifact.category_name)
        const saved = isArtifactSaved(`inn-${activeArtifact.id}`)
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="artifact-modal-title"
            className="fixed inset-0 z-50 bg-[#2B2118]/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-[#FAF7F0] border-2 border-[#D8CBB4] rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#D8CBB4] pb-4">
                <div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#EFE6D5] text-[#7C5824]">
                    INVENTAIRE {activeArtifact.artifact_code} • HORIZON {activeArtifact.year_horizon}
                  </span>
                  <h2 id="artifact-modal-title" className="text-3xl font-display font-bold text-[#2B2118] mt-2">
                    {activeArtifact.title}
                  </h2>
                  <p className="text-sm text-[#2E5A50] font-semibold">
                    {activeArtifact.category_name} — {activeArtifact.exhibition_title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveArtifact(null)}
                  aria-label="Fermer la vitrine"
                  className="p-2 rounded-xl bg-[#EFE6D5] hover:bg-[#DFD2BC] text-[#2B2118]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <HotspotImage
                src={visual.image}
                alt={activeArtifact.title}
                caption={`Cliquez sur les points numérotés pour inspecter l'objet • ${visual.caption}`}
                hotspots={visual.hotspots}
              />

              <div className="museum-plaque p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase font-bold text-[#9E7334]">
                    Cartel d&apos;Exposition
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playAudio({
                        roomId: `artifact-${activeArtifact.id}`,
                        title: activeArtifact.title,
                        durationLabel: '0:25',
                        narration: `${activeArtifact.title}. ${activeArtifact.summary} Impact : ${activeArtifact.impact_description}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EFE6D5] text-xs font-semibold text-[#2B2118] hover:bg-[#DFD2BC]"
                  >
                    <Headphones className="w-3.5 h-3.5 text-[#2E5A50]" /> Écouter le cartel
                  </button>
                </div>
                <p className="text-[#2B2118] leading-relaxed">{activeArtifact.summary}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#E4EFEA] border border-[#B8D4C9] space-y-1">
                  <p className="text-xs font-mono uppercase font-bold text-[#2E5A50]">
                    Impact mesuré / projeté
                  </p>
                  <p className="text-sm text-[#2B2118]">{activeArtifact.impact_description}</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#E8EEF5] border border-[#C0CEDF] space-y-1">
                  <p className="text-xs font-mono uppercase font-bold text-[#2B466B]">
                    Vigilance éthique
                  </p>
                  <p className="text-sm text-[#2B2118]">{activeArtifact.ethical_considerations}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#D8CBB4]">
                <span className="text-xs text-[#615244]">
                  Origine : <strong>{activeArtifact.origin_region}</strong> • Introduit en{' '}
                  <strong>{activeArtifact.year_introduced}</strong>
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveToCollection(activeArtifact)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                      saved
                        ? 'bg-[#9E7334] text-white border-[#9E7334]'
                        : 'bg-[#FFFDF8] text-[#2B2118] border-[#D8CBB4] hover:border-[#9E7334]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                    {saved ? 'Dans ma collection' : 'Sauvegarder'}
                  </button>

                  <button
                    type="button"
                    disabled={visitedIds.has(activeArtifact.id)}
                    onClick={() => void handleMarkVisited(activeArtifact)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E5A50] text-white text-xs font-semibold hover:bg-[#23473F] disabled:opacity-75 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {visitedIds.has(activeArtifact.id)
                      ? 'Enregistré (+20 pts)'
                      : 'Marquer comme vu (+20 pts)'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      <RoomNavigator currentRoomId="galleries" />
    </div>
  )
}
