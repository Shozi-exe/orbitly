import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AGENCY } from '../data/agency'

gsap.registerPlugin(ScrollTrigger)

export function Process() {
  const [activeIdx, setActiveIdx] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const detailRef = useRef<HTMLDivElement>(null)
  const current = AGENCY.process[activeIdx]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.process-head', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      })

      gsap.from('.process-track', {
        scaleX: 0,
        transformOrigin: 'left center',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 65%',
          end: 'bottom 60%',
          scrub: true,
        },
      })

      gsap.from('.process-tab', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.process-grid',
          start: 'top 80%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!detailRef.current) return
    gsap.fromTo(
      detailRef.current,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }
    )
  }, [activeIdx])

  return (
    <section
      ref={sectionRef}
      id="process"
      className="py-24 md:py-36 border-b border-white/10 bg-[#0A0A11]"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="process-head flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2DD4BF] mb-3">
              02 / Process
            </p>
            <h2 className="font-serif font-semibold text-4xl md:text-6xl tracking-tight text-[#F4F4F8]">
              Four deliberate phases.
            </h2>
          </div>
          <p className="text-sm text-[#9E9EAE] max-w-xs">
            Direct Slack access and live staging links from week two.
          </p>
        </div>

        <div className="relative">
          <div className="h-px w-full bg-white/10" />
          <div className="process-track h-px w-full bg-gradient-to-r from-[#8B5CF6] to-[#2DD4BF] -mt-px" />
        </div>

        <div className="process-grid grid grid-cols-2 lg:grid-cols-4">
          {AGENCY.process.map((step, idx) => {
            const isActive = idx === activeIdx
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`process-tab py-6 px-4 text-left border-b transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#8B5CF6] text-[#F4F4F8]'
                    : 'border-white/10 text-[#9E9EAE] hover:text-[#F4F4F8]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`font-mono text-xs ${
                      isActive ? 'text-[#2DD4BF]' : 'text-[#9E9EAE]'
                    }`}
                  >
                    {step.number}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest">
                    {step.duration}
                  </span>
                </div>
                <p className="font-serif font-medium text-xl md:text-2xl">
                  {step.phase}
                </p>
              </button>
            )
          })}
        </div>

        <div
          ref={detailRef}
          className="pt-12 md:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-7">
            <h3 className="font-serif font-medium text-3xl md:text-5xl text-[#F4F4F8] mb-4">
              {current.title}
            </h3>
            <p className="text-base text-[#9E9EAE] leading-relaxed max-w-xl">
              {current.description}
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9E9EAE] mb-4">
              Outputs
            </p>
            <ul className="space-y-3">
              {current.outputs.map((output) => (
                <li
                  key={output}
                  className="flex items-center gap-3 text-sm text-[#F4F4F8]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF]" />
                  {output}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
