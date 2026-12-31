import { lazy, Suspense } from 'react'
import { hasWebGL } from './webgl'

const DrumKit = lazy(() => import('./drumkit/DrumKit'))
const Classic = lazy(() => import('./Classic'))

// Two pages, so the address is all the routing this needs. Links between them
// are ordinary links, which also shuts the 3D scene down cleanly.
let showClassic = /^\/classic(\/|$)/.test(window.location.pathname)

if (!showClassic && !hasWebGL) {
  window.history.replaceState(null, '', '/classic')
  showClassic = true
}

function App() {
  return <Suspense fallback={null}>{showClassic ? <Classic /> : <DrumKit />}</Suspense>
}

export default App
