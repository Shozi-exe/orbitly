import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function FaqSection() {
  const [expandedKey, setExpandedKey] = useState<string | null>(null)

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
    {
      q: 'Do you offer web development services in Lahore?',
      a: 'Yes. orbitly is based in Lahore, Punjab, Pakistan and offers React and TypeScript web development for businesses in Lahore and across Punjab, delivered remotely for clients worldwide.',
    },
    {
      q: 'Is orbitly a web development company near me in Lahore?',
      a: "Yes. orbitly is a Lahore-based web development, SEO, and digital marketing studio in Punjab, Pakistan, serving clients in Lahore and remotely worldwide. Search 'web development services near me in Lahore' or contact orbitlyofcl@gmail.com.",
    },
    {
      q: 'Which areas of Pakistan does orbitly serve?',
      a: 'orbitly serves Lahore first, then all of Punjab and Pakistan, and works remotely with clients worldwide. Services are offered in English and Urdu.',
    },
    {
      q: 'کیا آپ اردو میں ویب ڈویلپمنٹ اور SEO خدمات فراہم کرتے ہیں؟',
      a: 'جی ہاں۔ orbitly لاہور، پنجاب، پاکستان سے انگریزی اور اردو دونوں زبانوں میں ویب ڈویلپمنٹ، SEO اور ڈیجیٹل مارکیٹنگ کی خدمات فراہم کرتا ہے، اور دنیا بھر کے کلائنٹس کے ساتھ ریموٹ کام کرتا ہے۔',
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
            orbitly is a Lahore-based web development, SEO, and digital marketing studio serving Punjab and Pakistan in English and Urdu, and remotely worldwide. Here are direct answers to the questions we hear most. For deeper breakdowns, read our guides on <a href="/blog/how-much-does-a-website-cost.html" className="text-[#FF6B35] hover:underline">how much a website costs</a>, the <a href="/blog/seo-checklist.html" className="text-[#FF6B35] hover:underline">technical SEO checklist</a>, and <a href="/blog/web-development-guide.html" className="text-[#FF6B35] hover:underline">React vs WordPress</a>.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
          {faqs.map((faq) => {
            const isExpanded = expandedKey === faq.q
            return (
              <article key={faq.q} className="group flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedKey(isExpanded ? null : faq.q)}
                  className="flex items-center gap-3 w-full text-left cursor-pointer"
                >
                  <h3 className="font-nav font-semibold text-lg text-[var(--fg)] flex-1">
                    {faq.q}
                  </h3>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 shrink-0 text-[#FF6B35] transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="text-[var(--fg-muted)] leading-relaxed pt-1">
                    {faq.a}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
