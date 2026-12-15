export function ServicesSection() {
  return (
    <section id="services-detail" className="cv-auto relative bg-[var(--bg)] py-24 md:py-32 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="mb-16 flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <span className="font-nav font-semibold text-xs md:text-sm tracking-[0.18em] text-[#FF6B35]">05</span>
            <div className="h-px flex-1 max-w-xs bg-[var(--border)]" />
          </div>
          <h2 className="font-display font-medium text-[clamp(2rem,4.4vw,3.75rem)] leading-[0.98] tracking-[-0.04em] text-[var(--fg)]">
            Our services, <span className="font-serif italic font-normal text-[1.08em] tracking-[-0.015em] text-[#FF6B35]">in detail</span>.
          </h2>
          <p className="max-w-2xl text-[var(--fg-muted)] mt-4 leading-relaxed">
            orbitly is a Lahore-based web development, SEO, and digital marketing studio serving businesses across Punjab and Pakistan, in English and Urdu, and remotely worldwide. We ship fast, accessible, search-optimized digital products with React, TypeScript, and GSAP motion — then help them rank and convert.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          <article className="space-y-4">
            <h3 className="font-nav font-semibold text-xl text-[var(--fg)]">Web Development</h3>
            <p className="text-[var(--fg-muted)] leading-relaxed text-sm">
              Production React and TypeScript builds with semantic HTML, responsive QA, and GPU-composited motion. Sub-second load times and Lighthouse 99+ scores are standard — fast sites rank higher and convert better.
            </p>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>React / Next.js applications &amp; marketing sites</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>TypeScript, semantic HTML, accessibility-first</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Core Web Vitals optimization &amp; performance audits</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>GSAP motion design &amp; Lenis smooth scrolling</li>
            </ul>
          </article>

          <article className="space-y-4">
            <h3 className="font-nav font-semibold text-xl text-[var(--fg)]">SEO Services</h3>
            <p className="text-[var(--fg-muted)] leading-relaxed text-sm">
              Technical and organic SEO that gets you found. We fix crawlability and indexation, structure pages semantically, and build an editorial strategy around the searches your customers actually make.
            </p>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Technical SEO audits &amp; fixes (sitemaps, robots, schema)</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>On-page SEO: titles, meta, headings, internal linking</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Keyword &amp; search-intent strategy</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Digital PR &amp; quality link building</li>
            </ul>
          </article>

          <article className="space-y-4">
            <h3 className="font-nav font-semibold text-xl text-[var(--fg)]">Digital Marketing</h3>
            <p className="text-[var(--fg-muted)] leading-relaxed text-sm">
              Growth work that turns traffic into customers: funnel strategy, paid campaigns, analytics, and conversion rate optimization — measured against revenue, not vanity metrics.
            </p>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Funnel &amp; landing page strategy</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Paid campaigns (Google &amp; social)</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Analytics setup &amp; CRO experiments</li>
              <li className="flex gap-2"><span className="text-[#FF6B35]">—</span>Email &amp; lifecycle marketing</li>
            </ul>
          </article>
        </div>

        <div className="mt-16 pt-10 border-t border-[var(--border)]">
          <h3 className="font-nav font-semibold text-lg text-[var(--fg)] mb-4">From the orbitly blog</h3>
          <div className="grid md:grid-cols-3 gap-8 text-sm">
            <a href="/blog/index.html" className="group block">
              <p className="text-[#FF6B35] font-mono text-xs tracking-[0.18em] uppercase mb-2">Guide</p>
              <p className="font-nav font-semibold text-base text-[var(--fg)] group-hover:text-[#FF6B35] transition-colors">How much does a website cost in 2026?</p>
              <p className="text-[var(--fg-muted)] mt-2 leading-relaxed">A transparent breakdown of website pricing — by site type, features, and hidden costs to avoid.</p>
            </a>
            <a href="/blog/seo-checklist.html" className="group block">
              <p className="text-[#FF6B35] font-mono text-xs tracking-[0.18em] uppercase mb-2">SEO</p>
              <p className="font-nav font-semibold text-base text-[var(--fg)] group-hover:text-[#FF6B35] transition-colors">The complete technical SEO checklist</p>
              <p className="text-[var(--fg-muted)] mt-2 leading-relaxed">25 technical checks that make or break your rankings — sitemaps, schema, Core Web Vitals, and more.</p>
            </a>
            <a href="/blog/web-development-guide.html" className="group block">
              <p className="text-[#FF6B35] font-mono text-xs tracking-[0.18em] uppercase mb-2">Web Development</p>
              <p className="font-nav font-semibold text-base text-[var(--fg)] group-hover:text-[#FF6B35] transition-colors">React vs WordPress: which is right for you?</p>
              <p className="text-[var(--fg-muted)] mt-2 leading-relaxed">Performance, cost, and maintenance compared — an honest guide for founders choosing a stack.</p>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
