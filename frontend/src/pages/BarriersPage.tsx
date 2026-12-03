import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Award,
  Flame,
  Gamepad2,
  Headphones,
  Play,
  ShieldCheck,
  Timer,
  Trophy,
} from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { RoomNavigator } from '../components/RoomNavigator'
import type {
  AchievementDefinition,
  GameScore,
  UnlockedAchievement,
} from '../types/api'

interface BarrierCard {
  barrier: string
  category: string
  correctSolution: string
  solutions: string[]
}

const BARRIER_DECK: BarrierCard[] = [
  {
    barrier: 'Graphique muséal sans texte alternatif pour lecteurs d’écran',
    category: 'Accessibilité Web',
    correctSolution: 'Ajouter un attribut alt descriptif + résumé structuré',
    solutions: [
      'Ajouter un attribut alt descriptif + résumé structuré',
      'Augmenter uniquement la taille de la bordure',
      'Convertir la page en image PDF figée',
      'Supprimer le graphique sans explication',
    ],
  },
  {
    barrier: 'Entrée de galerie accessible uniquement par un escalier raide',
    category: 'Espace Physique',
    correctSolution: 'Installer une rampe douce à 5% avec main courante double',
    solutions: [
      'Installer une rampe douce à 5% avec main courante double',
      'Peindre les marches en bleu vif',
      'Placer un panneau « Entrée difficile »',
      'Réduire l’éclairage du hall',
    ],
  },
  {
    barrier: 'Texte gris clair sur fond blanc (contraste 1.9:1)',
    category: 'Lisibilité Visuelle',
    correctSolution: 'Passer à un contraste WCAG AA ≥ 4.5:1',
    solutions: [
      'Passer à un contraste WCAG AA ≥ 4.5:1',
      'Mettre le texte en italique fin',
      'Ajouter une animation clignotante rapide',
      'Réduire la police à 10 px',
    ],
  },
  {
    barrier: 'Borne interactive pilotable uniquement à la souris',
    category: 'Navigation Clavier',
    correctSolution: 'Rendre tous les contrôles focusables au clavier (Tab/Enter)',
    solutions: [
      'Rendre tous les contrôles focusables au clavier (Tab/Enter)',
      'Double-cliquer plus vite sur l’icône',
      'Désactiver la touche Échap',
      'Masquer l’indicateur de focus',
    ],
  },
  {
    barrier: 'Alarme d’évacuation uniquement sonore dans la salle D',
    category: 'Design Sensoriel',
    correctSolution: 'Coupler signal visuel doux et alerte vibrante',
    solutions: [
      'Coupler signal visuel doux et alerte vibrante',
      'Monter le volume de 30 dB supplémentaires',
      'Diffuser le message en jargon technique',
      'Retirer la signalétique murale',
    ],
  },
  {
    barrier: 'Objet quotidien muni de vis propriétaires impossibles à réparer',
    category: 'Droit à la Réparation',
    correctSolution: 'Standardiser des fixations hexagonales et publier le manuel ouvert',
    solutions: [
      'Standardiser des fixations hexagonales et publier le manuel ouvert',
      'Coller les roulements à l’époxy',
      'Exiger un retour usine pour un simple réglage',
      'Supprimer les pièces détachées après 1 an',
    ],
  },
]

const BRICK_LABELS = [
  'Contraste faible',
  'Escalier seul',
  'Sans Alt-Text',
  'Clavier bloqué',
  'Vis captive',
  'Son seul',
  'Jargon opaque',
  'PDF figé',
  'Porte étroite',
  'Sous-titres absents',
  'Surcharge flash',
  'Pièce soudée',
]

const GAME_DURATION = 30

