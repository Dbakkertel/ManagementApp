import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { StoreProvider } from './data/store'
import CommandPalette from './components/CommandPalette'
import Tafel from './pages/Tafel'
import Notule from './pages/Notule'

function ScrollReset() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <StoreProvider>
      <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollReset />
        <CommandPalette />
        <Routes>
          <Route path="/" element={<Tafel />} />
          <Route path="/notulen/:id" element={<Notule />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </MotionConfig>
    </StoreProvider>
  )
}
