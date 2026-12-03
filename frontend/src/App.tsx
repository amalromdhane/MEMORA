import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AccessibilityProvider } from './context/AccessibilityContext'
import { MuseumExperienceProvider } from './context/MuseumExperienceContext'
import { PassportProvider } from './context/PassportContext'
import { BarriersPage } from './pages/BarriersPage'
import { DetectivePage } from './pages/DetectivePage'
import { EntrancePage } from './pages/EntrancePage'
import { Horizon2046Page } from './pages/Horizon2046Page'
import { ImpactAIPage } from './pages/ImpactAIPage'
import { MuseumPage } from './pages/MuseumPage'
import { PassportPage } from './pages/PassportPage'
import { ReceptionHallPage } from './pages/ReceptionHallPage'
import { SportAdvisorPage } from './pages/SportAdvisorPage'

export function App() {
  return (
    <AccessibilityProvider>
      <PassportProvider>
        <MuseumExperienceProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<EntrancePage />} />
                <Route path="/hall" element={<ReceptionHallPage />} />
                <Route path="/museum" element={<MuseumPage />} />
                <Route path="/impact-ai" element={<ImpactAIPage />} />
                <Route path="/detective" element={<DetectivePage />} />
                <Route path="/barriers" element={<BarriersPage />} />
                <Route path="/sport-advisor" element={<SportAdvisorPage />} />
                <Route path="/horizon-2046" element={<Horizon2046Page />} />
                <Route path="/passport" element={<PassportPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </MuseumExperienceProvider>
      </PassportProvider>
    </AccessibilityProvider>
  )
}

export default App
