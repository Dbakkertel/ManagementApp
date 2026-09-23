import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { StoreProvider, useStore } from './data/store'
import CommandPalette from './components/CommandPalette'
import AuthGate from './components/AuthGate'
import Splash from './components/Splash'
import Tafel from './pages/Tafel'
import Notule from './pages/Notule'

function ScrollReset() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/** In cloudmodus pas tekenen als de database binnen is. */
function Ready({ children }: { children: React.ReactNode }) {
  const { cloud } = useStore()
  if (cloud.enabled && !cloud.ready) {
    return cloud.error
      ? <Splash label={`Database niet bereikbaar: ${cloud.error}`} />
      : <Splash label="Vergadertafel laden…" />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <AuthGate>
      <StoreProvider>
        <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollReset />
          <Ready>
            <CommandPalette />
            <Routes>
              <Route path="/" element={<Tafel />} />
              <Route path="/notulen/:id" element={<Notule />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Ready>
        </BrowserRouter>
        </MotionConfig>
      </StoreProvider>
    </AuthGate>
  )
}
