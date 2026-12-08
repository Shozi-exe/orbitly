import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AGENCY } from '../data/agency'

gsap.registerPlugin(ScrollTrigger)

const METRIC_TARGETS = [
  { end: 40, suffix: '+', decimals: 0, label: 'Shipped' },
  { end: 99, suffix: '', decimals: 0, label: 'Lighthouse' },
  { end: 4.9, suffix: '', decimals: 1, label: 'Rating' },
  { end: 48, suffix: 'h', decimals: 0, label: 'First Prototype' },
]

export function About() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      })

      const counters = gsap.utils.toArray<HTMLElement>('.metric-num')
      counters.forEach((el, idx) => {
        const target = METRIC_TARGETS[idx]
        const state = { val: 0 }
        gsap.to(state, {
          val: target.end,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.metrics-row',
            start: 'top 82%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${state.val.toFixed(target.decimals)}${target.suffix}`
          },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-24 md:py-36 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <p className="about-reveal font-mono text-[11px] uppercase tracking-[0.22em] bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853] bg-clip-text text-transparent mb-8">
          03 / Studio
        </p>

        <h2 className="about-reveal font-serif font-medium text-3xl sm:text-4xl md:text-5xl leading-[1.14] tracking-tight text-[#F4F4F8] max-w-4xl pb-16 border-b border-white/15">
          {AGENCY.about.statement}
        </h2>

        <div className="metrics-row grid grid-cols-2 lg:grid-cols-4 gap-8 py-14 border-b border-white/15">
          {METRIC_TARGETS.map((metric) => (
            <div key={metric.label} className="about-reveal">
              <p className="metric-num font-serif font-semibold text-4xl md:text-5xl bg-gradient-to-r from-[#F4F4F8] to-[#A78BFA] bg-clip-text text-transparent mb-2">
                0
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9E9EAE]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          {AGENCY.about.team.map((member) => (
            <div
              key={member.name}
              className="about-reveal flex items-center gap-4 py-4 border-b border-white/10 md:border-b-0"
            >
              <div className="w-11 h-11 rounded-full border border-white/20 bg-white/[0.03] flex items-center justify-center font-mono text-xs text-[#2DD4BF] shrink-0">
                {member.initials}
              </div>
              <div>
                <h3 className="font-serif font-medium text-xl text-[#F4F4F8]">
                  {member.name}
                </h3>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9E9EAE] mt-0.5">
                  {member.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
