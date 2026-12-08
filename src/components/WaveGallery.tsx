import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useTheme } from '../theme'

gsap.registerPlugin(ScrollTrigger)

const SKILLS = [
  {
    num: '01',
    title: 'Web Design',
    tag: 'UI / UX & Art Direction',
    deliverables: ['Visual Identity', 'Interactive Prototypes', 'Editorial UI', 'Motion Design'],
  },
  {
    num: '02',
    title: 'Web Dev',
    tag: 'React, TypeScript & Motion',
    deliverables: ['React / Next.js', 'TypeScript', 'GSAP & Lenis', 'Performance Arch.'],
  },
  {
    num: '03',
    title: 'Digital Marketing',
    tag: 'Growth & Conversion',
    deliverables: ['Funnel Strategy', 'Paid Campaigns', 'Analytics', 'CRO'],
  },
  {
    num: '04',
    title: 'Graphics Design',
    tag: 'Brand & Visual Systems',
    deliverables: ['Brand Identity', 'Art Direction', 'Print & Digital', 'Design Systems'],
  },
  {
    num: '05',
    title: 'SEO',
    tag: 'Technical & Organic Search',
    deliverables: ['Semantic HTML', 'Core Web Vitals', 'Link Building', 'Search Strategy'],
  },
]

export function WaveGallery() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolved } = useTheme()
  const isLight = resolved === 'light'
  const themeRef = useRef(resolved)
  themeRef.current = resolved
  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    const canvas = canvasRef.current
    if (!section || !track || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = (canvas.width = canvas.offsetWidth)
    let h = (canvas.height = canvas.offsetHeight)
    let raf = 0
    let t = 0
    let visible = false

    const scrollState = { progress: 0 }

    const gsapCtx = gsap.context(() => {
      const getScrollDist = () => Math.max(0, track.scrollWidth - window.innerWidth)

      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          toggleActions: 'play none none reverse',
        },
      })

      headerTl
        .from('.skills-eyebrow', {
          y: 18,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
        })
        .from(
          '.skills-rule',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.85,
            ease: 'power3.inOut',
          },
          '-=0.45'
        )
        .from(
          '.skills-title-line',
          {
            yPercent: 115,
            duration: 1,
            ease: 'power4.out',
          },
          '-=0.6'
        )

      gsap.from('.skills-track-wrap', {
        x: () => window.innerWidth * 0.16,
        y: 28,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 92%',
          end: 'top top',
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      })

      const horizTween = gsap.to(track, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getScrollDist()}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollState.progress = self.progress
          },
        },
      })

      gsap.utils.toArray<HTMLElement>('.skill-card').forEach((card, i) => {
        if (i === 0) return
        const textEls = card.querySelectorAll('.card-text-anim')
        gsap.fromTo(
          textEls,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizTween,
              start: 'left 88%',
              end: 'center 75%',
              scrub: 0.45,
            },
          }
        )
      })
    }, sectionRef)

    const onResize = () => {
      if (!canvas) return
      w = canvas.width = canvas.offsetWidth
      h = canvas.height = canvas.offsetHeight
    }

    const draw = () => {
      if (!visible) return
      t += 0.004

      const p = scrollState.progress
      const scrollPhase = p * 2.2

      const light = themeRef.current === 'light'
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = light ? 'source-over' : 'screen'
      ctx.shadowColor = light ? 'rgba(255, 107, 53, 0.14)' : 'rgba(255, 107, 53, 0.22)'
      ctx.shadowBlur = 12

      const ribbons = w < 768 ? 3 : 5
      for (let r = 0; r < ribbons; r++) {
        const offset = (r - (ribbons - 1) / 2) * h * 0.048
        const baseY = h * 0.46 + offset
        const amp = 18 + r * 5
        const freq = 0.002 + r * 0.00025
        const speed = t * (0.7 + r * 0.08) + scrollPhase * (0.8 + r * 0.06)

        ctx.beginPath()
        for (let step = 0; step <= w + 18; step += 18) {
          const x = Math.min(w, step)
          const y =
            baseY +
            Math.sin(x * freq + speed) * amp +
            Math.cos(x * freq * 1.6 - speed * 0.6) * (amp * 0.4)
          if (step === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }

        const isWarm = r === 1 || r === 2
        const grad = ctx.createLinearGradient(0, baseY - amp, w, baseY + amp)
        if (light) {
          if (isWarm) {
            grad.addColorStop(0, 'rgba(17, 19, 24, 0.08)')
            grad.addColorStop(0.45, 'rgba(255, 107, 53, 0.54)')
            grad.addColorStop(0.8, 'rgba(17, 19, 24, 0.22)')
            grad.addColorStop(1, 'rgba(46, 71, 184, 0.2)')
          } else {
            grad.addColorStop(0, 'rgba(46, 71, 184, 0.16)')
            grad.addColorStop(0.5, 'rgba(46, 71, 184, 0.4)')
            grad.addColorStop(0.85, 'rgba(17, 19, 24, 0.16)')
            grad.addColorStop(1, 'rgba(255, 107, 53, 0.16)')
          }
        } else if (isWarm) {
          grad.addColorStop(0, 'rgba(243, 241, 236, 0.08)')
          grad.addColorStop(0.45, 'rgba(255, 107, 53, 0.36)')
          grad.addColorStop(0.8, 'rgba(243, 241, 236, 0.24)')
          grad.addColorStop(1, 'rgba(132, 169, 140, 0.1)')
        } else {
          grad.addColorStop(0, 'rgba(132, 169, 140, 0.08)')
          grad.addColorStop(0.5, 'rgba(132, 169, 140, 0.26)')
          grad.addColorStop(0.85, 'rgba(243, 241, 236, 0.16)')
          grad.addColorStop(1, 'rgba(255, 107, 53, 0.08)')
        }
        ctx.strokeStyle = grad
        ctx.lineWidth = isWarm ? 1.8 : 1.3
        ctx.stroke()

        ctx.shadowBlur = 0
        ctx.lineTo(w, h)
        ctx.lineTo(0, h)
        ctx.closePath()
        const fill = ctx.createLinearGradient(0, baseY - amp, 0, h)
        fill.addColorStop(
          0,
          isWarm
            ? `rgba(255, 107, 53, ${light ? 0.055 : 0.035})`
            : `rgba(${light ? '46, 71, 184' : '132, 169, 140'}, ${light ? 0.05 : 0.025})`
        )
        fill.addColorStop(0.5, light ? 'rgba(223, 226, 231, 0)' : 'rgba(18, 19, 22, 0)')
        ctx.fillStyle = fill
        ctx.fill()
        ctx.shadowBlur = 12
      }

      ctx.shadowBlur = 0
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

  return (
    <section
      ref={sectionRef}
      id="services"
                  className="relative h-screen overflow-hidden bg-[var(--bg)] flex flex-col justify-start pt-36 md:pt-24 md:justify-center pb-10 transition-colors duration-300"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[var(--bg)] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[var(--bg)] to-transparent z-10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[20%] right-[-10%] w-[260px] h-[260px] md:w-[360px] md:h-[360px] rounded-full bg-[#FF6B35]/[0.08] blur-[60px] z-0"
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      <div className="skills-header relative z-20 max-w-7xl w-full mx-auto px-6 md:px-12 mb-4 md:mb-10">
        <div className="skills-eyebrow flex items-center gap-4 mb-2">
          <span className="font-nav font-semibold text-xs md:text-sm tracking-[0.18em] text-[#FF6B35] shrink-0">
            01
          </span>
          <div className="skills-rule h-px flex-1 max-w-xs bg-[var(--border)]" />
        </div>
        <h2 className="font-display font-medium text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.98] tracking-[-0.04em] text-[var(--fg)] pb-[0]">
          <span className="block reveal-mask pb-[0.14em] -mb-[0.14em]">
            <span className="skills-title-line block">
              What we{' '}
              <span className="font-serif italic font-normal text-[1.1em] tracking-[-0.015em] text-[#FF6B35]">
                craft
              </span>{' '}
              &amp; ship.
            </span>
          </span>
        </h2>
      </div>

      <div className="skills-track-wrap relative z-20 w-full will-change-transform overflow-hidden mt-40 md:mt-0">
        <div
          ref={trackRef}
          className="flex items-center gap-6 md:gap-10 pl-[6vw] md:pl-[10vw] w-max will-change-transform"
        >
          {SKILLS.map((skill) => (
            <article
              key={skill.num}
                            className="skill-card group relative isolate w-[85vw] md:w-[38vw] lg:w-[32vw] max-w-[520px] h-[230px] min-[400px]:h-[270px] md:h-[290px] shrink-0 rounded-2xl overflow-hidden flex"
              style={{
                background: isLight
                  ? 'linear-gradient(145deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.38) 50%, rgba(255,255,255,0.58) 100%)'
                  : 'linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.012) 50%, rgba(255,255,255,0.05) 100%)',
                backdropFilter: 'blur(6px) saturate(180%)',
                WebkitBackdropFilter: 'blur(6px) saturate(180%)',
                boxShadow: isLight
                  ? '0 22px 48px -15px rgba(18,19,22,0.14), inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -2px 6px rgba(82,121,111,0.12)'
                  : '0 28px 60px -15px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.45), inset 2px 0 6px rgba(255,255,255,0.14), inset 0 -2px 6px rgba(132,169,140,0.14)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl p-[1.5px]"
                style={{
                  background: isLight
                    ? 'linear-gradient(135deg, rgba(18,19,22,0.18) 0%, rgba(18,19,22,0.05) 35%, rgba(82,121,111,0.32) 68%, rgba(255,107,53,0.4) 100%)'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.1) 35%, rgba(132,169,140,0.28) 68%, rgba(255,107,53,0.38) 100%)',
                  WebkitMask:
                    'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
              />

              <div className="relative z-10 flex-1 flex flex-col justify-between p-5 md:p-7">
                <span className="card-text-anim font-display font-black text-[4rem] md:text-[5.5rem] leading-none tracking-[-0.07em] text-[var(--accent-sage)]/20 select-none">
                  {skill.num}
                </span>
                <h3 className="card-text-anim font-display font-semibold text-[1.5rem] min-[400px]:text-[1.75rem] md:text-[2.1rem] leading-[0.95] tracking-[-0.04em] text-[var(--fg)]">
                  {skill.title}
                </h3>
              </div>

              <div className="relative z-10 w-[44%] flex flex-col justify-center gap-2.5 p-5 md:p-7">
                {skill.deliverables.map((d) => (
                  <div key={d} className="card-text-anim flex items-center gap-2.5">
                    <span className="w-2 h-px bg-[#FF6B35]/65 shrink-0" />
                    <span className="font-nav text-[11px] md:text-[12.5px] font-medium tracking-[0.02em] leading-snug text-[var(--fg)]/75">
                      {d}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
          <div className="w-[9vw] md:w-[18vw] shrink-0" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
