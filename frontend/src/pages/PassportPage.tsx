import { useEffect, useState, type FormEvent } from 'react'
import {
  Award,
  Bookmark,
  CheckCircle2,
  Leaf,
  Lock,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { RoomNavigator } from '../components/RoomNavigator'
import type { CommitmentStatus, CommitmentTemplate } from '../types/api'

export function PassportPage() {
  const { passport, visitorCode, createPassport, refreshPassport, notifyUnlocked } = usePassport()
  const { savedArtifacts, toggleSaveArtifact, visitedRoomIds } = useMuseumExperience()

  const [alias, setAlias] = useState('Visiteur 2046')
  const [templates, setTemplates] = useState<CommitmentTemplate[]>([])
  const [customTitle, setCustomTitle] = useState('')
  const [customDesc, setCustomDesc] = useState('')
  const [customCategory, setCustomCategory] = useState('circular_economy')
  const [customHorizon, setCustomHorizon] = useState('3 months')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    museumApi
      .getCommitmentTemplates()
      .then(setTemplates)
      .catch(() => setTemplates([]))
  }, [])

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    await createPassport(alias.trim() || 'Visiteur 2046')
    setBusy(false)
  }

  const pledgeTemplate = async (tpl: CommitmentTemplate) => {
    if (!visitorCode) return
    setBusy(true)
    try {
      const res = await museumApi.createCommitment(visitorCode, {
        category: tpl.category,
        title: tpl.title,
        description: tpl.description,
        target_horizon: tpl.suggested_horizon,
        impact_points: tpl.impact_points,
      })
      notifyUnlocked(res.newly_unlocked_achievements)
      await refreshPassport()
    } finally {
      setBusy(false)
    }
  }

  const handleCustomCommitment = async (e: FormEvent) => {
    e.preventDefault()
    if (!visitorCode || customTitle.trim().length < 3 || customDesc.trim().length < 5) return
    setBusy(true)
    try {
      const res = await museumApi.createCommitment(visitorCode, {
        category: customCategory,
        title: customTitle.trim(),
        description: customDesc.trim(),
        target_horizon: customHorizon,
        impact_points: 40,
      })
      notifyUnlocked(res.newly_unlocked_achievements)
      setCustomTitle('')
      setCustomDesc('')
      await refreshPassport()
    } finally {
      setBusy(false)
    }
  }

  const updateStatus = async (commitmentId: number, status: CommitmentStatus) => {
    if (!visitorCode) return
    setBusy(true)
    try {
      const res = await museumApi.updateCommitmentStatus(visitorCode, commitmentId, status)
      notifyUnlocked(res.newly_unlocked_achievements)
      await refreshPassport()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#9E7334] font-bold">
            Carnet Personnel &amp; Billet Anonyme
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#2B2118] mt-1">
            Ma Collection &amp; Passeport du Futur
          </h1>
          <p className="text-sm text-[#615244] mt-1 max-w-2xl">
            Retrouvez vos objets sauvegardés durant la visite, vos tampons de salles et vos
            engagements pour 2046—sans aucune donnée personnelle.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#D8CBB4] text-xs font-semibold text-[#2B2118] hover:border-[#9E7334] no-print self-start"
        >
          <Printer className="w-4 h-4 text-[#9E7334]" /> Imprimer mon carnet
        </button>
      </div>

      {/* Personal Saved Collection */}
      <section className="museum-frame p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFE6D5] pb-3">
          <h2 className="font-display font-bold text-2xl text-[#2B2118] flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#9E7334]" /> Ma Collection Personnelle ({savedArtifacts.length})
          </h2>
          <span className="font-mono text-xs text-[#615244]">
            Salles visitées : {visitedRoomIds.length}/{MUSEUM_ROOMS.length}
          </span>
        </div>

        {savedArtifacts.length === 0 ? (
          <p className="text-sm text-[#615244]">
            Vous n&apos;avez pas encore enregistré d&apos;objet dans votre collection. Cliquez sur le
            marque-page d&apos;une vitrine dans les Galeries pour la conserver ici.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedArtifacts.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#D8CBB4] bg-[#FAF7F0] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-36 object-cover border-b border-[#D8CBB4]"
                  />
                  <div className="p-4 space-y-1">
                    <span className="font-mono text-[10px] font-bold text-[#7C5824]">
                      {item.artifactCode} • {item.year}
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#2B2118] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#615244] line-clamp-2">{item.summary}</p>
                  </div>
                </div>
                <div className="px-4 pb-3 pt-2 border-t border-[#EFE6D5] flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#2E5A50]">{item.category}</span>
                  <button
                    type="button"
                    onClick={() => toggleSaveArtifact(item)}
                    className="text-xs text-[#8E3E2E] hover:underline inline-flex items-center gap-1 no-print"
                  >
                    <Trash2 className="w-3 h-3" /> Retirer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {!passport ? (
        <form onSubmit={handleCreate} className="museum-frame p-6 sm:p-8 max-w-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#E4EFEA] text-[#2E5A50] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-2xl text-[#2B2118]">
                Retirer mon Billet / Passeport Anonyme
              </h2>
              <p className="text-xs text-[#615244]">
                Aucun nom réel, email ni adresse IP n&apos;est demandé ou stocké.
              </p>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#2B2118]">Nom de carnet</span>
            <input
              type="text"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              maxLength={50}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#9E7334] text-white font-semibold hover:bg-[#7C5824]"
          >
            <Award className="w-4 h-4" />
            {busy ? 'Émission du billet...' : 'Émettre mon Passeport Anonyme'}
          </button>
        </form>
      ) : (
        <>
          {/* Stamped Ticket Summary */}
          <section className="museum-frame p-6 sm:p-8 bg-gradient-to-br from-[#FFFDF8] via-[#FAF7F0] to-[#F4EBD9]/70 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#FFFDF8] border border-[#D8CBB4] text-[#7C5824]">
                  BILLET N° {passport.visitor_code}
                </span>
                <h2 className="text-3xl font-display font-bold text-[#2B2118] mt-2">
                  {passport.alias} — <span className="text-[#2E5A50]">{passport.rank_title}</span>
                </h2>
              </div>

              <div className="text-right">
                <p className="text-3xl font-mono font-bold text-[#9E7334]">
                  {passport.total_points} pts
                </p>
                {passport.next_rank_title && (
                  <p className="text-xs text-[#615244]">
                    Encore {passport.points_to_next_rank} pts pour « {passport.next_rank_title} »
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-[#615244]">
                <span>Couverture des modules du musée</span>
                <span className="font-mono">{passport.progress_percentage}%</span>
              </div>
              <div className="h-3 rounded-full bg-[#EFE6D5] overflow-hidden border border-[#D8CBB4]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#9E7334] to-[#2E5A50] transition-all"
                  style={{ width: `${passport.progress_percentage}%` }}
                />
              </div>
            </div>
          </section>

          {/* Commitments Section */}
          <div className="grid lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 museum-frame p-6 space-y-5">
              <h2 className="font-display font-bold text-2xl text-[#2B2118] flex items-center gap-2">
                <Leaf className="w-5 h-5 text-[#2E5A50]" /> Mes engagements dans le monde réel
              </h2>

              {passport.commitments.length === 0 ? (
                <p className="text-sm text-[#615244]">
                  Choisissez un modèle d&apos;engagement à droite ou formulez le vôtre ci-dessous.
                </p>
              ) : (
                <div className="space-y-3">
                  {passport.commitments.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-mono">
                          <span className="uppercase text-[#2B466B] font-semibold">
                            {c.target_horizon}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#FFFDF8] border border-[#D8CBB4] text-[#7C5824]">
                            +{c.impact_points} pts
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-[#2B2118]">{c.title}</h3>
                        <p className="text-xs text-[#615244]">{c.description}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {c.status !== 'completed' ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void updateStatus(c.id, 'completed')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E5A50] text-white text-xs font-semibold hover:bg-[#23473F] no-print"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accomplir
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E4EFEA] text-[#2E5A50] text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accompli
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleCustomCommitment} className="pt-4 border-t border-[#EFE6D5] space-y-3 no-print">
                <h3 className="text-base font-display font-bold text-[#2B2118]">
                  Rédiger un engagement personnel
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Titre (ex: Réparer mon vélo)"
                    className="px-3.5 py-2 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
                  />
                  <div className="flex gap-2">
                    <select
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
                    >
                      <option value="circular_economy">Économie circulaire</option>
                      <option value="ecological_transition">Transition écologique</option>
                      <option value="media_literacy">Esprit critique</option>
                      <option value="inclusive_society">Inclusion</option>
                    </select>
                    <input
                      type="text"
                      value={customHorizon}
                      onChange={(e) => setCustomHorizon(e.target.value)}
                      placeholder="Horizon"
                      className="w-28 px-3 py-2 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
                    />
                  </div>
                </div>
                <textarea
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  rows={2}
                  placeholder="Décrivez votre action concrète..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm"
                />
                <button
                  type="submit"
                  disabled={busy || customTitle.trim().length < 3 || customDesc.trim().length < 5}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2B2118] text-white text-xs font-semibold hover:bg-[#9E7334] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" /> Ajouter cet engagement
                </button>
              </form>
            </section>

            {/* Suggested Templates */}
            <aside className="lg:col-span-5 museum-frame p-6 space-y-4 no-print">
              <h2 className="font-display font-bold text-xl text-[#2B2118] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#9E7334]" /> Modèles d&apos;engagements 2046
              </h2>
              <div className="space-y-3">
                {templates.map((tpl) => (
                  <div key={tpl.code} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#2E5A50] font-semibold">{tpl.suggested_horizon}</span>
                      <span className="font-bold text-[#7C5824]">+{tpl.impact_points} pts</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#2B2118]">{tpl.title}</h3>
                    <p className="text-xs text-[#615244]">{tpl.description}</p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void pledgeTemplate(tpl)}
                      className="text-xs font-semibold text-[#2B466B] hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adopter cet engagement
                    </button>
                  </div>
                ))}
              </div>
            </aside>
          </div>

          {/* Unlocked Achievements & Recent Activities */}
          <div className="grid md:grid-cols-2 gap-6">
            <section className="museum-plaque p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-[#2B2118]">
                Sceaux débloqués ({passport.achievements.length})
              </h2>
              {passport.achievements.length === 0 ? (
                <p className="text-sm text-[#615244]">
                  Explorez les galeries, jouez à Break the Barriers ou prenez un engagement pour
                  débloquer votre premier sceau !
                </p>
              ) : (
                <div className="space-y-2.5">
                  {passport.achievements.map((ach) => (
                    <div
                      key={ach.achievement_code}
                      className="p-3.5 rounded-xl bg-[#F4EBD9] border border-[#D8CBB4] flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-display font-bold text-base text-[#2B2118]">{ach.title}</p>
                        <p className="text-xs text-[#615244]">{ach.description}</p>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#7C5824] shrink-0">
                        +{ach.points_reward} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="museum-plaque p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-[#2B2118]">
                Registre de visite ({passport.activities.length})
              </h2>
              {passport.activities.length === 0 ? (
                <p className="text-sm text-[#615244]">Aucune activité enregistrée pour l&apos;instant.</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {passport.activities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#2B2118]">{act.title}</p>
                        <p className="font-mono text-[#615244] uppercase">{act.module}</p>
                      </div>
                      <span className="font-mono font-bold text-[#2E5A50]">
                        +{act.points_earned} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}

      <RoomNavigator currentRoomId="horizon" />
    </div>
  )
}
