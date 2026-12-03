import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export interface SavedArtifact {
  id: string
  title: string
  category: string
  year: string
  artifactCode: string
  image: string
  summary: string
  savedAt: string
}

export interface AudioTrack {
  roomId: string
  title: string
  durationLabel: string
  narration: string
}

export interface MuseumRoomMeta {
  id: string
  code: string
  route: string
  title: string
  subtitle: string
  wing: string
  image: string
  audioTrack: AudioTrack
}

export const MUSEUM_ROOMS: MuseumRoomMeta[] = [
  {
    id: 'entrance',
    code: 'PARVIS',
    route: '/',
    title: 'Parvis & Entrée du Musée',
    subtitle: 'Seuil temporel 2026 → 2046',
    wing: 'Accueil Extérieur',
    image: '/images/museum-entrance.jpg',
    audioTrack: {
      roomId: 'entrance',
      title: 'Mot de bienvenue de la Conservatrice',
      durationLabel: '0:40',
      narration:
        'Bienvenue au Musée HUMANITY 2046. Vingt ans après la première Nuit de l’Info en 2006, votre voyage éclair en 2046 vous a révélé comment l’humanité a bâti un avenir sobre, inclusif et ingénieux. Avant que vos souvenirs ne s’effacent, entrez dans la Rotonde d’accueil et prenez votre Passeport anonyme.',
    },
  },
  {
    id: 'hall',
    code: 'HALL 00',
    route: '/hall',
    title: 'Grand Hall & Réception',
    subtitle: 'Plan du musée, visites guidées & bureau d’accueil',
    wing: 'Rotonde Centrale',
    image: '/images/museum-rotunda.jpg',
    audioTrack: {
      roomId: 'hall',
      title: 'Orientation dans la Rotonde',
      durationLabel: '0:45',
      narration:
        'Vous vous tenez sous la verrière de la Rotonde centrale. D’ici rayonnent toutes les ailes du musée : les Galeries des Inventions à l’Ouest, la Salle des Archives Humain ou IA au Nord, le Pavillon Break the Barriers à l’Est, la Galerie Sport Circulaire Decathlon, et au sommet la Coupole Horizon 2046.',
    },
  },
  {
    id: 'galleries',
    code: 'SALLES I–II',
    route: '/museum',
    title: 'Galeries des Réussites (2006–2046)',
    subtitle: 'Objets historiques, vitrines d’inventions & frise chronologique',
    wing: 'Aile Ouest — Galeries A & B',
    image: '/images/gallery-exhibits.jpg',
    audioTrack: {
      roomId: 'galleries',
      title: 'Les objets qui ont changé le quotidien',
      durationLabel: '0:50',
      narration:
        'Observez les vitrines de l’Aile Ouest. Chaque artefact porte son numéro d’inventaire, son niveau de maturité technologique et sa notice éthique. Cliquez sur un objet pour inspecter ses détails et l’ajouter à votre carnet de collection personnel.',
    },
  },
  {
    id: 'impact-ai',
    code: 'BUREAU IA',
    route: '/impact-ai',
    title: 'Cabinet du Guide IMPACT AI',
    subtitle: 'Médiateur scientifique sourcé & transparent',
    wing: 'Rotonde — Bureau de Médiation',
    image: '/images/artifact-archive-press.jpg',
    audioTrack: {
      roomId: 'impact-ai',
      title: 'Une intelligence frugale et vérifiable',
      durationLabel: '0:40',
      narration:
        'IMPACT AI est le guide scientifique du musée. Contrairement aux systèmes opaques, il ne répond qu’à partir des dossiers vérifiés des conservateurs, indique son niveau d’incertitude et affiche systématiquement ses sources.',
    },
  },
  {
    id: 'detective',
    code: 'SALLE III',
    route: '/detective',
    title: 'Salle d’Enquête : Humain ou IA ?',
    subtitle: 'Laboratoire d’archives, provenance & esprit critique',
    wing: 'Aile Nord — Cabinet des Preuves',
    image: '/images/artifact-archive-press.jpg',
    audioTrack: {
      roomId: 'detective',
      title: 'Enquêter sans illusion de détection magique',
      durationLabel: '0:45',
      narration:
        'Entrez dans le Cabinet des Preuves. Aucun outil automatique ne détecte l’IA avec certitude. Ici, vous menez l’enquête sur 5 à 8 dossiers pour exercer vos réflexes de vérification des sources et de provenance.',
    },
  },
  {
    id: 'barriers',
    code: 'PAVILLON IV',
    route: '/barriers',
    title: 'Exposition Spéciale : Break the Barriers',
    subtitle: 'Installation interactive casse-briques & accessibilité universelle',
    wing: 'Aile Est — Pavillon Expérimental',
    image: '/images/gallery-exhibits.jpg',
    audioTrack: {
      roomId: 'barriers',
      title: 'Briser les obstacles physiques et numériques',
      durationLabel: '0:40',
      narration:
        'Cette exposition spéciale transforme les barrières d’accessibilité en briques à briser. Jouez directement sur la borne casse-briques ou en mode clavier accessible pour inscrire votre nom au palmarès du musée.',
    },
  },
  {
    id: 'sport',
    code: 'SALLE V',
    route: '/sport-advisor',
    title: 'Galerie Innovation : Sport Circulaire',
    subtitle: 'Vélos Gravel réparables & textiles sportifs durables',
    wing: 'Aile Sud — Atelier Decathlon 2046',
    image: '/images/artifact-gravel-bike.jpg',
    audioTrack: {
      roomId: 'sport',
      title: 'Concevoir pour durer, réparer et transmettre',
      durationLabel: '0:45',
      narration:
        'Dans cette galerie d’ingénierie sportive, explorez les points interactifs du vélo Gravel en acier chromoly et des chaussettes en mérinos recyclé. Configurez ensuite l’équipement adapté à votre morphologie et à sa seconde vie.',
    },
  },
  {
    id: 'horizon',
    code: 'COUPOLE VI',
    route: '/horizon-2046',
    title: 'Salle Finale : Horizon 2046',
    subtitle: 'Contemplation, synthèse des futurs & promesses citoyennes',
    wing: 'Coupole Panoramique',
    image: '/images/horizon-2046-dome.jpg',
    audioTrack: {
      roomId: 'horizon',
      title: 'Ce que nous construisons dès ce soir',
      durationLabel: '0:50',
      narration:
        'Vous voici sous la Coupole Finale, face à l’horizon 2046. Les inventions que vous venez de contempler n’existent pas par magie : elles commencent par les choix concrets que vous emportez avec vous en sortant du musée.',
    },
  },
]