export function BarriersPage() {
  const { visitorCode, passport, notifyUnlocked, refreshPassport } = usePassport()
  const { playAudio } = useMuseumExperience()
  const roomMeta = MUSEUM_ROOMS.find((r) => r.id === 'barriers')!

  const [alias, setAlias] = useState(passport?.alias || 'Visiteur-2046')
  const [installationMode, setInstallationMode] = useState<'brick_breaker' | 'accessible_sprint'>(
    'brick_breaker',
  )

  const [playing, setPlaying] = useState(false)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [cardIndex, setCardIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [barriersBroken, setBarriersBroken] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [combo, setCombo] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [lastResult, setLastResult] = useState<{
    points: number
    unlocked: UnlockedAchievement[]
    finalScore: number
    broken: number
  } | null>(null)
  const [leaderboard, setLeaderboard] = useState<GameScore[]>([])
  const [achievements, setAchievements] = useState<AchievementDefinition[]>([])

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stateRef = useRef({ score: 0, barriersBroken: 0, attempts: 0 })
  stateRef.current = { score, barriersBroken, attempts }

  const loadMeta = useCallback(() => {
    Promise.all([
      museumApi.getLeaderboard({ page: 1, page_size: 8 }),
      museumApi.getAchievements(),
    ])
      .then(([lb, achs]) => {
        setLeaderboard(lb.items)
        setAchievements(achs)
      })
      .catch(() => {
        // non-blocking
      })
  }, [])

  useEffect(() => {
    loadMeta()
  }, [loadMeta])

  const finishGame = useCallback(async () => {
    setPlaying(false)
    const { score: finalScore, barriersBroken: broken, attempts: totalAtt } = stateRef.current
    const accuracy = totalAtt > 0 ? Math.min(100, Math.round((broken / totalAtt) * 1000) / 10) : 100
    setSubmitting(true)
    try {
      const res = await museumApi.submitBarriersScore({
        player_alias: alias.trim() || 'Visiteur',
        game_mode:
          installationMode === 'brick_breaker' ? 'inclusion_architect' : 'accessibility_sprint',
        score: finalScore,
        barriers_broken: broken,
        duration_seconds: Math.max(1, GAME_DURATION - timeLeft || GAME_DURATION),
        accuracy_rate: accuracy,
        visitor_code: visitorCode,
      })
      setLastResult({
        points: res.passport_points_awarded,
        unlocked: res.newly_unlocked_achievements,
        finalScore,
        broken,
      })
      notifyUnlocked(res.newly_unlocked_achievements)
      if (visitorCode) void refreshPassport()
      loadMeta()
    } catch {
      // handled cleanly
    } finally {
      setSubmitting(false)
    }
  }, [alias, installationMode, timeLeft, visitorCode, notifyUnlocked, refreshPassport, loadMeta])

  // Countdown timer
  useEffect(() => {
    if (!playing) return
    if (timeLeft <= 0) {
      void finishGame()
      return
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [playing, timeLeft, finishGame])

  // Real HTML5 Canvas Brick-Breaker installation loop
  useEffect(() => {
    if (!playing || installationMode !== 'brick_breaker') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const paddleW = 104
    const paddleH = 12
    let paddleX = (width - paddleW) / 2
    let ballX = width / 2
    let ballY = height - 44
    let dx = 3.2
    let dy = -3.4
    const ballR = 8

    const cols = 4
    const rows = 3
    const brickW = (width - 60) / cols
    const brickH = 30
    const bricks = Array.from({ length: rows * cols }, (_, idx) => ({
      x: 20 + (idx % cols) * (brickW + 6),
      y: 26 + Math.floor(idx / cols) * (brickH + 8),
      alive: true,
      label: BRICK_LABELS[idx % BRICK_LABELS.length],
    }))

    const keys = { left: false, right: false }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keys.left = true
      if (e.key === 'ArrowRight') keys.right = true
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keys.left = false
      if (e.key === 'ArrowRight') keys.right = false
    }
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const relX = ((e.clientX - rect.left) / rect.width) * width
      paddleX = Math.max(0, Math.min(width - paddleW, relX - paddleW / 2))
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    canvas.addEventListener('pointermove', onPointerMove)

    let rafId = 0
    let stopped = false

    const tick = () => {
      if (stopped) return
      if (keys.left) paddleX = Math.max(0, paddleX - 6)
      if (keys.right) paddleX = Math.min(width - paddleW, paddleX + 6)

      ballX += dx
      ballY += dy

      if (ballX + ballR > width || ballX - ballR < 0) dx = -dx
      if (ballY - ballR < 0) dy = -dy

      // Paddle bounce
      if (
        ballY + ballR >= height - 22 &&
        ballY + ballR <= height - 8 &&
        ballX >= paddleX &&
        ballX <= paddleX + paddleW &&
        dy > 0
      ) {
        const hitPos = (ballX - (paddleX + paddleW / 2)) / (paddleW / 2)
        dx = hitPos * 4.2
        dy = -Math.abs(dy)
      }

      // Missed ball resets cleanly inside the 30s arcade window
      if (ballY - ballR > height) {
        setAttempts((a) => a + 1)
        setCombo(0)
        ballX = paddleX + paddleW / 2
        ballY = height - 42
        dy = -3.4
      }

      // Brick collisions
      for (const b of bricks) {
        if (!b.alive) continue
        if (
          ballX + ballR > b.x &&
          ballX - ballR < b.x + brickW &&
          ballY + ballR > b.y &&
          ballY - ballR < b.y + brickH
        ) {
          b.alive = false
          dy = -dy
          setAttempts((a) => a + 1)
          setBarriersBroken((prev) => prev + 1)
          setCombo((c) => {
            const next = c + 1
            setScore((s) => s + 110 + next * 20)
            return next
          })
          setFeedback(`Barrière brisée : « ${b.label} »`)
          break
        }
      }

      // Respawn wave if all 12 cleared
      if (bricks.every((b) => !b.alive)) {
        bricks.forEach((b) => {
          b.alive = true
        })
      }

      // Render museum beige & brass canvas
      ctx.fillStyle = '#FAF7F0'
      ctx.fillRect(0, 0, width, height)

      // Subtle museum border
      ctx.strokeStyle = '#D8CBB4'
      ctx.lineWidth = 2
      ctx.strokeRect(4, 4, width - 8, height - 8)

      for (const b of bricks) {
        if (!b.alive) continue
        ctx.fillStyle = '#EFE6D5'
        ctx.fillRect(b.x, b.y, brickW, brickH)
        ctx.strokeStyle = '#9E7334'
        ctx.lineWidth = 1.5
        ctx.strokeRect(b.x, b.y, brickW, brickH)
        ctx.fillStyle = '#2B2118'
        ctx.font = '600 10px "Plus Jakarta Sans", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(b.label, b.x + brickW / 2, b.y + brickH / 2)
      }

      // Paddle
      ctx.fillStyle = '#2E5A50'
      ctx.fillRect(paddleX, height - 20, paddleW, paddleH)

      // Ball
      ctx.beginPath()
      ctx.arc(ballX, ballY, ballR, 0, Math.PI * 2)
      ctx.fillStyle = '#9E7334'
      ctx.fill()
      ctx.closePath()

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      stopped = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      canvas.removeEventListener('pointermove', onPointerMove)
    }
  }, [playing, installationMode])

  const startGame = () => {
    setScore(0)
    setBarriersBroken(0)
    setAttempts(0)
    setCombo(0)
    setCardIndex(0)
    setTimeLeft(GAME_DURATION)
    setFeedback(null)
    setLastResult(null)
    setPlaying(true)
  }

  const currentCard = BARRIER_DECK[cardIndex % BARRIER_DECK.length]

  const handleChoice = (choice: string) => {
    if (!playing) return
    setAttempts((a) => a + 1)
    if (choice === currentCard.correctSolution) {
      const nextCombo = combo + 1
      const gained = 100 + nextCombo * 25
      setCombo(nextCombo)
      setBarriersBroken((b) => b + 1)
      setScore((s) => s + gained)
      setFeedback(`Barrière brisée ! +${gained} pts (Combo x${nextCombo})`)
    } else {
      setCombo(0)
      setFeedback(`Solution inclusive : « ${currentCard.correctSolution} »`)
    }
    setCardIndex((i) => i + 1)
  }

  return (
    <div className="space-y-8">
      {/* Exhibition Banner */}
      <section className="museum-frame p-6 sm:p-8 bg-gradient-to-br from-[#FFFDF8] to-[#EFE6D5]/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-widest text-[#8E3E2E] font-bold">
            Pavillon IV • Exposition Spéciale Interactive
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#2B2118]">
            Break the Barriers
          </h1>
          <p className="text-sm text-[#615244] leading-relaxed">
            Installation ludique au cœur de l&apos;Aile Est : démolissez les obstacles
            d&apos;accessibilité en mode <strong>Casse-Briques</strong> ou en mode{' '}
            <strong>Sprint Clavier Accessible</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => playAudio(roomMeta.audioTrack)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#D8CBB4] text-xs font-semibold text-[#2B2118] hover:border-[#2E5A50] self-start"
        >
          <Headphones className="w-4 h-4 text-[#2E5A50]" /> Audio de l&apos;exposition
        </button>
      </section>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Interactive Installation */}
        <section className="lg:col-span-7 museum-frame p-6 sm:p-7 space-y-5">
          {!playing ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#F6E5E1] text-[#8E3E2E] flex items-center justify-center">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-2xl text-[#2B2118]">
                    Borne d&apos;Installation Interactive
                  </h2>
                  <p className="text-xs text-[#615244]">
                    Chaque partie est enregistrée au palmarès du musée et crédite votre Passeport.
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInstallationMode('brick_breaker')}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    installationMode === 'brick_breaker'
                      ? 'bg-[#F4EBD9] border-[#9E7334]'
                      : 'bg-[#FAF7F0] border-[#D8CBB4]'
                  }`}
                >
                  <p className="font-display font-bold text-base text-[#2B2118]">
                    Casse-Briques des Barrières
                  </p>
                  <p className="text-xs text-[#615244]">Souris / tactile ou flèches ← → (30s)</p>
                </button>
                <button
                  type="button"
                  onClick={() => setInstallationMode('accessible_sprint')}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    installationMode === 'accessible_sprint'
                      ? 'bg-[#E4EFEA] border-[#2E5A50]'
                      : 'bg-[#FAF7F0] border-[#D8CBB4]'
                  }`}
                >
                  <p className="font-display font-bold text-base text-[#2B2118]">
                    Sprint Accessible (Clavier/Lecteur)
                  </p>
                  <p className="text-xs text-[#615244]">Questions rapides 100% WCAG (30s)</p>
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#2B2118]">Nom sur le palmarès</span>
                <input
                  type="text"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  maxLength={40}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
                />
              </label>

              {lastResult && (
                <div className="p-4 rounded-2xl bg-[#E4EFEA] border border-[#B8D4C9] space-y-1">
                  <p className="font-display font-bold text-lg text-[#2B2118]">
                    Score enregistré : {lastResult.finalScore} pts ({lastResult.broken} barrières brisées)
                  </p>
                  {lastResult.points > 0 && (
                    <p className="text-xs text-[#2E5A50] font-semibold">
                      +{lastResult.points} points ajoutés à votre Passeport du Futur !
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={startGame}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#8E3E2E] text-white font-semibold hover:bg-[#733225] shadow-sm transition-colors"
              >
                <Play className="w-4 h-4" />
                {submitting ? 'Enregistrement...' : 'Lancer la borne (30s)'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EFE6D5] rounded-2xl p-3.5 border border-[#D8CBB4]">
                <div className="flex items-center gap-2 font-mono font-bold text-[#8E3E2E]">
                  <Timer className="w-4 h-4" /> {timeLeft}s
                </div>
                <div className="flex items-center gap-4 text-sm font-mono font-bold">
                  <span className="text-[#2E5A50]">{score} pts</span>
                  <span className="text-[#2B2118]">{barriersBroken} brisées</span>
                  <span className="inline-flex items-center gap-1 text-[#9E7334]">
                    <Flame className="w-4 h-4" /> x{combo}
                  </span>
                </div>
              </div>

              {installationMode === 'brick_breaker' ? (
                <div className="space-y-2">
                  <canvas
                    ref={canvasRef}
                    width={540}
                    height={310}
                    className="w-full rounded-xl border border-[#D8CBB4] touch-none cursor-ew-resize"
                  />
                  <p className="text-[11px] font-mono text-[#615244]">
                    Déplacez la raquette avec la souris, le doigt ou les flèches ← → du clavier.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-5 rounded-2xl bg-[#F4EBD9] border border-[#D8CBB4] space-y-1.5">
                    <span className="text-[11px] font-mono uppercase font-bold text-[#8E3E2E]">
                      Obstacle • {currentCard.category}
                    </span>
                    <h2 className="text-xl font-display font-bold text-[#2B2118]">
                      {currentCard.barrier}
                    </h2>
                  </div>

                  <div className="grid gap-2.5">
                    {currentCard.solutions.map((sol) => (
                      <button
                        key={sol}
                        type="button"
                        onClick={() => handleChoice(sol)}
                        className="w-full text-left p-3.5 rounded-xl border border-[#D8CBB4] bg-[#FFFDF8] hover:border-[#2E5A50] hover:bg-[#E4EFEA]/60 text-sm font-medium text-[#2B2118] transition-all"
                      >
                        {sol}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {feedback && (
                <p aria-live="polite" className="text-xs font-semibold text-[#2E5A50]">
                  {feedback}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Museum Hall of Fame Leaderboard */}
        <aside className="lg:col-span-5 museum-frame p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#EFE6D5] pb-3">
            <h2 className="font-display font-bold text-2xl text-[#2B2118] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#9E7334]" /> Tableau d&apos;Honneur
            </h2>
            <span className="text-xs font-mono text-[#615244]">Top {leaderboard.length}</span>
          </div>

          <div className="divide-y divide-[#EFE6D5]">
            {leaderboard.map((entry, idx) => (
              <div key={entry.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                      idx === 0
                        ? 'bg-[#F4EBD9] text-[#7C5824] border border-[#D8CBB4]'
                        : 'bg-[#FAF7F0] text-[#615244]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <p className="font-semibold text-[#2B2118] truncate">{entry.player_alias}</p>
                    <p className="text-[11px] text-[#615244] font-mono">
                      {entry.barriers_broken} barrières • {entry.accuracy_rate}%
                    </p>
                  </div>
                </div>
                <span className="font-mono font-bold text-[#2E5A50] shrink-0">
                  {entry.score}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Museum Achievements Gallery */}
      <section className="museum-plaque p-6 space-y-4">
        <h2 className="font-display font-bold text-2xl text-[#2B2118] flex items-center gap-2">
          <Award className="w-5 h-5 text-[#9E7334]" /> Sceaux d&apos;Inclusion &amp; Médailles
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#2B466B] uppercase font-semibold">{ach.module}</span>
                <span className="px-2 py-0.5 rounded bg-[#F4EBD9] text-[#7C5824] font-bold">
                  +{ach.points_reward} pts
                </span>
              </div>
              <h3 className="font-display font-bold text-base text-[#2B2118] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2E5A50] shrink-0" />
                {ach.title}
              </h3>
              <p className="text-xs text-[#615244]">{ach.description}</p>
            </div>
          ))}
        </div>
      </section>

      <RoomNavigator currentRoomId="barriers" />
    </div>
  )
}
