import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Accessibility,
  Award,
  Bookmark,
  Compass,
  Eye,
  Headphones,
  Landmark,
  Map,
  Menu,
  Pause,
  Play,
  Square,
  Type,
  X,
  Zap,
} from 'lucide-react'
import { useAccessibility } from '../context/AccessibilityContext'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { FloorPlanModal } from './FloorPlanModal'

const MUSEUM_WINGS_NAV = [
  { to: '/', label: 'Entrée' },
  { to: '/hall', label: 'Grand Hall' },
  { to: '/museum', label: 'Galeries' },
  { to: '/impact-ai', label: 'Guide IA' },
  { to: '/detective', label: 'Enquête IA' },
  { to: '/barriers', label: 'Pavillon Jeu' },
  { to: '/sport-advisor', label: 'Galerie Sport' },
  { to: '/horizon-2046', label: 'Coupole 2046' },
]

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  const location = useLocation()
  const a11y = useAccessibility()
  const { passport, backendOnline, createPassport, toastAchievement, dismissToast } = usePassport()
  const {
    visitedRoomIds,
    markRoomVisited,
    savedArtifacts,
    setFloorPlanOpen,
    activeAudio,
    isSpeaking,
    playAudio,
    stopAudio,
  } = useMuseumExperience()

  const currentRoom =
    MUSEUM_ROOMS.find((room) => room.route === location.pathname) ?? MUSEUM_ROOMS[0]

  useEffect(() => {
    markRoomVisited(currentRoom.id)
  }, [currentRoom.id, markRoomVisited])

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      {/* Classical Museum Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#D8CBB4] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9E7334] to-[#6E4D1F] flex items-center justify-center text-[#FAF7F0] shadow-plaque group-hover:scale-105 transition-transform">
              <Landmark className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display font-bold text-xl tracking-tight text-[#2B2118] block leading-none">
                HUMANITY <span className="text-[#9E7334]">2046</span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#615244]">
                Musée National Virtuel • 2006–2046
              </span>
            </div>
          </Link>

          {/* Wing Navigation */}
          <nav aria-label="Ailes du musée" className="hidden xl:flex items-center gap-0.5">
            {MUSEUM_WINGS_NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#EFE6D5] text-[#7C5824] border border-[#D8CBB4]'
                      : 'text-[#615244] hover:text-[#2B2118] hover:bg-[#EFE6D5]/60'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Museum Tools: Floor Plan, Audio Guide, Accessibility, Pass/Collection */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setFloorPlanOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#D8CBB4] text-xs font-semibold text-[#2B2118] hover:border-[#9E7334] transition-colors"
              title="Ouvrir le plan des salles"
            >
              <Map className="w-3.5 h-3.5 text-[#9E7334]" aria-hidden="true" />
              <span className="hidden md:inline">Plan</span>
            </button>

            <button
              type="button"
              onClick={() =>
                isSpeaking && activeAudio?.roomId === currentRoom.id
                  ? stopAudio()
                  : playAudio(currentRoom.audioTrack)
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                activeAudio?.roomId === currentRoom.id && isSpeaking
                  ? 'bg-[#2E5A50] border-[#2E5A50] text-white'
                  : 'bg-[#FFFDF8] border-[#D8CBB4] text-[#2B2118] hover:border-[#2E5A50]'
              }`}
              title="Audio-guide de cette salle"
            >
              <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Audio</span>
            </button>

            <button
              type="button"
              onClick={() => setA11yOpen((o) => !o)}
              aria-expanded={a11yOpen}
              aria-label="Options d'accessibilité"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                a11yOpen || a11y.highContrast || a11y.largeText || a11y.dyslexiaSpacing
                  ? 'bg-[#2B466B] border-[#2B466B] text-white'
                  : 'bg-[#FFFDF8] border-[#D8CBB4] text-[#615244] hover:text-[#2B2118]'
              }`}
            >
              <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {passport ? (
              <Link
                to="/passport"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EFE6D5] border border-[#C7B390] text-xs font-semibold text-[#2B2118] hover:bg-[#E6D9C2] transition-all"
              >
                <Bookmark className="w-3.5 h-3.5 text-[#9E7334]" aria-hidden="true" />
                <span className="font-mono font-bold text-[#7C5824]">{passport.total_points} pts</span>
                {savedArtifacts.length > 0 && (
                  <span className="hidden sm:inline font-mono text-[11px] text-[#2E5A50]">
                    • {savedArtifacts.length} fav.
                  </span>
                )}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => void createPassport('Visiteur 2046')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#9E7334] text-white text-xs font-semibold hover:bg-[#7C5824] shadow-sm transition-colors"
              >
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Billet Musée</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="xl:hidden p-2 rounded-xl border border-[#D8CBB4] bg-[#FFFDF8] text-[#2B2118]"
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Sub-bar: Museum Room Wayfinding Breadcrumb */}
        <div className="border-t border-[#E6DAC6] bg-[#EFE6D5]/65 px-4 sm:px-6 lg:px-8 py-1.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#615244]">
            <div className="flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#9E7334]" />
              <span className="font-bold text-[#7C5824]">{currentRoom.code}</span>
              <span>•</span>
              <span className="text-[#2B2118] font-semibold">{currentRoom.title}</span>
              <span className="hidden sm:inline text-[#615244]">({currentRoom.wing})</span>
            </div>
            <div className="flex items-center gap-3">
              <span>
                Salles parcourues :{' '}
                <strong className="text-[#2B2118]">
                  {visitedRoomIds.length}/{MUSEUM_ROOMS.length}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setFloorPlanOpen(true)}
                className="underline text-[#7C5824] hover:text-[#2B2118]"
              >
                Plan interactif
              </button>
            </div>
          </div>
        </div>

        {/* Accessibility Bar */}
        {a11yOpen && (
          <div
            role="region"
            aria-label="Barre d'accessibilité universelle"
            className="border-t border-[#D8CBB4] bg-[#FAF7F0] px-4 py-3"
          >
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#615244] mr-1">
                  Confort universel :
                </span>
                <button
                  type="button"
                  onClick={a11y.toggleLargeText}
                  aria-pressed={a11y.largeText}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    a11y.largeText
                      ? 'bg-[#2B466B] text-white border-[#2B466B]'
                      : 'bg-white text-[#2B2118] border-[#D8CBB4]'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" /> Texte agrandi
                </button>
                <button
                  type="button"
                  onClick={a11y.toggleHighContrast}
                  aria-pressed={a11y.highContrast}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    a11y.highContrast
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-[#2B2118] border-[#D8CBB4]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Contraste renforcé
                </button>
                <button
                  type="button"
                  onClick={a11y.toggleDyslexiaSpacing}
                  aria-pressed={a11y.dyslexiaSpacing}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    a11y.dyslexiaSpacing
                      ? 'bg-[#2E5A50] text-white border-[#2E5A50]'
                      : 'bg-white text-[#2B2118] border-[#D8CBB4]'
                  }`}
                >
                  Espacement lecture
                </button>
                <button
                  type="button"
                  onClick={a11y.toggleReducedMotion}
                  aria-pressed={a11y.reducedMotion}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    a11y.reducedMotion
                      ? 'bg-[#9E7334] text-white border-[#9E7334]'
                      : 'bg-white text-[#2B2118] border-[#D8CBB4]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" /> Réduire animations
                </button>
              </div>
              <button
                type="button"
                onClick={a11y.resetAll}
                className="text-xs font-semibold text-[#615244] hover:text-[#2B2118] underline"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Navigation mobile"
            className="xl:hidden border-t border-[#D8CBB4] bg-[#FAF7F0] px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {MUSEUM_WINGS_NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-xs font-semibold text-center ${
                    isActive
                      ? 'bg-[#9E7334] text-white'
                      : 'text-[#2B2118] bg-[#FFFDF8] border border-[#D8CBB4]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      {!backendOnline && (
        <div
          role="status"
          className="bg-[#F4EBD9] border-b border-[#D8CBB4] text-[#7C5824] text-xs px-4 py-2 text-center font-medium no-print"
        >
          Mode exposition hors-ligne : certaines collections dynamiques nécessitent le serveur FastAPI (<code className="font-mono">http://127.0.0.1:8000</code>).
        </div>
      )}

      {/* Handheld Museum Audio Guide Player */}
      {activeAudio && (
        <div
          role="region"
          aria-label="Lecteur Audio-Guide du Musée"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-40 museum-frame p-4 bg-[#FFFDF8]/95 backdrop-blur-md no-print"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#2E5A50] text-white flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-[#9E7334] font-bold">
                  Audio-Guide • {activeAudio.durationLabel}
                </p>
                <p className="font-display font-bold text-base text-[#2B2118] leading-tight">
                  {activeAudio.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => (isSpeaking ? stopAudio() : playAudio(activeAudio))}
                aria-label={isSpeaking ? 'Mettre en pause' : 'Lire'}
                className="p-1.5 rounded-lg bg-[#EFE6D5] text-[#2B2118] hover:bg-[#DFD2BC]"
              >
                {isSpeaking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={stopAudio}
                aria-label="Fermer l'audio-guide"
                className="p-1.5 rounded-lg bg-[#EFE6D5] text-[#2B2118] hover:bg-[#DFD2BC]"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <p className="text-xs text-[#615244] mt-2.5 leading-relaxed border-t border-[#EFE6D5] pt-2">
            {activeAudio.narration}
          </p>
        </div>
      )}

      {/* Achievement Toast */}
      {toastAchievement && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 max-w-sm museum-frame p-4 bg-gradient-to-br from-[#FFFDF8] to-[#F4EBD9] flex items-start gap-3 shadow-xl no-print"
        >
          <div className="w-10 h-10 rounded-xl bg-[#9E7334] text-white flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#7C5824] font-semibold">
              Sceau débloqué (+{toastAchievement.points_reward} pts)
            </p>
            <p className="font-display font-bold text-lg text-[#2B2118]">{toastAchievement.title}</p>
            <p className="text-xs text-[#615244] mt-0.5">{toastAchievement.description}</p>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            className="text-[#615244] hover:text-[#2B2118] p-1"
            aria-label="Fermer la notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <FloorPlanModal />

      <main id="main-content" key={location.pathname} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 room-transition">
        {children}
      </main>

      <footer className="border-t border-[#D8CBB4] bg-[#FAF7F0]/90 mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#615244]">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-base text-[#2B2118]">HUMANITY 2046</span>
            <span>•</span>
            <span>Musée des Réussites Humaines (2006–2046)</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>La Nuit de l&apos;Info 2026 — 20e Édition</span>
            <span>•</span>
            <Link to="/passport" className="underline hover:text-[#2B2118]">
              Mon Carnet &amp; Passeport Anonyme
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
