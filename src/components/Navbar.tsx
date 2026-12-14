import { useState, useEffect, useRef, useCallback } from 'react'
import gsap from 'gsap'
import { useTheme } from '../theme'

const NAV_LINKS = [
  { label: 'Home', num: '01', href: '#hero' },
  { label: 'Capabilities', num: '02', href: '#services' },
  { label: 'Process', num: '03', href: '#process' },
  { label: 'Contact', num: '04', href: '#contact' },
]

/* ─────────────────────────────────────────────────────────
   BACTERIA BLOB WIPE
   ─────────────────────────────────────────────────────────
   Uses requestAnimationFrame to continuously rebuild the
   SVG path each frame. Each of the N control points sits
   on a circle whose radius oscillates with its own sine
   wave (unique frequency + phase). Catmull-Rom splines
   keep the outline silky smooth.

   Phase 1 (0 → expandMs):  blob grows from 0 → maxR
   Phase 2 (expandMs → +holdMs): blob sits at full size,
     edges keep wobbling, theme flips at 65% of expand.
   Phase 3 (hold → +fadeMs): svg fades out.
──────────────────────────────────────────────────────────*/
const N_POINTS   = 16   // control points – rounder & smoother
const EXPAND_MS  = 750  // smooth, responsive organic expansion
const HOLD_MS    = 120  // brief pause at full size before fading
const FADE_MS    = 450  // gentle fade-out

// Smooth-step (3t²-2t³) – gentle s-curve, no overshoot
function smoothStep(t: number) {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}

// Catmull-Rom → cubic bezier helper (tension 0.38)
function catmullToBezier(pts: [number, number][]) {
  const n = pts.length
  const tension = 0.38
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    const cp1x = p1[0] + (p2[0] - p0[0]) * tension
    const cp1y = p1[1] + (p2[1] - p0[1]) * tension
    const cp2x = p2[0] - (p3[0] - p1[0]) * tension
    const cp2y = p2[1] - (p3[1] - p1[1]) * tension
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return d + ' Z'
}

function useBlobWipe() {
  const svgRef  = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const rafRef  = useRef<number>(0)
  const isAnim  = useRef(false)

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const trigger = useCallback(
    (incomingBg: string, originEl: HTMLElement | null, onMidpoint: () => void) => {
      if (isAnim.current) return
      isAnim.current = true

      const svg  = svgRef.current
      const path = pathRef.current
      if (!svg || !path) { onMidpoint(); isAnim.current = false; return }

      // Capture in non-nullable local refs so TS is happy inside rAF callbacks
      const svgEl  = svg
      const pathEl = path

      const W = window.innerWidth
      const H = window.innerHeight
      const rect = originEl?.getBoundingClientRect()
      const cx = rect ? rect.left + rect.width / 2 : W / 2
      const cy = rect ? rect.top  + rect.height / 2 : H / 2
      // radius big enough to cover entire viewport from origin
      const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.12

      // Per-point randomised oscillation parameters (stable per wipe call)
      const phases = Array.from({ length: N_POINTS }, () => Math.random() * Math.PI * 2)
      const freqs  = Array.from({ length: N_POINTS }, () => 0.55 + Math.random() * 0.55)
      const amps   = Array.from({ length: N_POINTS }, () => 0.055 + Math.random() * 0.065)

      pathEl.setAttribute('fill', incomingBg)
      svgEl.style.display = 'block'
      svgEl.style.opacity = '1'

      let midFired = false
      const start  = performance.now()

      // Build the wobbly path for a given base radius at time t (ms)
      function buildPath(t: number, r: number): string {
        const pts: [number, number][] = []
        for (let i = 0; i < N_POINTS; i++) {
          const angle  = (i / N_POINTS) * Math.PI * 2 - Math.PI / 2
          // living wobble: each point pulses at its own freq & phase
          const wobble = 1 + amps[i] * Math.sin(freqs[i] * t * 0.001 + phases[i])
          const radius = r * wobble
          pts.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius])
        }
        return catmullToBezier(pts)
      }

      function frame(now: number) {
        const e = now - start

        if (e < EXPAND_MS) {
          // Growing phase
          const r = maxR * smoothStep(e / EXPAND_MS)
          pathEl.setAttribute('d', buildPath(now, r))

          if (!midFired && e / EXPAND_MS > 0.62) {
            midFired = true
            onMidpoint()         // flip the actual theme here
          }

          rafRef.current = requestAnimationFrame(frame)

        } else if (e < EXPAND_MS + HOLD_MS) {
          // Hold phase – edges still alive at full size
          if (!midFired) { midFired = true; onMidpoint() }
          pathEl.setAttribute('d', buildPath(now, maxR))
          rafRef.current = requestAnimationFrame(frame)

        } else {
          // Fade-out phase
          const fe = e - EXPAND_MS - HOLD_MS
          if (fe < FADE_MS) {
            svgEl.style.opacity = (1 - smoothStep(fe / FADE_MS)).toString()
            pathEl.setAttribute('d', buildPath(now, maxR))
            rafRef.current = requestAnimationFrame(frame)
          } else {
            // Done – reset quietly
            svgEl.style.display  = 'none'
            svgEl.style.opacity  = '1'
            isAnim.current = false
          }
        }
      }

      rafRef.current = requestAnimationFrame(frame)
    },
    []
  )

  return { svgRef, pathRef, trigger }
}

