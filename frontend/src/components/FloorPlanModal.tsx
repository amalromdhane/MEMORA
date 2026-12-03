import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, Compass, MapPin, X } from 'lucide-react'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'

export function FloorPlanModal() {
  const { floorPlanOpen, setFloorPlanOpen, visitedRoomIds } = useMuseumExperience()
  const location = useLocation()

  if (!floorPlanOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="floor-plan-title"
      className="fixed inset-0 z-50 bg-[#2B2118]/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FAF7F0] border-2 border-[#D8CBB4] rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#D8CBB4] pb-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#9E7334] font-semibold">
              Plan Architectural du Musée
            </span>
            <h2 id="floor-plan-title" className="text-3xl font-display font-bold text-[#2B2118] mt-1">
              Plan des Salles — HUMANITY 2046
            </h2>
            <p className="text-sm text-[#615244] mt-1">
              Repérez votre position actuelle et déplacez-vous librement entre les ailes du musée.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFloorPlanOpen(false)}
            aria-label="Fermer le plan du musée"
            className="p-2 rounded-xl bg-[#EFE6D5] hover:bg-[#E4D7C0] text-[#2B2118]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Architectural Wing Diagram */}
        <div className="grid md:grid-cols-3 gap-4">
          {MUSEUM_ROOMS.map((room) => {
            const isCurrent = location.pathname === room.route
            const isVisited = visitedRoomIds.includes(room.id)
            return (
              <Link
                key={room.id}
                to={room.route}
                onClick={() => setFloorPlanOpen(false)}
                className={`group rounded-2xl border-2 p-4 transition-all flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'bg-[#FFFDF8] border-[#9E7334] shadow-plaque ring-2 ring-[#9E7334]/20'
                    : 'bg-[#FFFDF8]/85 border-[#D8CBB4] hover:border-[#9E7334] hover:bg-[#FFFDF8]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#EFE6D5] text-[#7C5824] font-bold">
                      {room.code}
                    </span>
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1 text-[#9E7334] font-bold">
                        <MapPin className="w-3.5 h-3.5" /> Vous êtes ici
                      </span>
                    ) : isVisited ? (
                      <span className="inline-flex items-center gap-1 text-[#2E5A50] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Visitée
                      </span>
                    ) : (
                      <span className="text-[#615244]">À découvrir</span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-lg text-[#2B2118] group-hover:text-[#9E7334] transition-colors">
                    {room.title}
                  </h3>
                  <p className="text-xs text-[#615244]">{room.subtitle}</p>
                </div>

                <div className="pt-2 border-t border-[#EFE6D5] flex items-center justify-between text-[11px] font-mono text-[#615244]">
                  <span>{room.wing}</span>
                  <span className="text-[#9E7334] font-semibold group-hover:translate-x-0.5 transition-transform">
                    Entrer →
                  </span>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#615244]">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-[#9E7334]" />
            Salles explorées : <strong className="font-mono text-[#2B2118]">{visitedRoomIds.length} / {MUSEUM_ROOMS.length}</strong>
          </span>
          <Link
            to="/passport"
            onClick={() => setFloorPlanOpen(false)}
            className="font-semibold text-[#2E5A50] hover:underline"
          >
            Ouvrir mon Carnet &amp; Passeport →
          </Link>
        </div>
      </div>
    </div>
  )
}