interface MuseumExperienceContextValue {
  visitedRoomIds: string[]
  markRoomVisited: (roomId: string) => void
  savedArtifacts: SavedArtifact[]
  toggleSaveArtifact: (artifact: Omit<SavedArtifact, 'savedAt'>) => void
  isArtifactSaved: (id: string) => boolean
  floorPlanOpen: boolean
  setFloorPlanOpen: (open: boolean) => void
  activeAudio: AudioTrack | null
  isSpeaking: boolean
  playAudio: (track: AudioTrack) => void
  stopAudio: () => void
  activeTourId: string | null
  setActiveTourId: (tourId: string | null) => void
}

const VISITED_KEY = 'humanity2046_visited_rooms'
const COLLECTION_KEY = 'humanity2046_personal_collection'

const MuseumExperienceContext = createContext<MuseumExperienceContextValue | null>(null)

export function MuseumExperienceProvider({ children }: { children: ReactNode }) {
  const [visitedRoomIds, setVisitedRoomIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(VISITED_KEY)
      return raw ? (JSON.parse(raw) as string[]) : ['entrance']
    } catch {
      return ['entrance']
    }
  })

  const [savedArtifacts, setSavedArtifacts] = useState<SavedArtifact[]>(() => {
    try {
      const raw = localStorage.getItem(COLLECTION_KEY)
      return raw ? (JSON.parse(raw) as SavedArtifact[]) : []
    } catch {
      return []
    }
  })

  const [floorPlanOpen, setFloorPlanOpen] = useState(false)
  const [activeAudio, setActiveAudio] = useState<AudioTrack | null>(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [activeTourId, setActiveTourId] = useState<string | null>(null)

  const markRoomVisited = useCallback((roomId: string) => {
    setVisitedRoomIds((prev) => {
      if (prev.includes(roomId)) return prev
      const next = [...prev, roomId]
      localStorage.setItem(VISITED_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const toggleSaveArtifact = useCallback((artifact: Omit<SavedArtifact, 'savedAt'>) => {
    setSavedArtifacts((prev) => {
      const exists = prev.some((item) => item.id === artifact.id)
      const next = exists
        ? prev.filter((item) => item.id !== artifact.id)
        : [{ ...artifact, savedAt: new Date().toISOString() }, ...prev]
      localStorage.setItem(COLLECTION_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const isArtifactSaved = useCallback(
    (id: string) => savedArtifacts.some((item) => item.id === id),
    [savedArtifacts],
  )

  const stopAudio = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
    setActiveAudio(null)
  }, [])

  const playAudio = useCallback(
    (track: AudioTrack) => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(track.narration)
        utterance.lang = 'fr-FR'
        utterance.rate = 0.98
        utterance.onend = () => setIsSpeaking(false)
        utterance.onerror = () => setIsSpeaking(false)
        setActiveAudio(track)
        setIsSpeaking(true)
        window.speechSynthesis.speak(utterance)
      } else {
        setActiveAudio(track)
        setIsSpeaking(true)
      }
    },
    [],
  )

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  return (
    <MuseumExperienceContext.Provider
      value={{
        visitedRoomIds,
        markRoomVisited,
        savedArtifacts,
        toggleSaveArtifact,
        isArtifactSaved,
        floorPlanOpen,
        setFloorPlanOpen,
        activeAudio,
        isSpeaking,
        playAudio,
        stopAudio,
        activeTourId,
        setActiveTourId,
      }}
    >
      {children}
    </MuseumExperienceContext.Provider>
  )
}

export function useMuseumExperience() {
  const ctx = useContext(MuseumExperienceContext)
  if (!ctx) throw new Error('useMuseumExperience must be used inside MuseumExperienceProvider')
  return ctx
}
