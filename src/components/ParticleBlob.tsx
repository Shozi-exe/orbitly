import { useEffect, useRef } from 'react'
import { useTheme } from '../theme'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface Point {
  phi: number
  theta: number
  baseR: number
  size: number
  colorIdx: number
  ox: number
  oy: number
  vx: number
  vy: number
  burstDirX: number
  burstDirY: number
  burstDirZ: number
  burstSpin: number
}

const PALETTE = [
  [100, 145, 200],  // Light Blue
  [205, 110, 95],   // Light Red
  [215, 185, 100],  // Light Yellow
  [115, 165, 125],  // Light Green
]

const LIGHT_PALETTE = [
  [130, 165, 205],  // Soft Blue
  [205, 145, 135],  // Soft Red
  [215, 190, 125],  // Soft Yellow
  [130, 180, 145],  // Soft Green
]

export function ParticleBlob() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolved } = useTheme()
  const themeRef = useRef(resolved)
  themeRef.current = resolved

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let width = canvas.offsetWidth
    let height = canvas.offsetHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    let animId = 0
    let time = 0

    const state = {
      scatter: 1,
      burst: 0,
      smoothBurst: 0,
      pulse: 0,
      recoil: 0,
      catchStrength: 0,
      wasInside: false,
      holding: false,
      ambientEnergy: 0,
    }

    const mouse = {
      x: width * 0.5,
      y: height * 0.5,
      tx: width * 0.5,
      ty: height * 0.5,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
    }

    const getBaseR = (w: number, h: number) =>
      w < 450
        ? Math.min(w, h) * 0.30
        : w < 1024
          ? Math.min(w, h) * 0.26
          : Math.min(w, h) * 0.28

    const count = window.innerWidth < 768 ? 120 : 200
    const points: Point[] = Array.from({ length: count }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const randA = Math.sin(i * 12.9898) * 43758.5453
      const randB = Math.cos(i * 78.233) * 24634.6345
      const fracA = randA - Math.floor(randA)
      const fracB = randB - Math.floor(randB)

      return {
        phi,
        theta,
        baseR: getBaseR(width, height),
        size: 1.2 + (i % 4) * 0.5,
        colorIdx: i % PALETTE.length,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        burstDirX: (fracA - 0.5) * 2.2,
        burstDirY: (fracB - 0.5) * 2.0,
        burstDirZ: (fracA * fracB - 0.25) * 1.8,
        burstSpin: (fracA - 0.5) * 2.4,
      }
    })

    const gsapCtx = gsap.context(() => {
      gsap.to(state, {
        scatter: 0,
        duration: 2.8,
        ease: 'power3.out',
      })

      gsap.fromTo(
        state,
        { burst: 0 },
        {
          burst: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: canvas.parentElement?.parentElement || document.body,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      )
    })

    const onResize = () => {
      if (!canvas) return
      const dpr2 = Math.min(window.devicePixelRatio || 1, 1.5)
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = width * dpr2
      canvas.height = height * dpr2
      canvas.style.width = width + 'px'
      canvas.style.height = height + 'px'
      const c = canvas.getContext('2d')
      if (c) c.scale(dpr2, dpr2)
      const r = getBaseR(width, height)
      for (const p of points) p.baseR = r
      rectDirty = true
    }

    const releaseHold = () => {
      if (state.holding && state.catchStrength > 0.05) {
        gsap.to(state, {
          catchStrength: 0,
          duration: 1.55,
          ease: 'expo.out',
          overwrite: 'auto',
        })
      }
      state.wasInside = false
      state.holding = false
    }

    // Cache canvas geometry; refreshed only on resize / scroll return to top.
    // Calling getBoundingClientRect() on every pointermove forces a sync
    // reflow when the scroll-driven GSAP transforms have dirtied layout —
    // the #1 "forced reflow" offender for this page.
    let cachedRectLeft = 0
    let cachedRectTop = 0
    let rectDirty = true
    const refreshRect = () => {
      const rect = canvas.getBoundingClientRect()
      cachedRectLeft = rect.left
      cachedRectTop = rect.top
      rectDirty = false
    }
    refreshRect()

    const onMove = (e: PointerEvent) => {
      if (rectDirty) refreshRect()
      const nx = e.clientX - cachedRectLeft
      const ny = e.clientY - cachedRectTop
      const insideHero = ny >= 0 && ny <= height && nx >= 0 && nx <= width
      if (!insideHero) {
        mouse.active = false
        releaseHold()
        return
      }
      mouse.vx = nx - mouse.tx
      mouse.vy = ny - mouse.ty
      mouse.speed = Math.min(45, Math.hypot(mouse.vx, mouse.vy))
      mouse.tx = nx
      mouse.ty = ny
      mouse.active = true
    }

    const onDown = (e: PointerEvent) => {
      if (rectDirty) refreshRect()
      const nx = e.clientX - cachedRectLeft
      const ny = e.clientY - cachedRectTop
      const insideHero = ny >= 0 && ny <= height && nx >= 0 && nx <= width
      if (!insideHero) return
      if (e.pointerType === 'touch') {
        mouse.tx = nx
        mouse.ty = ny
        mouse.x = nx
        mouse.y = ny
        mouse.active = true
        const r = getBaseR(width, height)
        const aX = width >= 450 ? width * 0.78 : width * 0.62
        const aY = width >= 450 ? height * 0.49 : height * 0.62
        const d = Math.hypot(nx - aX, ny - aY)
        if (d < r * (width < 450 ? 3.6 : 2.85)) {
          state.holding = true
          state.catchStrength = 0.5
          state.wasInside = true
        }
        return
      }
      gsap.fromTo(
        state,
        { pulse: 1 },
        { pulse: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' }
      )
    }

    const onLeave = () => {
      mouse.active = false
      releaseHold()
    }

    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        onLeave()
      }
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('pointercancel', onUp, { passive: true })
    window.addEventListener('pointerleave', onLeave, { passive: true })
    window.addEventListener('blur', onLeave, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave, { passive: true })

    const render = () => {
      time += 0.008
      mouse.x += (mouse.tx - mouse.x) * 0.16
      mouse.y += (mouse.ty - mouse.y) * 0.16
      mouse.speed *= 0.9
      mouse.vx *= 0.85
      mouse.vy *= 0.85

      const targetEnergy = mouse.active ? Math.min(1, mouse.speed / 28) : 0
      state.ambientEnergy += (targetEnergy - state.ambientEnergy) * 0.08

      ctx.clearRect(0, 0, width, height)

      const burstRate = state.burst >= state.smoothBurst ? 0.2 : 0.032
      state.smoothBurst += (state.burst - state.smoothBurst) * burstRate
      const b = state.smoothBurst

      const disperse = Math.min(1.4, state.scatter * 0.9 + b * 1.15)
      const anchorX = width >= 450 ? width * 0.78 : width * 0.62
      const anchorY = width >= 450 ? height * 0.49 : height * 0.62

      const baseR = points[0]?.baseR ?? Math.min(width, height) * 0.28
      const distFromAnchor = Math.hypot(mouse.x - anchorX, mouse.y - anchorY)
      const gravityRadius = baseR * (width < 450 ? 3.6 : 2.85)

      if (mouse.active && distFromAnchor < baseR * 0.95) {
        gsap.killTweensOf(state, 'catchStrength')
        state.wasInside = true
        state.holding = false
      }

      const dxAnchor = mouse.x - anchorX
      const dyAnchor = mouse.y - anchorY
      const radialDot = dxAnchor * mouse.vx + dyAnchor * mouse.vy

      if (
        mouse.active &&
        disperse < 0.4 &&
        state.wasInside &&
        distFromAnchor > baseR * 0.52 &&
        distFromAnchor < gravityRadius &&
        radialDot > 0.3
      ) {
        gsap.killTweensOf(state, 'catchStrength')
        state.holding = true
      }

      if (!mouse.active || disperse >= 0.4 || distFromAnchor >= gravityRadius) {
        releaseHold()
      }

      const stretchNorm = Math.max(
        0,
        Math.min(
          1,
          (distFromAnchor - baseR * 0.45) / (gravityRadius - baseR * 0.45)
        )
      )
      if (state.holding) {
        const targetCatch = Math.pow(stretchNorm, 0.78)
        state.catchStrength += (targetCatch - state.catchStrength) * 0.15
      }
      const cs = state.catchStrength

      const heroFollowX = mouse.active ? (mouse.x - anchorX) * 0.06 : 0
      const heroFollowY = mouse.active ? (mouse.y - anchorY) * 0.06 : 0

      const cx = anchorX + heroFollowX + dxAnchor * 0.18 * cs
      const cy = anchorY + heroFollowY + dyAnchor * 0.18 * cs

      const tiltY = mouse.active ? (mouse.x - anchorX) * 0.0011 : 0
      const tiltX = mouse.active ? (mouse.y - anchorY) * 0.0009 : 0

      const rotY = time * 0.42 + tiltY + b * 1.4 - state.scatter * 0.9
      const rotX = Math.sin(time * 0.35) * 0.3 + tiltX
      const baseRadius = Math.min(width, height) * (0.44 + b * 0.3)

      const escLen = Math.max(1, Math.hypot(mouse.x - cx, mouse.y - cy))
      const escDirX = (mouse.x - cx) / escLen
      const escDirY = (mouse.y - cy) / escLen

      const isLight = themeRef.current === 'light'
      const fadeZero = isLight ? 'rgba(223, 226, 231, 0)' : 'rgba(18, 19, 22, 0)'
      ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter'

      const glowAlphaScale = Math.max(0.15, 1 - b * 0.7)

      // Responsive glow: adjust glow size and opacity based on viewport width
      const isMobile = width < 640
      const isTablet = width < 1024

      // Glow offset scales with width: larger screens get larger offset
      const glowOffset = isMobile ? 42 : isTablet ? 48 : 54
      const glowBaseScale = isMobile ? (themeRef.current === 'light' ? 0.85 : 0.65) : isTablet ? 0.9 : 1

      const g1x = cx + Math.sin(time * 0.9) * glowOffset
      const g1y = cy + Math.cos(time * 0.7) * glowOffset
      const heroGlow = ctx.createRadialGradient(
        g1x,
        g1y,
        10 * glowBaseScale,
        g1x,
        g1y,
        baseRadius
      )
      // Dark but bright visible color in light theme, with vivid opacity
      const glowColor = isLight
        ? 'rgba(255, 150, 110,'
        : 'rgba(255, 142, 92,'
      // Vivid opacity: 0.35 at peak for light, 0.14 for dark; fade more on mobile
      const lightOpacity = isMobile ? 0.25 : isTablet ? 0.3 : 0.35
      const darkOpacity = isMobile ? 0.05 : isTablet ? 0.12 : 0.14
      const useOpacity = isLight ? lightOpacity : darkOpacity
      const fadeOpacity = isLight ? lightOpacity * 0.3 : darkOpacity * 0.3
      heroGlow.addColorStop(
        0,
        `${glowColor}${useOpacity * glowAlphaScale})`
      )
      heroGlow.addColorStop(
        0.5,
        `${glowColor}${fadeOpacity * glowAlphaScale})`
      )
      heroGlow.addColorStop(1, fadeZero)
      ctx.fillStyle = heroGlow
      ctx.fillRect(0, 0, width, height)

      if (cs > 0.02) {
        const catchGlow = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          2,
          mouse.x,
          mouse.y,
          145
        )
        catchGlow.addColorStop(0, `rgba(255, 142, 92, ${0.2 * cs})`)
        catchGlow.addColorStop(1, fadeZero)
        ctx.fillStyle = catchGlow
        ctx.fillRect(0, 0, width, height)
      }

      const projected: {
        x: number
        y: number
        z: number
        size: number
        alpha: number
        rgb: number[]
        cursorDist: number
      }[] = []

      const burstSpread = Math.min(width, height) * 0.85

      for (const p of points) {
        const waveAmp = 1 + state.ambientEnergy * 0.45
        const wave1 = Math.sin(p.phi * 4 + time * 1.9) * 16 * waveAmp
        const wave2 = Math.cos(p.theta * 3 - time * 1.5) * 12 * waveAmp
        const wave3 = Math.sin((p.phi + p.theta) * 2 + time * 1.1) * 8 * waveAmp
        const r =
          p.baseR +
          wave1 +
          wave2 +
          wave3 +
          state.pulse * 36 +
          state.recoil * 14

        const angle = p.theta + rotY + disperse * p.burstSpin
        const x0 = r * Math.sin(p.phi) * Math.cos(angle)
        const z0 = r * Math.sin(p.phi) * Math.sin(angle)
        const y0 = r * Math.cos(p.phi)

        const y1 = y0 * Math.cos(rotX) - z0 * Math.sin(rotX)
        const z1 = y0 * Math.sin(rotX) + z0 * Math.cos(rotX)

        const bx = x0 + p.burstDirX * burstSpread * disperse
        const by = y1 + p.burstDirY * burstSpread * disperse
        const bz = z1 + p.burstDirZ * burstSpread * disperse * 0.6

        const scale = Math.max(0.25, 540 / (540 + bz))
        const sx = cx + bx * scale
        const sy = cy + by * scale

        const pLen = Math.max(1, Math.hypot(sx - cx, sy - cy))
        const align = Math.max(
          0,
          ((sx - cx) / pLen) * escDirX + ((sy - cy) / pLen) * escDirY
        )

        let targetX = 0
        let targetY = 0

        if (cs > 0.01) {
          const grip = Math.pow(align, 1.9) * cs
          const resistance = 0.88 - cs * 0.12
          targetX = (mouse.x - sx) * grip * resistance
          targetY = (mouse.y - sy) * grip * resistance
        } else if (mouse.active && disperse < 0.4) {
          const dx = sx - mouse.x
          const dy = sy - mouse.y
          const d = Math.hypot(dx, dy)
          const rippleRadius = 145 + mouse.speed * 1.5
          if (d < rippleRadius && d > 0.1) {
            const norm = (rippleRadius - d) / rippleRadius
            const nx = dx / d
            const ny = dy / d
            const push = norm * (24 + mouse.speed * 0.55)
            const swirlX = -ny * norm * mouse.speed * 0.55
            const swirlY = nx * norm * mouse.speed * 0.55
            targetX = nx * push + swirlX + mouse.vx * norm * 0.35
            targetY = ny * push + swirlY + mouse.vy * norm * 0.35
          } else {
            const subtleLean = Math.min(18, state.ambientEnergy * 18)
            targetX = escDirX * align * subtleLean
            targetY = escDirY * align * subtleLean
          }
        }

        const stiffness = cs > 0.01 ? 0.14 : 0.09
        const damping = cs > 0.01 ? 0.79 : 0.84
        p.vx = (p.vx + (targetX - p.ox) * stiffness) * damping
        p.vy = (p.vy + (targetY - p.oy) * stiffness) * damping
        p.ox += p.vx
        p.oy += p.vy

        const fx = sx + p.ox
        const fy = sy + p.oy
        const fade =
          Math.max(0.08, 1 - b * 0.72) *
          Math.max(0.2, 1 - state.scatter * 0.6)
        const stretchBoost = align * cs * 0.45
        const alpha =
          Math.max(0.08, Math.min(0.96, (scale - 0.45) * 1.2 + stretchBoost)) *
          fade

        projected.push({
          x: fx,
          y: fy,
          z: bz,
          size: p.size * scale * (1 + b * 0.45 + align * cs * 0.5),
          alpha,
          rgb: (isLight ? LIGHT_PALETTE : PALETTE)[p.colorIdx],
          cursorDist: Math.hypot(mouse.x - fx, mouse.y - fy),
        })
      }

      projected.sort((a, b) => b.z - a.z)

      const branchVisibility = Math.max(0, 1 - disperse * 1.35)
      if (branchVisibility > 0.02) {
        ctx.lineWidth = 0.85
        for (let i = 0; i < projected.length; i++) {
          const a = projected[i]
          let links = 0
          for (let j = i + 1; j < projected.length; j++) {
            const b = projected[j]
            const d = Math.hypot(a.x - b.x, a.y - b.y)
            if (d < 84) {
              const depthAlpha = Math.min(a.alpha, b.alpha)
              const isLight = themeRef.current === 'light'
              const lineAlpha =
                (1 - d / 84) * (isLight ? 0.62 : 0.42) * depthAlpha * branchVisibility
              ctx.strokeStyle = `rgba(${a.rgb[0]}, ${a.rgb[1]}, ${a.rgb[2]}, ${lineAlpha})`
              ctx.beginPath()
              ctx.moveTo(a.x, a.y)
              ctx.lineTo(b.x, b.y)
              ctx.stroke()
              links++
              if (links >= 4) break
            }
          }
        }
      }

      if (cs > 0.03) {
        let tethers = 0
        ctx.lineWidth = 0.9 + cs * 0.8
        const maxTetherDist = 225
        for (let i = projected.length - 1; i >= 0; i--) {
          const pt = projected[i]
          if (pt.cursorDist < maxTetherDist) {
            const tetherAlpha =
              (1 - pt.cursorDist / maxTetherDist) * 0.78 * cs
            ctx.strokeStyle = `rgba(${pt.rgb[0]}, ${pt.rgb[1]}, ${pt.rgb[2]}, ${tetherAlpha})`
            ctx.beginPath()
            ctx.moveTo(mouse.x, mouse.y)
            ctx.lineTo(pt.x, pt.y)
            ctx.stroke()
            tethers++
            if (tethers >= 14) break
          }
        }
      }

      for (const pt of projected) {
        const [r, g, b] = pt.rgb
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${pt.alpha})`
        ctx.fill()
      }

      ctx.globalCompositeOperation = 'source-over'
      animId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animId)
      gsapCtx.revert()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  )
}