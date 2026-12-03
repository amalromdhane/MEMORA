import { useNavigate } from 'react-router-dom'
import { ArrowRight, Award, Clock, Headphones, Landmark, Sparkles } from 'lucide-react'
import { MUSEUM_ROOMS, useMuseumExperience } from '../context/MuseumExperienceContext'
import { usePassport } from '../context/PassportContext'

export function EntrancePage() {
  const navigate = useNavigate()
  const { passport, createPassport } = usePassport()
  const { playAudio } = useMuseumExperience()
  const entranceMeta = MUSEUM_ROOMS[0]

  const handleEnterWithPass = async () => {
    if (!passport) {
      await createPassport('Visiteur 2046')
    }
    navigate('/hall')
  }

  return (
    <div className="space-y-10">
      {/* Grand Museum Facade & Threshold */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#D8CBB4] shadow-gallery bg-[#2B2118]">
        <img
          src="/images/museum-entrance.jpg"
          alt="Entrée monumentale du Musée HUMANITY 2046 baignée de lumière dorée"
          className="w-full h-[460px] sm:h-[520px] object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1610]/90 via-[#1E1610]/45 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-12 text-[#FAF7F0] space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF7F0]/15 backdrop-blur-md border border-[#FAF7F0]/30 text-xs font-mono uppercase tracking-widest">
            <Clock className="w-3.5 h-3.5 text-[#E8C88A]" />
            <span>Parvis du Musée • Nuit de l&apos;Info 2026 (20e Édition)</span>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-4xl sm:text-6xl font-display font-bold leading-[1.05]">
              Musée <span className="text-[#E8C88A]">HUMANITY 2046</span>
            </h1>
            <p className="text-base sm:text-lg text-[#EFE6D5] leading-relaxed">
              Vous venez de revenir d&apos;un bref voyage vingt ans dans le futur. Avant que vos
              souvenirs de 2046 ne s&apos;effacent, poussez les portes du musée pour explorer les
              inventions, archives et découvertes qui ont façonné un monde plus juste et durable
              entre 2006 et 2046.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => void handleEnterWithPass()}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#9E7334] hover:bg-[#B08340] text-white font-semibold shadow-lg transition-all"
            >
              <Landmark className="w-5 h-5" />
              {passport ? 'Entrer dans le Grand Hall' : 'Prendre mon Billet & Entrer'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => playAudio(entranceMeta.audioTrack)}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#FAF7F0]/95 text-[#2B2118] font-semibold hover:bg-white transition-all"
            >
              <Headphones className="w-4 h-4 text-[#2E5A50]" />
              Écouter l&apos;accueil ({entranceMeta.audioTrack.durationLabel})
            </button>
          </div>
        </div>
      </section>

      {/* Historical Opening Plaque */}
      <section className="grid md:grid-cols-3 gap-5">
        <div className="museum-plaque p-6 space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#9E7334] font-bold">
            01 • Mémoire 2006–2046
          </span>
          <h2 className="text-2xl font-display font-bold text-[#2B2118]">
            Un musée vivant et ouvert à tous
          </h2>
          <p className="text-sm text-[#615244] leading-relaxed">
            Six ailes thématiques reliant 20 ans d&apos;histoire étudiante et d&apos;inventeurs aux
            avancées écologiques et sociales de 2046.
          </p>
        </div>

        <div className="museum-plaque p-6 space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#2E5A50] font-bold">
            02 • Objets &amp; Enquêtes
          </span>
          <h2 className="text-2xl font-display font-bold text-[#2B2118]">
            Vitrines interactives &amp; Audio-guide
          </h2>
          <p className="text-sm text-[#615244] leading-relaxed">
            Inspectez les points clés de chaque artefact, écoutez le commentaire de salle et
            conversez avec notre guide scientifique IMPACT AI.
          </p>
        </div>

        <div className="museum-plaque p-6 space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#2B466B] font-bold">
            03 • Billet Anonyme
          </span>
          <h2 className="text-2xl font-display font-bold text-[#2B2118]">
            Carnet de Collection &amp; Promesses
          </h2>
          <p className="text-sm text-[#615244] leading-relaxed">
            Enregistrez vos œuvres favorites sans aucune donnée personnelle et terminez sous la
            Coupole 2046 avec un engagement concret.
          </p>
        </div>
      </section>

      <div className="museum-plaque p-5 bg-[#EFE6D5]/70 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-[#9E7334] shrink-0" />
          <p className="text-sm text-[#2B2118]">
            <strong>Entrée libre et accessible :</strong> utilisez la barre d&apos;accessibilité en
            haut à droite à tout moment pour adapter le contraste, la taille ou la lecture.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/hall')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFFDF8] border border-[#D8CBB4] text-xs font-semibold text-[#2B2118] hover:border-[#9E7334] shrink-0"
        >
          <Award className="w-3.5 h-3.5 text-[#9E7334]" /> Visite sans billet
        </button>
      </div>
    </div>
  )
}
