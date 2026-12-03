import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Bot,
  CheckCircle2,
  ExternalLink,
  Headphones,
  Info,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { museumApi } from '../services/api'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'
import { RoomNavigator } from '../components/RoomNavigator'
import type { AIStatus, ImpactAIResponse, KnowledgeArticle } from '../types/api'

const SUGGESTED_QUESTIONS = [
  'Why are automated AI detectors unreliable and how should we verify claims?',
  'How does HUMANITY 2046 design frugal and accountable AI?',
  'Why do modular Gravel bicycles achieve high repairability?',
  'How can we extend the lifespan of sports socks and cut microplastics?',
]

const UNCERTAINTY_BADGE: Record<ImpactAIResponse['uncertainty_level'], string> = {
  low: 'bg-[#E4EFEA] text-[#2E5A50] border-[#B8D4C9]',
  medium: 'bg-[#F4EBD9] text-[#7C5824] border-[#D8CBB4]',
  high: 'bg-[#F6E5E1] text-[#8E3E2E] border-[#E0B7AE]',
}

export function ImpactAIPage() {
  const { visitorCode, refreshPassport } = usePassport()
  const { playAudio } = useMuseumExperience()
  const roomMeta = MUSEUM_ROOMS.find((r) => r.id === 'impact-ai')!

  const [status, setStatus] = useState<AIStatus | null>(null)
  const [articles, setArticles] = useState<KnowledgeArticle[]>([])
  const [question, setQuestion] = useState('')
  const [topicFilter, setTopicFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<ImpactAIResponse | null>(null)
  const [showKB, setShowKB] = useState(false)

  useEffect(() => {
    Promise.all([museumApi.getAIStatus(), museumApi.getKnowledgeBase()])
      .then(([st, kb]) => {
        setStatus(st)
        setArticles(kb.items)
      })
      .catch(() => {
        // handled cleanly
      })
  }, [])

  const submitQuestion = async (text: string) => {
    const trimmed = text.trim()
    if (trimmed.length < 3) return
    setLoading(true)
    setError(null)
    try {
      const res = await museumApi.askImpactAI({
        question: trimmed,
        topic_filter: topicFilter || undefined,
        visitor_code: visitorCode,
      })
      setResponse(res)
      if (visitorCode) {
        void refreshPassport()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la requête IMPACT AI.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void submitQuestion(question)
  }

  return (
    <div className="space-y-8">
      {/* Docent Desk Banner */}
      <section className="museum-frame overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-4 relative min-h-[180px] bg-[#2B2118]">
          <img
            src="/images/artifact-archive-press.jpg"
            alt="Bureau de médiation scientifique du guide IMPACT AI"
            className="w-full h-full object-cover opacity-90"
          />
        </div>
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-4 bg-[#FFFDF8]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#2B466B] font-bold">
                Rotonde — Bureau du Guide Scientifique
              </span>
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#2B2118] mt-1">
                IMPACT AI — Votre Médiateur Sourcé
              </h1>
              <p className="text-sm text-[#615244] mt-1.5 leading-relaxed">
                Posez vos questions au guide du musée : il répond uniquement à partir des dossiers
                des conservateurs, indique son degré d&apos;incertitude et cite ses sources.
              </p>
            </div>
            <button
              type="button"
              onClick={() => playAudio(roomMeta.audioTrack)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFE6D5] text-xs font-semibold text-[#2B2118] hover:bg-[#DFD2BC] shrink-0 self-start"
            >
              <Headphones className="w-4 h-4 text-[#2E5A50]" /> Audio
            </button>
          </div>

          {status && (
            <div className="px-4 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#2B2118]">
                <Bot className="w-4 h-4 text-[#2B466B]" />
                Mode actif : <span className="font-mono text-[#2E5A50]">{status.provider_mode}</span>
              </span>
              <span className="font-mono text-[#615244]">
                {status.knowledge_base_count} fiches vérifiées • Clé externe :{' '}
                {status.external_api_key_configured ? 'configurée' : 'non requise (local)'}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Query Composer */}
      <section className="museum-plaque p-6 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Interrogez le guide du musée (ex: Why are AI detectors unreliable?)..."
              aria-label="Question pour IMPACT AI"
              className="flex-1 px-4 py-3 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm focus:bg-white focus:border-[#9E7334] outline-none"
            />
            <select
              aria-label="Filtrer par thématique"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="px-3.5 py-3 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-sm text-[#2B2118]"
            >
              <option value="">Tous les dossiers</option>
              <option value="responsible_ai">Responsible AI</option>
              <option value="media_literacy">Media Literacy</option>
              <option value="ecological_transition">Ecological Transition</option>
              <option value="circular_mobility">Circular Mobility</option>
              <option value="circular_sport">Circular Sport</option>
              <option value="inclusive_society">Inclusive Society</option>
              <option value="future_passport">Future Passport</option>
            </select>
            <button
              type="submit"
              disabled={loading || question.trim().length < 3}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2B466B] text-white text-sm font-semibold hover:bg-[#1F3450] disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Consultation...' : 'Consulter le guide'}
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#615244]">Questions fréquentes :</span>
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuestion(q)
                void submitQuestion(q)
              }}
              className="text-xs px-3 py-1.5 rounded-full bg-[#EFE6D5] hover:bg-[#9E7334] hover:text-white text-[#2B2118] font-medium transition-colors text-left"
            >
              {q}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="rounded-2xl bg-[#F6E5E1] border border-[#8E3E2E]/30 p-4 text-sm text-[#8E3E2E]">
          {error}
        </div>
      )}

      {/* Structured AI Answer */}
      {response && (
        <article className="museum-frame p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D5] pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#9E7334]" />
              <h2 className="font-display font-bold text-2xl text-[#2B2118]">
                Note de Médiation — IMPACT AI
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  UNCERTAINTY_BADGE[response.uncertainty_level]
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Incertitude : {response.uncertainty_level.toUpperCase()}
              </span>
              <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#EFE6D5] text-[#615244]">
                {response.model_used}
              </span>
            </div>
          </div>

          <div className="whitespace-pre-line text-[#2B2118] leading-relaxed">
            {response.answer}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F4EBD9] border border-[#D8CBB4] space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#7C5824]">
                <Info className="w-4 h-4" /> Explication de l&apos;incertitude
              </p>
              <p className="text-sm text-[#2B2118]">{response.uncertainty_explanation}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F0] border border-[#D8CBB4] space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#615244]">
                <ShieldAlert className="w-4 h-4" /> Limites du guide
              </p>
              <ul className="text-sm text-[#615244] space-y-1 list-disc list-inside">
                {response.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-display font-bold text-[#2B2118] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#2E5A50]" />
              Dossiers &amp; Sources cités ({response.sources.length})
            </h3>
            {response.sources.length === 0 ? (
              <p className="text-sm text-[#615244] italic">
                Aucune fiche de la base ne correspondait suffisamment pour être citée.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {response.sources.map((src) => (
                  <div
                    key={src.source_reference}
                    className="p-4 rounded-xl bg-[#E4EFEA]/70 border border-[#B8D4C9] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#2B2118]">{src.title}</span>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FFFDF8] text-[#2E5A50] border border-[#B8D4C9]">
                        {Math.round(src.relevance_score * 100)}%
                      </span>
                    </div>
                    <p className="text-xs text-[#615244]">
                      {src.source_name} — <span className="font-mono">{src.source_reference}</span>
                    </p>
                    {src.source_url && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#2B466B] font-mono break-all">
                        <ExternalLink className="w-3 h-3 shrink-0" /> {src.source_url}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-[#EFE6D5]/70 border border-[#D8CBB4] space-y-2">
            <h3 className="text-base font-display font-bold text-[#2B2118]">
              Pistes pour poursuivre votre visite
            </h3>
            <ul className="space-y-1.5">
              {response.actionable_recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2 text-sm text-[#2B2118]">
                  <CheckCircle2 className="w-4 h-4 text-[#2E5A50] shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      )}

      {/* Transparent Archive Explorer */}
      <section className="museum-plaque p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl text-[#2B2118]">
              Archives ouvertes du Musée
            </h2>
            <p className="text-xs text-[#615244]">
              Consultez librement les fiches documentaires sur lesquelles s&apos;appuie IMPACT AI.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowKB((v) => !v)}
            className="px-4 py-2 rounded-xl border border-[#D8CBB4] bg-[#FAF7F0] text-xs font-semibold text-[#2B2118] hover:border-[#9E7334]"
          >
            {showKB ? 'Refermer le classeur' : `Ouvrir le classeur (${articles.length} fiches)`}
          </button>
        </div>

        {showKB && (
          <div className="grid md:grid-cols-2 gap-4 pt-2">
            {articles.map((art) => (
              <div key={art.id} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D8CBB4] space-y-1.5">
                <span className="font-mono text-[11px] uppercase text-[#2B466B] font-semibold">
                  {art.topic} • {art.source_reference}
                </span>
                <h3 className="font-display font-bold text-[#2B2118] text-base">{art.title}</h3>
                <p className="text-xs text-[#615244] leading-relaxed">{art.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <RoomNavigator currentRoomId="impact-ai" />
    </div>
  )
}
