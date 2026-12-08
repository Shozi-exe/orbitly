import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Plus, Minus } from 'lucide-react'
import { AGENCY } from '../data/agency'

gsap.registerPlugin(ScrollTrigger)

interface ServicesProps {
  onSelectScope: (scope: string) => void
}

export function Services({ onSelectScope }: ServicesProps) {
  const [activeId, setActiveId] = useState<string>(AGENCY.services[0].id)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.services-head', {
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

      gsap.from('.service-line', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.inOut',
        scrollTrigger: {
          trigger: '.services-list',
          start: 'top 82%',
          once: true,
        },
      })

      gsap.from('.service-row', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.services-list',
          start: 'top 80%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="services"
      className="py-24 md:py-36 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="services-head flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853] bg-clip-text text-transparent mb-3">
              01 / Capabilities
            </p>
            <h2 className="font-serif font-semibold text-4xl md:text-6xl tracking-tight text-[#F4F4F8]">
              Selected disciplines.
            </h2>
          </div>
          <p className="text-sm text-[#9E9EAE] max-w-xs">
            Focused engagements engineered for clarity, speed, and longevity.
          </p>
        </div>

        <div className="services-list">
          <div className="service-line h-px w-full bg-white/15" />
          {AGENCY.services.map((service) => {
            const isOpen = activeId === service.id
            return (
              <div key={service.id} className="service-row">
                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? '' : service.id)}
                  aria-expanded={isOpen}
                  className="w-full py-7 md:py-9 flex items-center justify-between gap-6 text-left group cursor-pointer"
                >
                  <div className="flex items-baseline gap-6 md:gap-14">
                    <span className="font-mono text-xs text-[#9E9EAE] group-hover:text-[#2DD4BF] transition-colors">
                      {service.index}
                    </span>
                    <h3 className="font-serif font-medium text-2xl md:text-4xl text-[#F4F4F8] group-hover:text-[#A78BFA] transition-colors">
                      {service.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <span className="hidden sm:inline-block font-mono text-xs uppercase tracking-widest text-[#9E9EAE]">
                      {service.timeline}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                        isOpen
                          ? 'border-[#8B5CF6] bg-[#8B5CF6] text-white'
                          : 'border-white/20 text-[#F4F4F8] group-hover:border-[#A78BFA]'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="pb-9 md:pl-20 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <p className="md:col-span-5 text-sm md:text-base text-[#9E9EAE] leading-relaxed">
                      {service.description}
                    </p>

                    <div className="md:col-span-5 flex flex-wrap gap-2">
                      {service.deliverables.map((item) => (
                        <span
                          key={item}
                          className="font-mono text-[11px] uppercase tracking-wider text-[#F4F4F8] border border-white/15 bg-white/[0.03] px-3 py-1.5 rounded-full"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="md:col-span-2 flex md:justify-end">
                      <a
                        href="#contact"
                        onClick={() => onSelectScope(service.scope)}
                        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#2DD4BF] hover:underline underline-offset-4"
                      >
                        Inquire
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}
                <div className="service-line h-px w-full bg-white/15" />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
