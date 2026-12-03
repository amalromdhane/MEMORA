import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { RoomNavigator } from '../components/RoomNavigator'
import type { DetectiveAnswerOutcome, StartedDetectiveSession } from '../types/api'

const DIMENSION_FR: Record<string, string> = {
  source_verification: 'Vérification des sources primaires',
  provenance_awareness: 'Contrôle de provenance & contexte',
  skepticism_calibration: 'Scepticisme calibré',
  overreliance_avoidance: 'Méfiance envers les « détecteurs IA »',
}

export function DetectivePage() {
  const { visitorCode, refreshPassport } = usePassport()
  const { playAudio } = useMuseumExperience()
  const roomMeta = MUSEUM_ROOMS.find((r) => r.id === 'detective')!

  const [questionCount, setQuestionCount] = useState(5)
  const [session, setSession] = useState<StartedDetectiveSession | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<DetectiveAnswerOutcome | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleStart = async () => {
    setLoading(true)
    setError(null)
    setOutcome(null)
    setSelectedOption(null)
    setCurrentIndex(0)
    try {
      const started = await museumApi.startDetectiveSession({
        question_count: questionCount,
        visitor_code: visitorCode,
      })
      setSession(started)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de démarrer l’enquête.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!session || !selectedOption) return
    const currentQuestion = session.questions[currentIndex]
    setLoading(true)
    setError(null)
    try {
      const res = await museumApi.submitDetectiveAnswer(session.session_id, {
        question_id: currentQuestion.id,
        selected_option_id: selectedOption,
      })
      setOutcome(res)
      if (res.session_completed && visitorCode) {
        void refreshPassport()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la validation.')
    } finally {
      setLoading(false)
    }
  }

  const handleNext = () => {
    setOutcome(null)
    setSelectedOption(null)
    setCurrentIndex((i) => i + 1)
  }

  const evaluation = outcome?.session_completed ? outcome.evaluation : null

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Investigation Room Header */}
      <section className="museum-frame overflow-hidden grid md:grid-cols-12">
        <div className="md:col-span-5 relative min-h-[190px] bg-[#2B2118]">
          <img
            src="/images/artifact-archive-press.jpg"
            alt="Table d'enquête d'archives dans la Salle III"
            className="w-full h-full object-cover opacity-90"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4 bg-[#FFFDF8]">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#2B466B] font-bold">
              Salle III • Aile Nord — Cabinet des Preuves
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#2B2118] mt-1">
              Enquête : Humain ou IA ?
            </h1>
            <p className="text-sm text-[#615244] mt-2 leading-relaxed">
              Prenez place à la table des archives. Cette exposition interactive n&apos;évalue pas un
              don imaginaire pour repérer l&apos;IA à l&apos;œil nu, mais vos réflexes d&apos;enquête
              documentaire.
            </p>
          </div>
          <button
            type="button"
            onClick={() => playAudio(roomMeta.audioTrack)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EFE6D5] text-xs font-semibold text-[#2B2118] hover:bg-[#DFD2BC] self-start"
          >
            <Headphones className="w-4 h-4 text-[#2E5A50]" /> Audio de la salle d&apos;enquête
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl bg-[#F6E5E1] border border-[#8E3E2E]/30 p-4 text-sm text-[#8E3E2E]">
          {error}
        </div>
      )}

      {/* Setup Dossier */}
      {!session && (
        <section className="museum-frame p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E8EEF5] text-[#2B466B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-display font-bold text-[#2B2118]">
                Ouvrir un dossier d&apos;enquête (5 à 8 pièces)
              </h2>
              <p className="text-sm text-[#615244]">
                Graphiques climatiques suspects, mémos vocaux, références DOI inventées ou photos
                hors contexte : choisissez la longueur de votre parcours.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#2B2118]">
              Nombre de dossiers : <span className="font-mono text-[#2B466B]">{questionCount}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {[5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuestionCount(n)}
                  className={`px-4 py-2.5 rounded-xl font-mono text-sm font-bold border transition-all ${
                    questionCount === n
                      ? 'bg-[#2B466B] text-white border-[#2B466B] shadow-sm'
                      : 'bg-[#FAF7F0] text-[#2B2118] border-[#D8CBB4] hover:border-[#9E7334]'
                  }`}
                >
                  {n} dossiers
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EBD9] border border-[#D8CBB4] text-xs text-[#7C5824] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Notice des conservateurs : aucun outil automatique ni œil humain ne détecte l&apos;IA
              avec certitude. Seule la vérification des sources et de la provenance protège de la
              désinformation.
            </span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleStart()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2E5A50] text-white font-semibold hover:bg-[#23473F] shadow-glowTeal transition-all"
          >
            <Compass className="w-4 h-4" />
            {loading ? 'Ouverture des archives...' : 'Commencer l’enquête'}
          </button>
        </section>
      )}

      {/* Active Dossier */}
      {session && !evaluation && (
        <section className="museum-frame p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#EFE6D5] pb-4">
            <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#E8EEF5] text-[#2B466B]">
              Pièce à conviction {currentIndex + 1} / {session.question_count}
            </span>
            <span className="text-xs font-mono uppercase text-[#615244]">
              {session.questions[currentIndex].scenario_type}
            </span>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#2B2118]">
              {session.questions[currentIndex].title}
            </h2>
            <p className="text-[#2B2118]">{session.questions[currentIndex].prompt_context}</p>
            <blockquote className="p-4 rounded-xl bg-[#EFE6D5]/70 border-l-4 border-[#9E7334] font-mono text-xs sm:text-sm text-[#2B2118]">
              {session.questions[currentIndex].media_excerpt}
            </blockquote>
            <p className="font-semibold text-[#2B2118] pt-2">
              {session.questions[currentIndex].question_text}
            </p>
          </div>

          <div className="space-y-2.5">
            {session.questions[currentIndex].options.map((opt) => {
              const isSelected = selectedOption === opt.option_id
              return (
                <button
                  key={opt.option_id}
                  type="button"
                  disabled={Boolean(outcome)}
                  onClick={() => setSelectedOption(opt.option_id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'border-[#2B466B] bg-[#E8EEF5]/80 ring-2 ring-[#2B466B]/20'
                      : 'border-[#D8CBB4] bg-[#FFFDF8] hover:bg-[#FAF7F0]'
                  }`}
                >
                  <span className="w-7 h-7 rounded-lg bg-[#EFE6D5] font-mono text-xs font-bold flex items-center justify-center shrink-0 uppercase text-[#7C5824]">
                    {opt.option_id}
                  </span>
                  <span className="text-sm text-[#2B2118] font-medium">{opt.label}</span>
                </button>
              )
            })}
          </div>

          {!outcome ? (
            <button
              type="button"
              disabled={!selectedOption || loading}
              onClick={() => void handleSubmitAnswer()}
              className="px-6 py-3 rounded-xl bg-[#2B466B] text-white font-semibold hover:bg-[#1F3450] disabled:opacity-40 transition-colors"
            >
              {loading ? 'Analyse...' : 'Consigner ma conclusion'}
            </button>
          ) : (
            <div className="space-y-4 pt-2">
              <div
                className={`p-5 rounded-2xl border space-y-2 ${
                  outcome.answer_record.is_optimal_practice
                    ? 'bg-[#E4EFEA] border-[#B8D4C9]'
                    : 'bg-[#F4EBD9] border-[#D8CBB4]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-display font-bold text-lg text-[#2B2118]">
                    <CheckCircle2 className="w-4 h-4 text-[#2E5A50]" />
                    {outcome.answer_record.points_earned} / {outcome.answer_record.max_points} pts
                  </span>
                  <span className="text-xs font-mono text-[#615244]">
                    {DIMENSION_FR[outcome.answer_record.dimension] ?? outcome.answer_record.dimension}
                  </span>
                </div>
                <p className="text-sm text-[#2B2118]">{outcome.answer_record.feedback}</p>
                <p className="text-xs text-[#615244] pt-1">
                  <strong>Note du conservateur :</strong> {outcome.pedagogical_explanation}
                </p>
                <p className="text-xs font-semibold text-[#2E5A50]">
                  À retenir : {outcome.verification_takeaway}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-[#2B2118] text-white font-semibold hover:bg-[#9E7334] transition-colors"
              >
                Dossier suivant →
              </button>
            </div>
          )}
        </section>
      )}

      {/* Final Evaluation */}
      {evaluation && (
        <section className="museum-frame p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE6D5] pb-4">
            <div>
              <span className="text-xs font-mono uppercase text-[#2E5A50] font-bold">
                Rapport d&apos;Enquête
              </span>
              <h2 className="text-3xl font-display font-bold text-[#2B2118] mt-1">
                {evaluation.critical_thinking_profile}
              </h2>
            </div>
            <div className="text-right">
              <p className="text-3xl font-mono font-bold text-[#2B466B]">
                {evaluation.accuracy_percentage}%
              </p>
              <p className="text-xs text-[#615244]">
                Score : {evaluation.total_score} / {evaluation.max_score} pts
              </p>
            </div>
          </div>

          <p className="text-[#2B2118] leading-relaxed">{evaluation.reasoned_summary}</p>

          <div className="grid sm:grid-cols-2 gap-4">
            {Object.entries(evaluation.dimension_scores).map(([dim, vals]) => {
              const pct = vals.max > 0 ? Math.round((vals.earned / vals.max) * 100) : 0
              return (
                <div key={dim} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-[#2B2118]">
                    <span>{DIMENSION_FR[dim] ?? dim}</span>
                    <span className="font-mono">
                      {vals.earned}/{vals.max}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFE6D5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2E5A50]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="p-5 rounded-2xl bg-[#E4EFEA] border border-[#B8D4C9] space-y-2">
            <h3 className="font-display font-bold text-lg text-[#2B2118] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#2E5A50]" /> Pratiques recommandées
            </h3>
            <ul className="space-y-1.5 text-sm text-[#2B2118] list-disc list-inside">
              {evaluation.recommended_practices.map((rec) => (
                <li key={rec}>{rec}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EBD9] border border-[#D8CBB4] text-xs text-[#7C5824] leading-relaxed">
            <strong>Limites méthodologiques :</strong> {evaluation.limitations_notice}
          </div>

          <button
            type="button"
            onClick={() => {
              setSession(null)
              setOutcome(null)
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2B2118] text-white text-sm font-semibold hover:bg-[#9E7334]"
          >
            <RotateCcw className="w-4 h-4" /> Nouveau dossier d&apos;enquête
          </button>
        </section>
      )}

      <RoomNavigator currentRoomId="detective" />
    </div>
  )
}
