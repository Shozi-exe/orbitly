import { ChevronDown } from 'lucide-react'

export function FaqSection() {
  const faqs = [
    {
      q: 'What services does orbitly offer?',
      a: 'orbitly is a web development, SEO, and digital marketing studio. We build high-performance digital products using React, TypeScript, and GSAP motion design, plus brand identity and design systems for founders who care about craft.',
    },
    {
      q: 'How long does a web development project take?',
      a: 'Most projects move through Discovery, Design, Build, and Launch in about two to three weeks. Timing depends on scope.',
    },
    {
      q: 'Do you provide SEO services?',
      a: 'Yes. orbitly offers technical and organic SEO including semantic HTML, Core Web Vitals optimization, search strategy, and link building so your site ranks and converts.',
    },
    {
      q: 'Can orbitly help with digital marketing?',
      a: 'We support digital marketing through growth and conversion work: funnel strategy, paid campaigns, analytics, and CRO, paired with high-performance web engineering.',
    },
    {
      q: 'How can I contact orbitly?',
      a: 'You can reach orbitly at orbitlyofcl@gmail.com or on Instagram at @orbitly.pro. Fill out the contact form on this site to start a project.',
    },
  ]

  return (
    <section id="faq" className="cv-auto relative bg-[var(--bg)] py-24 md:py-32 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="mb-12 flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <span className="font-nav font-semibold text-xs md:text-sm tracking-[0.18em] text-[#FF6B35]">04</span>
            <div className="h-px flex-1 max-w-xs bg-[var(--border)]" />
          </div>
          <h2 className="font-display font-medium text-[clamp(2rem,4.4vw,3.75rem)] leading-[0.98] tracking-[-0.04em] text-[var(--fg)]">
            Frequently asked <span className="font-serif italic font-normal text-[1.08em] tracking-[-0.015em] text-[#FF6B35]">questions</span>.
          </h2>
          <p className="max-w-2xl text-[var(--fg-muted)] mt-4">
            orbitly is an independent design studio offering web development, SEO, and digital marketing services for founders and modern brands. Here are direct answers to the questions we hear most.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
          {faqs.map((faq) => (
            <article key={faq.q} className="group flex flex-col gap-2">
              <button
                type="button"
                className="flex items-center gap-3 w-full text-left cursor-pointer"
              >
                <h3 className="font-nav font-semibold text-lg text-[var(--fg)] flex-1">
                  {faq.q}
                </h3>
                <ChevronDown
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0 text-[#FF6B35] transition-transform duration-300 group-hover:-translate-y-0.5"
                />
              </button>
              <div className="overflow-hidden max-h-0 opacity-0 transition-all duration-500 ease-out group-hover:max-h-96 group-hover:opacity-100">
                <p className="text-[var(--fg-muted)] leading-relaxed pt-1">
                  {faq.a}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 pt-10 border-t border-[var(--border)]">
          <h3 className="font-nav font-semibold text-lg text-[var(--fg)] mb-4">Our services in detail</h3>
          <div className="grid md:grid-cols-3 gap-8 text-sm text-[var(--fg-muted)] leading-relaxed">
            <p>
              <strong className="text-[var(--fg)]">Web Development:</strong> Production React and TypeScript builds with semantic HTML, GPU-composited GSAP motion, and sub-second load times. We ship fast, accessible sites that search engines can fully crawl and index.
            </p>
            <p>
              <strong className="text-[var(--fg)]">SEO & Digital Marketing:</strong> Technical SEO, Core Web Vitals optimization, and search strategy paired with digital marketing: funnel strategy, paid campaigns, analytics, and CRO to turn traffic into customers.
            </p>
            <p>
              <strong className="text-[var(--fg)]">Design & Brand Systems:</strong> Visual language, brand identity, and design systems built for digital products — typography, grid systems, and interactive motion that make brands memorable and consistent across every touchpoint.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
