import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import PageTransition from './components/PageTransition.jsx'
// import MouseFx from './components/MouseFx.jsx'
import PixelSnow from './components/PixelSnow.jsx'
import LetterGlitch from './components/LetterGlitch.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Projects from './pages/Projects.jsx'
import ProjectDetail from './pages/ProjectDetail.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <>
      <div className="bg-fx bg-fx--glitch" aria-hidden="true">
        <LetterGlitch
          glitchColors={['#7fa7c9', '#a9c7e2', '#e8a94b']}
          baseColor="#7fa7c9"
          baseOpacity={0.08}
          glitchAmount={0.05}
          speed={0.6}
          flow={0.25}
          density={0.85}
          interactive={false}
        />
      </div>
      <div className="bg-fx bg-fx--snow" aria-hidden="true">
        <PixelSnow
          color="#c6d2e2"
          density={0.35}
          speed={0.8}
          wind={0.15}
          sway={0.4}
          flakeSize={0.8}
          pixelSize={2}
          glow={0.25}
          opacity={0.3}
          mouseInteraction={false}
        />
      </div>
      {/* <MouseFx /> */}
      <PageTransition>
        {(location) => (
          <Routes location={location}>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/:slug" element={<ProjectDetail />} />
              <Route path="contact" element={<Contact />} />

              <Route path="es">
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="projects" element={<Projects />} />
                <Route path="projects/:slug" element={<ProjectDetail />} />
                <Route path="contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        )}
      </PageTransition>
      <div className="crt" aria-hidden="true" />
    </>
  )
}
