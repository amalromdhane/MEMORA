import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  Headphones,
  Map,
  Sparkles,
} from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { RoomNavigator } from '../components/RoomNavigator'
import type { Exhibition } from '../types/api'

const GUIDED_CIRCUITS = [
  {
    id: 'circuit-history',
    tag: 'Circuit A • 10 min',
    title: 'Mémoire des Inventions (2006–2038)',
    description:
      'Traversez l’Aile Ouest pour comprendre comment le droit à la réparation et la sobriété ont transformé les objets du quotidien.',
    startRoute: '/museum',
  },
  {
    id: 'circuit-truth',
    tag: 'Circuit B • 12 min',
    title: 'Vérité, Provenance & Esprit Critique',
    description:
      'Consultez le bureau du guide IMPACT AI puis menez l’enquête dans le Cabinet des Preuves « Humain ou IA ? ».',
    startRoute: '/detective',
  },
  {
    id: 'circuit-action',
    tag: 'Circuit C • 12 min',
    title: 'Inclusion & Cap sur Horizon 2046',
    description:
      'Relevez le défi Break the Barriers, explorez la Galerie Sport Circulaire et terminez sous la Coupole Horizon 2046.',
    startRoute: '/barriers',
  },
]

export function ReceptionHallPage() {
  const { passport } = usePassport()
  const { visitedRoomIds, setFloorPlanOpen, playAudio, setActiveTourId } = useMuseumExperience()
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([])
  const hallMeta = MUSEUM_ROOMS[1]

  useEffect(() => {
    museumApi
      .getExhibitions({ page: 1, page_size: 4 })
      .then((res) => setExhibitions(res.items))
      .catch(() => setExhibitions([]))
  }, [])

  const wingRooms = MUSEUM_ROOMS.filter((r) => r.id !== 'entrance' && r.id !== 'hall')

  return (
    <div className="space-y-10">
      {/* Rotunda Reception Hero */}
      <section className="museum-frame overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-6 relative min-h-[280px]">
          <img
            src="/images/museum-rotunda.jpg"
            alt="Rotonde centrale d'accueil du Musée HUMANITY 2046"
            className="w-full h-full object-cover"
          />
          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#2B2118]/80 text-[#FAF7F0] text-[11px] font-mono uppercase tracking-wider">
            Hall 00 • Rotonde Centrale
          </span>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5 bg-[#FFFDF8]">
          <div className="space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#9E7334] font-bold">
              Bureau d&apos;Accueil &amp; Orientation
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#2B2118]">
              Bienvenue dans le Grand Hall
            </h1>
            <p className="text-sm text-[#615244] leading-relaxed">
              Vous êtes au cœur du musée. Depuis cette rotonde, toutes les salles rayonnent autour
              de vous : galeries historiques et prospectives, cabinet d&apos;enquête, pavillon
              interactif et coupole finale 2046.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFloorPlanOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#9E7334] text-white text-sm font-semibold hover:bg-[#7C5824] transition-colors"
            >
              <Map className="w-4 h-4" /> Ouvrir le Plan du Musée
            </button>

            <button
              type="button"
              onClick={() => playAudio(hallMeta.audioTrack)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EFE6D5] text-[#2B2118] text-sm font-semibold hover:bg-[#E4D7C0] transition-colors"
            >
              <Headphones className="w-4 h-4 text-[#2E5A50]" /> Audio d&apos;orientation
            </button>
          </div>

          <div className="pt-3 border-t border-[#EFE6D5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#615244]">
            <span>
              Votre Passeport :{' '}
              <strong className="text-[#2B2118]">
                {passport ? `${passport.visitor_code} (${passport.rank_title})` : 'Visite libre'}
              </strong>
            </span>
            <Link
              to="/impact-ai"
              className="inline-flex items-center gap-1 font-semibold text-[#2B466B] hover:underline"
            >
              <Bot className="w-3.5 h-3.5" /> Parler au Guide IMPACT AI
            </Link>
          </div>
        </div>
      </section>

      {/* Guided Tours Desk */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#2E5A50] font-bold">
              Départs de Visites
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#2B2118]">
              Parcours guidés recommandés
            </h2>
          </div>
          <Compass className="w-6 h-6 text-[#9E7334]" />
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {GUIDED_CIRCUITS.map((c) => (
            <Link
              key={c.id}
              to={c.startRoute}
              onClick={() => setActiveTourId(c.id)}
              className="museum-plaque p-6 hover:border-[#9E7334] transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase text-[#9E7334]">
                  {c.tag}
                </span>
                <h3 className="text-xl font-display font-bold text-[#2B2118] group-hover:text-[#9E7334] transition-colors">
                  {c.title}
                </h3>
                <p className="text-sm text-[#615244] leading-relaxed">{c.description}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E5A50]">
                Suivre ce guide <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Visual Directory of Museum Wings */}
      <section className="space-y-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#9E7334] font-bold">
            Les Ailes du Bâtiment
          </span>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#2B2118]">
            Choisir une salle à visiter
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {wingRooms.map((room) => {
            const visited = visitedRoomIds.includes(room.id)
            return (
              <Link
                key={room.id}
                to={room.route}
                className="gallery-card overflow-hidden group hover:border-[#9E7334] transition-all flex flex-col"
              >
                <div className="relative h-44 overflow-hidden bg-[#EFE6D5]">
                  <img
                    src={room.image}
                    alt={room.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-[#FFFDF8]/95 border border-[#D8CBB4] font-mono text-[11px] font-bold text-[#7C5824]">
                    {room.code}
                  </span>
                  {visited && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2E5A50] text-white text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Visitée
                    </span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-[11px] font-mono text-[#615244]">{room.wing}</p>
                    <h3 className="text-xl font-display font-bold text-[#2B2118] mt-0.5 group-hover:text-[#9E7334] transition-colors">
                      {room.title}
                    </h3>
                    <p className="text-xs text-[#615244] mt-1">{room.subtitle}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7334]">
                    Franchir la porte <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Current Museum Exhibitions Noticeboard */}
      {exhibitions.length > 0 && (
        <section className="museum-plaque p-6 sm:p-8 bg-[#EFE6D5]/55 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#9E7334]" />
            <h2 className="text-2xl font-display font-bold text-[#2B2118]">
              À l&apos;affiche dans l&apos;Aile Ouest
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {exhibitions.map((ex) => (
              <Link
                key={ex.id}
                to={`/museum?exhibition=${ex.id}`}
                className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D8CBB4] hover:border-[#9E7334] space-y-1.5 transition-colors"
              >
                <span className="font-mono text-[10px] font-bold text-[#2E5A50] uppercase">
                  {ex.location_wing}
                </span>
                <h3 className="font-display font-bold text-lg text-[#2B2118] leading-snug">
                  {ex.title}
                </h3>
                <p className="text-xs text-[#615244]">{ex.year_start}–{ex.year_end}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <RoomNavigator currentRoomId="hall" />
    </div>
  )
}
