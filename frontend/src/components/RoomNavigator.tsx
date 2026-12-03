import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Map } from 'lucide-react'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'

export function RoomNavigator({ currentRoomId }: { currentRoomId: string }) {
  const { setFloorPlanOpen } = useMuseumExperience()
  const idx = MUSEUM_ROOMS.findIndex((r) => r.id === currentRoomId)
  const prevRoom = idx > 0 ? MUSEUM_ROOMS[idx - 1] : null
  const nextRoom = idx >= 0 && idx < MUSEUM_ROOMS.length - 1 ? MUSEUM_ROOMS[idx + 1] : null

  return (
    <nav
      aria-label="Circulation entre les salles du musée"
      className="museum-plaque p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 no-print"
    >
      {prevRoom ? (
        <Link
          to={prevRoom.route}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] hover:border-[#9E7334] text-left transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-[#9E7334] shrink-0" />
          <div>
            <span className="block text-[10px] font-mono uppercase text-[#615244]">
              Salle précédente • {prevRoom.code}
            </span>
            <span className="font-display font-bold text-sm text-[#2B2118]">{prevRoom.title}</span>
          </div>
        </Link>
      ) : (
        <div />
      )}

      <button
        type="button"
        onClick={() => setFloorPlanOpen(true)}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFE6D5] hover:bg-[#E4D7C0] text-xs font-mono font-bold uppercase tracking-wider text-[#7C5824] transition-colors"
      >
        <Map className="w-4 h-4" /> Plan des Salles
      </button>

      {nextRoom ? (
        <Link
          to={nextRoom.route}
          className="inline-flex items-center justify-end gap-2.5 px-4 py-2.5 rounded-xl bg-[#2E5A50] hover:bg-[#23473F] text-white text-right transition-colors"
        >
          <div>
            <span className="block text-[10px] font-mono uppercase text-[#D8EBE6]">
              Salle suivante • {nextRoom.code}
            </span>
            <span className="font-display font-bold text-sm">{nextRoom.title}</span>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      ) : (
        <Link
          to="/passport"
          className="inline-flex items-center justify-end gap-2.5 px-4 py-2.5 rounded-xl bg-[#9E7334] hover:bg-[#7C5824] text-white text-right transition-colors"
        >
          <div>
            <span className="block text-[10px] font-mono uppercase text-[#F4EBD9]">
              Fin du parcours
            </span>
            <span className="font-display font-bold text-sm">Mon Carnet &amp; Passeport</span>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      )}
    </nav>
  )
}
