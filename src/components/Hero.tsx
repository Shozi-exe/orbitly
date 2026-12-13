import { useEffect, useRef, useMemo } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import { ParticleBlob } from './ParticleBlob'
import { useTheme } from '../theme'

gsap.registerPlugin(ScrollTrigger)

export function Hero() {
  const rootRef = useRef<HTMLElement>(null)
  const { resolved } = useTheme()
  const isLight = resolved === 'light'

  const ctaStyle = useMemo(() => ({
    background: isLight
      ? 'rgba(255, 255, 255, 0.35)'
      : 'linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.025) 50%, rgba(255, 255, 255, 0.07) 100%)',
    backdropFilter: isLight ? 'blur(28px) saturate(150%)' : 'blur(6px) saturate(175%)',
    WebkitBackdropFilter: isLight ? 'blur(28px) saturate(150%)' : 'blur(6px) saturate(175%)',
    boxShadow: isLight
      ? '0 24px 48px -14px rgba(17, 19, 24, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(0, 0, 0, 0.03)'
      : '0 18px 40px -10px rgba(0, 0, 0, 0.55), inset 0 1px 2px rgba(255, 255, 255, 0.5), inset 1px 0 4px rgba(255, 255, 255, 0.16), inset 0 -2px 6px rgba(132, 169, 140, 0.24)',
  }), [isLight])

  const ctaBorderStyle = useMemo(() => ({
    background: isLight
      ? 'linear-gradient(135deg, rgba(17,19,24,0.22) 0%, rgba(17,19,24,0.06) 35%, rgba(46,71,184,0.35) 65%, rgba(255,107,53,0.45) 100%)'
      : 'linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.14) 35%, rgba(163,196,170,0.28) 65%, rgba(132,169,140,0.55) 100%)',
    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
  }), [isLight])

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

      tl.from('.hero-canvas', {
        opacity: 0,
        scale: 0.94,
        duration: 1.4,
      })
        .from(
          '.hero-ink',
          {
            opacity: 0,
            filter: 'blur(14px)',
            y: 12,
            scale: 0.97,
            duration: 1.25,
            stagger: 0.14,
            clearProps: 'filter,transform',
          },
          '-=1.05'
        )
        .from(
          '.hero-cta',
          {
            opacity: 0,
            filter: 'blur(6px)',
            y: 10,
            duration: 0.9,
            clearProps: 'filter,transform',
          },
          '-=0.55'
        )

      gsap.to('.hero-parallax', {
        yPercent: -12,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative min-h-screen flex items-start min-[450px]:items-center pt-[224px] pb-12 min-[450px]:pt-24 md:pt-28 min-[450px]:pb-12 max-[450px]:pt-[200px] max-[450px]:pb-8 overflow-hidden bg-[var(--bg)] transition-colors duration-300"
    >
      <div className="hero-canvas absolute inset-0 pointer-events-none">
        <ParticleBlob />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-[var(--bg)]"
        />
      </div>

      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 md:px-12">
        <div className="hero-parallax flex flex-col items-start text-left">
          <h1 className="font-display font-medium text-[clamp(3.1rem,6.6vw,6.25rem)] leading-[0.98] tracking-[-0.04em] max-[450px]:leading-[1.02] max-[450px]:tracking-[-0.03em] text-[var(--fg)]">
            <span className="block">
              <span className="hero-ink inline-block">Digital</span>{' '}
              <span className="hero-ink inline-block font-serif italic font-normal text-[1.08em] tracking-[-0.015em] text-[#FF6B35]">
                products
              </span>
            </span>
            <span className="block">
              <span className="hero-ink inline-block">built</span>{' '}
              <span className="hero-ink inline-block">with</span>
            </span>
            <span className="block">
              <span className="hero-ink inline-block opacity-90">
                restraint.
              </span>
            </span>
          </h1>

          <p className="hero-ink mt-6 max-w-xl text-sm md:text-base text-[var(--fg-muted)] leading-relaxed">
            orbitly is a web development, SEO, and digital marketing studio specializing in visual language, production engineering, and motion design to elevate modern digital products.
          </p>

          <div className="hero-cta mt-7 sm:mt-9 md:mt-12 max-[450px]:mt-5">
            <a
              href="#contact"
              className="group relative isolate inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 md:px-7 md:py-3.5 rounded-full text-[11px] md:text-xs font-mono uppercase tracking-[0.16em] text-[var(--fg)] overflow-hidden transition-all duration-300 hover:scale-[1.03]"
              style={ctaStyle}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full p-[1.5px]"
                style={ctaBorderStyle}
              />
              <span className="relative z-10">Start a project</span>
              <ArrowUpRight className="relative z-10 w-4 h-4 text-[var(--accent-sage)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}