/* ─────────────────────────────────────────────────────────
   SUN / MOON ICON TOGGLE
──────────────────────────────────────────────────────────*/
interface ThemeToggleProps {
  btnRef: React.RefObject<HTMLButtonElement | null>
}

function ThemeToggle({ btnRef }: ThemeToggleProps) {
  const { resolved, setMode } = useTheme()
  const { svgRef, pathRef, trigger } = useBlobWipe()
  const isDark = resolved === 'dark'

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault()
    const next = isDark ? 'light' : 'dark'
    const bg   = next === 'dark' ? '#121316' : '#DFE2E7'
    trigger(bg, btnRef.current, () => setMode(next))
  }

  return (
    <>
      {/* Full-screen animated blob overlay */}
      <svg
        ref={svgRef}
        aria-hidden="true"
        focusable="false"
        style={{
          display: 'none',
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 9998,
          pointerEvents: 'none',
          overflow: 'visible',
        }}
      >
        <path ref={pathRef} />
      </svg>

      {/* Icon button */}
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="relative w-9 h-9 flex items-center justify-center cursor-pointer pointer-events-auto"
      >
        {/* ── Sun ── */}
        <svg
          viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
          style={{
            position: 'absolute', width: 20, height: 20,
            opacity: isDark ? 0 : 1,
            transform: isDark ? 'scale(0.5) rotate(-60deg)' : 'scale(1) rotate(0deg)',
            transition: 'opacity 0.5s cubic-bezier(0.4,0,0.2,1), transform 0.5s cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <circle cx="14" cy="14" r="4.6" stroke="var(--fg)" strokeWidth="1.4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180
            return (
              <line key={deg}
                x1={14 + Math.cos(rad) * 7}   y1={14 + Math.sin(rad) * 7}
                x2={14 + Math.cos(rad) * 9.6} y2={14 + Math.sin(rad) * 9.6}
                stroke="var(--fg)" strokeWidth="1.4" strokeLinecap="round" />
            )
          })}
        </svg>

        {/* ── Moon – pure masked crescent, no stars ── */}
        <svg
          viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
          style={{
            position: 'absolute', width: 20, height: 20,
            opacity: isDark ? 1 : 0,
            transform: isDark ? 'scale(1) rotate(0deg)' : 'scale(0.5) rotate(60deg)',
            transition: 'opacity 0.5s cubic-bezier(0.4,0,0.2,1), transform 0.5s cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <defs>
            <mask id="crescent-mask">
              <circle cx="13.5" cy="14" r="7.5" fill="white" />
              <circle cx="17.8" cy="10.8" r="6.6" fill="black" />
            </mask>
          </defs>
          <circle cx="13.5" cy="14" r="7.5" fill="var(--fg)" mask="url(#crescent-mask)" />
        </svg>
      </button>
    </>
  )
}

