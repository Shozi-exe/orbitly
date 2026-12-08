import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AGENCY } from '../data/agency'
import { useTheme } from '../theme'

gsap.registerPlugin(ScrollTrigger)

export function FluidSection() {
  const [activeIdx, setActiveIdx] = useState(0)
  const { resolved } = useTheme()
  const themeRef = useRef(resolved)
  themeRef.current = resolved
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const desktopBarRef = useRef<HTMLDivElement>(null)
  const desktopHeadRef = useRef<HTMLDivElement>(null)
  const mobileBarRef = useRef<HTMLDivElement>(null)
  const mobileHeadRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = (canvas.width = canvas.offsetWidth)
    let h = (canvas.height = canvas.offsetHeight)
    let raf = 0
    let t = 0
    let visible = false

    const gsapCtx = gsap.context(() => {
      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      })

      headerTl
        .from('.process-eyebrow', {
          y: 18,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
        })
        .from(
          '.process-rule',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.85,
            ease: 'power3.inOut',
          },
          '-=0.45'
        )
        .from(
          '.process-title-line',
          {
            yPercent: 115,
            duration: 1,
            ease: 'power4.out',
          },
          '-=0.6'
        )

      const lastStepRef = { current: 0 }
      const prog = { p: 0 }
      const pinTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=1800',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      pinTl.to(prog, {
        p: 1,
        ease: 'none',
        onUpdate: () => {
          const p = prog.p
          const step = Math.min(
            AGENCY.process.length - 1,
            Math.round(p * (AGENCY.process.length - 1))
          )
          if (step !== lastStepRef.current) {
            lastStepRef.current = step
            setActiveIdx(step)
          }

          const pct = `${p * 100}%`
          if (desktopBarRef.current) {
            desktopBarRef.current.style.width = pct
          }
          if (desktopHeadRef.current) {
            desktopHeadRef.current.style.left = pct
            desktopHeadRef.current.style.opacity = p > 0.005 ? '1' : '0'
          }
          if (mobileBarRef.current) {
            mobileBarRef.current.style.height = pct
          }
          if (mobileHeadRef.current) {
            mobileHeadRef.current.style.top = pct
            mobileHeadRef.current.style.opacity = p > 0.005 ? '1' : '0'
          }
        },
      })
    }, sectionRef)

    const onResize = () => {
      if (!canvas) return
      w = canvas.width = canvas.offsetWidth
      h = canvas.height = canvas.offsetHeight
    }

    const draw = () => {
      if (!visible) return
      t += 0.01

      const isLight = themeRef.current === 'light'
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter'

      const streams = w < 768 ? 26 : 52
      for (let i = 0; i < streams; i++) {
        const lane = (i / streams) * 0.78 + 0.11
        const prog = ((t * (0.12 + (i % 4) * 0.03) + i * 0.17) % 1.24) - 0.12
        const x1 = prog * w
        const x2 = x1 + 85 + (i % 4) * 32
        const y1 = h * lane + Math.sin(x1 * 0.004 + t + i * 0.25) * 32
        const y2 = h * lane + Math.sin(x2 * 0.004 + t + i * 0.25) * 32

        const g = ctx.createLinearGradient(x1, y1, x2, y2)
        const mod = i % 5
        const color =
          mod === 0
            ? isLight ? '46, 71, 184' : '132, 169, 140'
            : mod === 2
              ? '255, 107, 53'
              : isLight ? '17, 19, 24' : '243, 241, 236'
        const alpha = isLight
          ? mod === 0 ? 0.13 : mod === 2 ? 0.16 : 0.09
          : mod === 0 ? 0.09 : mod === 2 ? 0.11 : 0.065

        g.addColorStop(0, `rgba(${color}, 0)`)
        g.addColorStop(0.5, `rgba(${color}, ${alpha})`)
        g.addColorStop(1, `rgba(${color}, 0)`)

        ctx.strokeStyle = g
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }

      ctx.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(draw)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        cancelAnimationFrame(raf)
        if (visible) draw()
      },
      { threshold: 0.02 }
    )

    io.observe(canvas)
    window.addEventListener('resize', onResize)

    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      gsapCtx.revert()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const activeStep = AGENCY.process[activeIdx]

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative h-screen overflow-hidden bg-[var(--bg)] flex flex-col justify-start pt-36 md:pt-24 md:justify-center pb-10 transition-colors duration-300"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[var(--bg)] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg)] to-transparent z-10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[20%] right-[-10%] w-[260px] h-[260px] md:w-[360px] md:h-[360px] rounded-full bg-[#FF6B35]/[0.08] blur-[60px] z-0"
      />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 md:right-14 bottom-4 md:bottom-8 font-serif italic font-normal text-[10rem] md:text-[16rem] leading-none tracking-[-0.04em] text-[#FF6B35]/[0.08] select-none z-10 transition-all duration-500"
        >
          {activeStep.number}
        </div>

      <div className="relative z-20 max-w-7xl w-full mx-auto px-6 md:px-12">
        <div className="mb-10 md:mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div className="process-eyebrow flex items-center gap-4 mb-2.5">
              <span className="font-nav font-semibold text-xs md:text-sm tracking-[0.18em] text-[#FF6B35] shrink-0">
                02
              </span>
              <div className="process-rule h-px w-32 md:w-56 bg-[var(--border)]" />
            </div>
            <h2 className="font-display font-medium text-[clamp(2rem,4.4vw,3.75rem)] leading-[0.98] tracking-[-0.04em] text-[var(--fg)]">
              <span className="block reveal-mask pb-[0.14em] -mb-[0.14em]">
                <span className="process-title-line block">
                  How ideas{' '}
                  <span className="font-serif italic font-normal text-[1.08em] tracking-[-0.015em] text-[#FF6B35]">
                    ship
                  </span>
                  .
                </span>
              </span>
            </h2>
          </div>

          <div className="self-start md:self-auto font-serif italic text-2xl md:text-3xl leading-none text-[var(--fg-muted)] select-none">
            {activeStep.phase}
          </div>
        </div>

        <div className="hidden md:block relative w-full py-20">
          <div className="relative w-full h-10">
            <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-1/2 -translate-y-1/2 h-[2px]">
              <div className="absolute inset-0 bg-[var(--border)]" />
              <div
                ref={desktopBarRef}
                className="absolute left-0 inset-y-0 bg-gradient-to-r from-[var(--fg)]/75 via-[#FF6B35] to-[#FF6B35] shadow-[0_0_12px_rgba(255,107,53,0.45)]"
                style={{ width: '0%' }}
              />
              <div
                ref={desktopHeadRef}
                aria-hidden="true"
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#FF6B35] shadow-[0_0_16px_4px_rgba(255,107,53,0.75)] z-20"
                style={{ left: '0%', opacity: 0 }}
              />
            </div>

            {AGENCY.process.map((step, idx) => {
              const reached = activeIdx >= idx
              const current = activeIdx === idx

              return (
                <div
                  key={step.number}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 cursor-pointer group z-10"
                  style={{ left: `${12.5 + idx * 25}%` }}
                >
                  <span
                    className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-7 font-mono text-[11px] tracking-[0.26em] transition-colors duration-300 ${
                      current
                        ? 'text-[#FF6B35]'
                        : reached
                          ? 'text-[var(--fg)]/85'
                          : 'text-[var(--fg-muted)]/55'
                    }`}
                  >
                    {step.number}
                  </span>

                  {current && (
                    <span className="absolute inset-[-6px] rounded-full border border-[#FF6B35]/50 animate-ping pointer-events-none" />
                  )}
                  <span
                    className={`block w-full h-full rotate-45 border-[1.5px] transition-all duration-400 bg-[var(--bg)] ${
                      current
                        ? 'scale-115 border-[#FF6B35] bg-[#FF6B35] shadow-[0_0_14px_rgba(255,107,53,0.7)]'
                        : reached
                          ? 'border-[var(--fg)]/80'
                          : 'border-[var(--border)] group-hover:border-[var(--fg)]/45'
                    }`}
                  />

                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-7 text-center w-[150px] lg:w-[210px] px-1">
                    <h3
                      className={`font-nav font-semibold uppercase text-[13px] lg:text-lg leading-tight tracking-[-0.01em] transition-colors duration-300 ${
                        current
                          ? 'text-[var(--fg)]'
                          : reached
                            ? 'text-[var(--fg)]/80'
                            : 'text-[var(--fg)]/35 group-hover:text-[var(--fg)]/65'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <span
                      className={`block mt-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-opacity duration-300 ${
                        current ? 'opacity-90 text-[#FF6B35]' : 'opacity-50 text-[var(--fg-muted)]'
                      }`}
                    >
                      {step.duration}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="md:hidden relative pl-9 max-w-md my-20">
          <div className="pointer-events-none absolute left-3 -translate-x-1/2 top-6 bottom-6 w-[2px] bg-[var(--border)]">
            <div
              ref={mobileBarRef}
              className="w-full bg-gradient-to-b from-[var(--fg)]/75 via-[#FF6B35] to-[#FF6B35]"
              style={{ height: '0%' }}
            />
            <div
              ref={mobileHeadRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FF6B35] shadow-[0_0_12px_3px_rgba(255,107,53,0.75)] z-20"
              style={{ top: '0%', opacity: 0 }}
            />
          </div>

          <div className="flex flex-col gap-5">
            {AGENCY.process.map((step, idx) => {
              const reached = activeIdx >= idx
              const current = activeIdx === idx
              return (
                <div
                  key={step.number}
                  onClick={() => setActiveIdx(idx)}
                  className="relative h-12 flex items-center justify-between cursor-pointer"
                >
                  <span
                    className={`absolute -left-6 -translate-x-1/2 top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 border-[1.5px] bg-[var(--bg)] transition-all duration-300 z-10 ${
                      current
                        ? 'scale-115 border-[#FF6B35] bg-[#FF6B35] shadow-[0_0_12px_rgba(255,107,53,0.65)]'
                        : reached
                          ? 'border-[var(--fg)]/80'
                          : 'border-[var(--border)]'
                    }`}
                  />
                  <div className="flex items-baseline gap-3">
                    <span
                      className={`font-mono text-xs tracking-[0.22em] leading-none ${
                        current
                          ? 'text-[#FF6B35]'
                          : reached
                            ? 'text-[var(--fg)]/80'
                            : 'text-[var(--fg-muted)]/55'
                      }`}
                    >
                      {step.number}
                    </span>
                    <h3
                      className={`font-nav font-semibold uppercase text-lg tracking-[-0.01em] transition-colors ${
                        current || reached ? 'text-[var(--fg)]' : 'text-[var(--fg)]/40'
                      }`}
                    >
                      {step.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--fg-muted)]/75">
                    {step.duration}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
