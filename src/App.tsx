import { useEffect, lazy, Suspense } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { ThemeProvider } from './theme'

const WaveGallery = lazy(() => import('./components/WaveGallery').then(m => ({ default: m.WaveGallery })))
const FluidSection = lazy(() => import('./components/FluidSection').then(m => ({ default: m.FluidSection })))
const Contact = lazy(() => import('./components/Contact').then(m => ({ default: m.Contact })))
const Footer = lazy(() => import('./components/Footer').then(m => ({ default: m.Footer })))
const FaqSection = lazy(() => import('./components/FaqSection').then(m => ({ default: m.FaqSection })))
const ServicesSection = lazy(() => import('./components/ServicesSection').then(m => ({ default: m.ServicesSection })))

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true })

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)

    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      gsap.ticker.remove(updateLenis)
      lenis.destroy()
    }
  }, [])

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] transition-colors duration-300">
        <Navbar />
        <main>
          <Hero />
          <Suspense fallback={null}>
            <WaveGallery />
            <FluidSection />
            <Contact />
            <FaqSection />
            <ServicesSection />
          </Suspense>
        </main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </div>
    </ThemeProvider>
  )
}