/* ─────────────────────────────────────────────────────────
   NAVBAR
──────────────────────────────────────────────────────────*/
export function Navbar() {
  const [open, setOpen]       = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  const headerRef  = useRef<HTMLElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const toggleRef  = useRef<HTMLButtonElement>(null)

  /* ── entry animation ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ delay: 0.35 })
        .from('.orbit-ring', {
          opacity: 0, filter: 'blur(10px)', scale: 0.94,
          duration: 0.9, ease: 'power2.out', clearProps: 'filter,transform',
        }, 0)
        .fromTo('.orbit-sweep',
          { strokeDashoffset: 90 },
          { strokeDashoffset: 0, duration: 2.2, ease: 'power2.out' },
          '>-0.35'
        )
        .from('.orbitly-char', {
          opacity: 0, filter: 'blur(10px)', y: 8, scale: 0.94,
          duration: 0.7, stagger: 0.085, ease: 'power3.out', clearProps: 'filter,transform',
        }, 0.1)
        .from('.menu-bar-wrap', {
          scaleX: 0, transformOrigin: 'right center',
          duration: 0.75, stagger: 0.12, ease: 'power3.out', clearProps: 'transform',
        }, 0.15)
    }, headerRef)
    return () => ctx.revert()
  }, [])

  /* ── overlay open / close ── */
  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return
    gsap.killTweensOf([overlay, '.menu-link-item'])

    if (open) {
      document.body.style.overflow = 'hidden'
      overlay.inert = false
      overlay.removeAttribute('aria-hidden')
      gsap.timeline()
        .set(overlay, { display: 'flex' })
        .fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.38, ease: 'power2.out' })
        .fromTo('.menu-link-item',
          { yPercent: 115, skewY: 2.5 },
          { yPercent: 0, skewY: 0, duration: 0.75, stagger: 0.065, ease: 'power4.out', force3D: true, clearProps: 'transform' },
          '-=0.18'
        )
    } else {
      document.body.style.overflow = ''
      overlay.inert = true
      overlay.setAttribute('aria-hidden', 'true')
      gsap.to(overlay, {
        opacity: 0, duration: 0.3, ease: 'power2.inOut',
        onComplete: () => gsap.set(overlay, { display: 'none' }),
      })
    }
  }, [open])

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 inset-x-0 z-50 px-6 md:px-12 pt-3 pb-4 md:pt-4 md:pb-5 pointer-events-none"
      >
        <div className="relative z-10">
          <a
            href="#hero"
            className="sr-only"
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              padding: 0,
              margin: '-1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              border: 0,
            }}
          >
            Skip to main content
          </a>
        </div>
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          {/* Logo */}
          <a href="#hero" onClick={(e) => { e.preventDefault(); setOpen(false); window.scrollTo(0, 0); window.location.reload() }}
            aria-label="orbitly home"
            className="top-bar-item pointer-events-auto inline-flex items-center gap-2 md:gap-2.5 cursor-pointer">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8 min-[400px]:w-9 min-[400px]:h-9 md:w-[42px] md:h-[42px] shrink-0">
              <defs>
                <mask id="orbit-back-mask">
                  <rect x="0" y="0" width="40" height="40" fill="white" />
                  <circle cx="20" cy="20" r="12.5" fill="black" />
                </mask>
                <clipPath id="orbit-front-clip">
                  <rect x="0" y="20.8" width="40" height="20" transform="rotate(-22 20 20)" />
                </clipPath>
              </defs>
              <g mask="url(#orbit-back-mask)">
                <path className="orbit-sweep"
                  d="M 20 15.2 A 17 5.6 0 1 1 20 26.4 A 17 5.6 0 1 1 20 15.2"
                  stroke="#FF6B35" strokeWidth="3.4" strokeLinecap="round"
                  strokeDasharray="90" strokeDashoffset="90" transform="rotate(-22 20 20)" />
              </g>
              <circle className="orbit-ring" cx="20" cy="20" r="10" stroke="var(--fg)" strokeWidth="5" />
              <g clipPath="url(#orbit-front-clip)">
                <path className="orbit-sweep"
                  d="M 20 15.2 A 17 5.6 0 1 1 20 26.4 A 17 5.6 0 1 1 20 15.2"
                  stroke="#FF6B35" strokeWidth="3.4" strokeLinecap="round"
                  strokeDasharray="90" strokeDashoffset="90" transform="rotate(-22 20 20)" />
              </g>
            </svg>
            <span className="inline-flex font-display font-semibold text-[1.15rem] md:text-lg leading-none tracking-[-0.02em] text-[var(--fg)]">
              {'orbitly'.split('').map((ch, idx) => (
                <span key={idx} className="orbitly-char inline-block">{ch}</span>
              ))}
            </span>
          </a>

          {/* Right: theme + hamburger */}
          <div className="top-bar-item pointer-events-auto flex items-center gap-5">
            <ThemeToggle btnRef={toggleRef} />
            <button type="button" onClick={() => setOpen((p) => !p)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="site-nav-overlay"
              className="group flex items-center cursor-pointer">
              <span className="relative w-6 h-[13px] flex flex-col justify-between">
                <span className="menu-bar-wrap block w-full">
                  <span className={`block h-[1.5px] w-full transition-all duration-300 origin-center ${
                    open ? 'translate-y-[6px] rotate-45 bg-[var(--accent-sage)]'
                         : 'bg-[var(--fg)] group-hover:w-4 group-hover:ml-auto'}`} />
                </span>
                <span className="menu-bar-wrap block w-full">
                  <span className={`block h-[1.5px] w-full transition-all duration-300 origin-center ${
                    open ? '-translate-y-[7px] -rotate-45 bg-[var(--accent-sage)]'
                         : 'bg-[var(--fg)] group-hover:w-6'}`} />
                </span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Nav overlay */}
      <div id="site-nav-overlay" ref={overlayRef} style={{ display: 'none', opacity: 0 }} inert aria-hidden="true"
        className="fixed inset-0 w-screen h-screen z-40 bg-[var(--bg-elevated)] flex-col items-center justify-center px-6 md:px-12 pt-24 md:pt-28 pb-12 transition-colors duration-300">
        <div className="max-w-7xl w-full mx-auto flex flex-col h-full justify-center">
          <nav className="w-full flex flex-col">
            {NAV_LINKS.map((link, idx) => {
              const dimmed = hovered !== null && hovered !== idx
              const active = hovered === idx
              return (
                <div key={link.href} className="overflow-hidden border-b border-[var(--border)]">
                  <a href={link.href}
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(false)
                      const target = document.querySelector(link.href)
                      if (target) {
                        target.scrollIntoView({ behavior: 'smooth' })
                      }
                    }}
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                    className={`menu-link-item flex items-baseline justify-between py-5 md:py-6 transition-opacity duration-300 ${dimmed ? 'opacity-25' : 'opacity-100'}`}>
                    <span className="flex items-baseline gap-5 md:gap-10">
                      <span className={`font-mono text-xs tracking-[0.2em] transition-colors duration-300 ${active ? 'text-[var(--accent-orange)]' : 'text-[var(--fg-muted)]'}`}>
                        {link.num}
                      </span>
                      <span className={`font-nav font-semibold uppercase text-[clamp(2.25rem,5.4vw,4.75rem)] leading-[1.02] tracking-[-0.03em] transition-all duration-300 ${
                        active ? 'translate-x-3 md:translate-x-6 text-[var(--accent-orange)]' : 'text-[var(--fg)]'}`}>
                        {link.label}
                      </span>
                    </span>
                    <span className={`hidden md:inline-block font-mono text-xs uppercase tracking-[0.2em] transition-all duration-300 ${
                      active ? 'opacity-100 translate-x-0 text-[var(--accent-orange)]' : 'opacity-0 -translate-x-3 text-[var(--fg-muted)]'}`}>
                      Explore →
                    </span>
                  </a>
                </div>
              )
            })}
          </nav>
        </div>
      </div>
    </>
  )
}
