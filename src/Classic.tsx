import Background from './components/Background'
import Hero from './components/Hero'
import About from './components/About'
import Projects from './components/Projects'
import { hasWebGL } from './webgl'
import './classic.css'

/** The original portfolio, served at /classic */
export default function Classic() {
  return (
    <>
      <Background />
      <main>
        <Hero />
        <About />
        <Projects />
      </main>
      {/* Without WebGL the kit would only send them straight back here */}
      {hasWebGL && (
        <a className="back-to-kit" href="/">
          Back to the kit
        </a>
      )}
    </>
  )
}
