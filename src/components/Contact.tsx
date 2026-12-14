import { useState, useEffect, useRef, type FormEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { AGENCY } from '../data/agency'
import { useTheme } from '../theme'

gsap.registerPlugin(ScrollTrigger)

export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [brief, setBrief] = useState('')
  const [sending, setSending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolved } = useTheme()
  const isLight = resolved === 'light'
  const themeRef = useRef(resolved)
  themeRef.current = resolved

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
        .from('.contact-eyebrow', {
          y: 18,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
        })
        .from(
          '.contact-rule',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.85,
            ease: 'power3.inOut',
          },
          '-=0.45'
        )
        .from(
          '.contact-title-line',
          {
            yPercent: 115,
            duration: 1,
            ease: 'power4.out',
          },
          '-=0.6'
        )
        .from(
          '.contact-item',
          {
            y: 22,
            opacity: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          '-=0.55'
        )

      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=300',
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        scrub: 0.5
      })
    }, sectionRef)

    const onResize = () => {
      if (!canvas) return
      w = canvas.width = canvas.offsetWidth
      h = canvas.height = canvas.offsetHeight
    }

    const draw = () => {
      if (!visible) return
      t += 0.005

      const light = themeRef.current === 'light'
      const fadeZero = light ? 'rgba(223, 226, 231, 0)' : 'rgba(18, 19, 22, 0)'
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = light ? 'source-over' : 'screen'

      const g1x = w * 0.72 + Math.sin(t * 0.9) * 60
      const g1y = h * 0.48 + Math.cos(t * 0.7) * 40
      const r1 = Math.min(w, h) * 0.62
      const warmGlow = ctx.createRadialGradient(g1x, g1y, 10, g1x, g1y, r1)
      warmGlow.addColorStop(0, `rgba(255, 107, 53, ${light ? 0.16 : 0.13})`)
      warmGlow.addColorStop(0.5, `rgba(255, 107, 53, ${light ? 0.055 : 0.045})`)
      warmGlow.addColorStop(1, fadeZero)
      ctx.fillStyle = warmGlow
      ctx.fillRect(0, 0, w, h)

      ctx.shadowColor = light ? 'rgba(255, 107, 53, 0.16)' : 'rgba(255, 107, 53, 0.2)'
      ctx.shadowBlur = 14

      const ribbons = 3
      for (let r = 0; r < ribbons; r++) {
        const baseY = h * (0.64 + r * 0.075)
        const amp = 22 + r * 8
        const freq = 0.0018 + r * 0.0003
        const speed = t * (0.85 + r * 0.15)

        ctx.beginPath()
        for (let step = 0; step <= w + 20; step += 20) {
          const x = Math.min(w, step)
          const y =
            baseY +
            Math.sin(x * freq + speed) * amp +
            Math.cos(x * freq * 1.4 - speed * 0.6) * (amp * 0.35)
          if (step === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }

        const isWarm = r === 1
        const inkRgb = light ? '17, 19, 24' : '243, 241, 236'
        const grad = ctx.createLinearGradient(0, baseY - amp, w, baseY + amp)
        if (isWarm) {
          grad.addColorStop(0, `rgba(${inkRgb}, 0.08)`)
          grad.addColorStop(0.48, `rgba(255, 107, 53, ${light ? 0.48 : 0.34})`)
          grad.addColorStop(0.85, `rgba(${inkRgb}, ${light ? 0.18 : 0.14})`)
          grad.addColorStop(1, fadeZero)
        } else {
          grad.addColorStop(0, `rgba(${inkRgb}, 0.06)`)
          grad.addColorStop(0.5, `rgba(${inkRgb}, ${light ? 0.2 : 0.16})`)
          grad.addColorStop(0.88, `rgba(255, 107, 53, ${light ? 0.22 : 0.16})`)
          grad.addColorStop(1, fadeZero)
        }

        ctx.strokeStyle = grad
        ctx.lineWidth = isWarm ? 1.6 : 1.15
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
            : `rgba(${inkRgb}, ${light ? 0.03 : 0.02})`
        )
        fill.addColorStop(0.6, fadeZero)
        ctx.fillStyle = fill
        ctx.fill()
        ctx.shadowBlur = 14
      }

      ctx.shadowBlur = 0
      ctx.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(draw)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) {
          cancelAnimationFrame(raf)
          draw()
        } else {
          cancelAnimationFrame(raf)
        }
      },
      { threshold: 0.01 }
    )
    observer.observe(section)

    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      gsapCtx.revert()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(AGENCY.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !brief.trim() || sending) return
    setSending(true)
    setErrorMsg('')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: brief.trim(),
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'Could not send message')
      }
      setSubmitted(true)
    } catch {
      setErrorMsg(`Could not send right now. Please email ${AGENCY.email} directly.`)
    } finally {
      setSending(false)
    }
  }

  const whatsappNumber = AGENCY.phone.replace(/[^\d]/g, '')

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative min-h-screen md:h-screen overflow-hidden bg-[var(--bg)] flex flex-col justify-start pt-36 md:py-0 md:justify-center pb-12 transition-colors duration-300"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[20%] right-[-10%] w-[260px] h-[260px] md:w-[360px] md:h-[360px] rounded-full bg-[#FF6B35]/[0.08] blur-[60px] z-0"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[var(--bg)] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[var(--bg)] to-transparent z-10"
      />

      <div className="relative z-20 max-w-7xl w-full mx-auto px-6 md:px-12">
        <div className="contact-eyebrow flex items-center gap-4 mb-6 md:mb-8">
          <span className="font-nav font-semibold text-xs md:text-sm tracking-[0.18em] text-[#FF6B35] shrink-0">
            03
          </span>
          <div className="contact-rule h-px w-32 md:w-56 bg-[var(--border)]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 lg:items-center">
          <div className="lg:col-span-5 flex flex-col justify-center gap-7">
            <h2 className="font-display font-medium text-[clamp(2.35rem,5vw,4.5rem)] leading-[0.98] tracking-[-0.04em] text-[var(--fg)]">
              <span className="block reveal-mask pb-[0.14em] -mb-[0.14em]">
                <span className="contact-title-line block">
                  Let&apos;s{' '}
                  <span className="font-serif italic font-normal text-[1.08em] tracking-[-0.015em] text-[#FF6B35]">
                    talk
                  </span>
                  .
                </span>
              </span>
            </h2>

            <div className="space-y-3.5">
              <div className="contact-item flex items-center gap-3">
                <a
                  href={`mailto:${AGENCY.email}`}
                  className="font-serif italic text-2xl md:text-[1.75rem] leading-none text-[var(--fg)] hover:text-[#FF6B35] transition-colors"
                >
                  {AGENCY.email}
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={copied ? 'Copied email' : 'Copy email'}
                  title={copied ? 'Copied' : 'Copy email'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--fg)]/35 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="contact-item flex flex-wrap items-center gap-6 font-mono text-xs tracking-[0.06em] text-[var(--fg-muted)]">
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  title="Chat on WhatsApp"
                  className="inline-flex items-center gap-1 hover:text-[var(--accent-sage)] transition-colors"
                >
                  {AGENCY.phone}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`https://instagram.com/${AGENCY.instagram}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#FF6B35] transition-colors"
                >
                  @{AGENCY.instagram}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="contact-item py-10 space-y-4">
                <h3 className="font-display font-medium text-3xl tracking-[-0.03em] text-[var(--fg)]">
                  Thanks,{' '}
                  <span className="font-serif italic font-normal text-[#FF6B35]">
                    {name.split(' ')[0]}
                  </span>
                  .
                </h3>
                <p className="text-sm text-[var(--fg-muted)]">
                  We&apos;ll reply to {email} soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setBrief('')
                  }}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--fg)] underline underline-offset-4 hover:text-[#FF6B35] transition-colors cursor-pointer"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="contact-item rounded-2xl border border-[var(--fg)]/20 bg-[var(--bg-elevated)]/30 backdrop-blur-sm divide-y divide-[var(--border)] overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
                  <label className="block px-5 py-4 focus-within:bg-[var(--bg-elevated)]/60 transition-colors">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-1.5">
                      Name
                    </span>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)]/45 focus:outline-none"
                    />
                  </label>

                  <label className="block px-5 py-4 focus-within:bg-[var(--bg-elevated)]/60 transition-colors">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-1.5">
                      Email
                    </span>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)]/45 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="px-5 pt-4 pb-5 focus-within:bg-[var(--bg-elevated)]/60 transition-colors">
                  <label className="block">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-1.5">
                      Message
                    </span>
                    <textarea
                      id="contact-message"
                      rows={3}
                      required
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          e.currentTarget.form?.requestSubmit()
                        }
                      }}
                      placeholder="What are we building?"
                      className="w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)]/45 focus:outline-none resize-none"
                    />
                  </label>

                  <div className="pt-4 flex items-center justify-between gap-4">
                    {errorMsg ? (
                      <p className="text-xs font-mono text-[#FF6B35]">{errorMsg}</p>
                    ) : (
                      <span />
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      className="group relative isolate inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--fg)] overflow-hidden transition-all duration-300 hover:scale-[1.03] disabled:opacity-60 cursor-pointer"
                      style={{
                        background: isLight
                          ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.45) 50%, rgba(255, 255, 255, 0.65) 100%)'
                          : 'linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.025) 50%, rgba(255, 255, 255, 0.07) 100%)',
                        backdropFilter: 'blur(6px) saturate(175%)',
                        WebkitBackdropFilter: 'blur(6px) saturate(175%)',
                        boxShadow: isLight
                          ? '0 14px 30px -10px rgba(17, 19, 24, 0.14), inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -2px 6px rgba(46, 71, 184, 0.16)'
                          : '0 18px 40px -10px rgba(0, 0, 0, 0.55), inset 0 1px 2px rgba(255, 255, 255, 0.5), inset 1px 0 4px rgba(255, 255, 255, 0.16), inset 0 -2px 6px rgba(132, 169, 140, 0.24)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-full p-[1.5px]"
                        style={{
                          background: isLight
                            ? 'linear-gradient(135deg, rgba(17,19,24,0.22) 0%, rgba(17,19,24,0.06) 35%, rgba(46,71,184,0.35) 65%, rgba(255,107,53,0.45) 100%)'
                            : 'linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.14) 35%, rgba(163,196,170,0.28) 65%, rgba(132,169,140,0.55) 100%)',
                          WebkitMask:
                            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                          WebkitMaskComposite: 'xor',
                          maskComposite: 'exclude',
                        }}
                      />
                      <span className="relative z-10">{sending ? 'Sending...' : 'Send'}</span>
                      <ArrowUpRight className="relative z-10 w-4 h-4 text-[var(--accent-sage)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
