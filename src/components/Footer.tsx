import { useEffect, useRef, useState } from 'react'
import { AGENCY } from '../data/agency'
import { useTheme } from '../theme'

interface Vec2 {
  x: number
  y: number
}

interface Piece {
  poly: Vec2[]
  local: Vec2[]
  cx: number
  cy: number
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  va: number
  settled: boolean
}

function polyAreaAndCentroid(pts: Vec2[]): { area: number; cx: number; cy: number } {
  let a = 0
  let cx = 0
  let cy = 0
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const p0 = pts[i]
    const p1 = pts[(i + 1) % n]
    const cross = p0.x * p1.y - p1.x * p0.y
    a += cross
    cx += (p0.x + p1.x) * cross
    cy += (p0.y + p1.y) * cross
  }
  a *= 0.5
  if (Math.abs(a) < 1e-5) return { area: 0, cx: pts[0]?.x ?? 0, cy: pts[0]?.y ?? 0 }
  return { area: Math.abs(a), cx: cx / (6 * a), cy: cy / (6 * a) }
}

function clipHalfPlane(poly: Vec2[], a: Vec2, b: Vec2, keepLeft: boolean): Vec2[] {
  const out: Vec2[] = []
  const n = poly.length
  const side = (p: Vec2) => {
    const c = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
    return keepLeft ? c >= 0 : c <= 0
  }
  const intersect = (p1: Vec2, p2: Vec2): Vec2 => {
    const dx1 = b.x - a.x
    const dy1 = b.y - a.y
    const dx2 = p2.x - p1.x
    const dy2 = p2.y - p1.y
    const denom = dx1 * dy2 - dy1 * dx2
    if (Math.abs(denom) < 1e-6) return p1
    const t = ((p1.x - a.x) * dy1 - (p1.y - a.y) * dx1) / denom
    return { x: p1.x + t * dx2, y: p1.y + t * dy2 }
  }

  for (let i = 0; i < n; i++) {
    const cur = poly[i]
    const prev = poly[(i + n - 1) % n]
    const curIn = side(cur)
    const prevIn = side(prev)
    if (curIn) {
      if (!prevIn) out.push(intersect(prev, cur))
      out.push(cur)
    } else if (prevIn) {
      out.push(intersect(prev, cur))
    }
  }
  return out
}

function makePieceFromPoly(
  poly: Vec2[],
  dx = 0,
  dy = 0,
  angle = 0,
  vx = 0,
  vy = 0,
  va = 0,
  settled = true
): Piece {
  const { cx, cy } = polyAreaAndCentroid(poly)
  const local = poly.map((p) => ({ x: p.x - cx, y: p.y - cy }))
  return {
    poly,
    local,
    cx,
    cy,
    x: cx + dx,
    y: cy + dy,
    vx,
    vy,
    angle,
    va,
    settled,
  }
}

export function Footer() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolved } = useTheme()
  const themeRef = useRef(resolved)
  themeRef.current = resolved

  const [hovering, setHovering] = useState(false)
  const redrawTexRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    redrawTexRef.current?.()
  }, [resolved])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const tex = document.createElement('canvas')
    const texCtx = tex.getContext('2d')
    if (!texCtx) return

    let dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = wrap.offsetWidth
    let h = wrap.offsetHeight
    let raf = 0
    let visible = false
    let pieces: Piece[] = []
    let textBox = { left: 0, top: 0, right: w, bottom: h }

    const trail: { x: number; y: number; life: number }[] = []
    const sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = []
    const pointer = { x: -100, y: -100, px: -100, py: -100, inside: false }
    let lastCutTime = 0

    const paintTexture = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      tex.width = Math.max(1, Math.floor(w * dpr))
      tex.height = Math.max(1, Math.floor(h * dpr))
      texCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      texCtx.clearRect(0, 0, w, h)

      const fontSize = Math.max(68, Math.min(240, w * 0.195))
      texCtx.font = `600 ${fontSize}px Manrope, system-ui, sans-serif`
      texCtx.textAlign = 'center'
      texCtx.textBaseline = 'alphabetic'
      texCtx.fillStyle = themeRef.current === 'light' ? '#111318' : '#F3F1EC'

      const m = texCtx.measureText(AGENCY.fullName)
      const asc = m.actualBoundingBoxAscent || fontSize * 0.72
      const desc = m.actualBoundingBoxDescent || fontSize * 0.2
      const leftExt = m.actualBoundingBoxLeft || m.width / 2
      const rightExt = m.actualBoundingBoxRight || m.width / 2

      // Align baseline right to the bottom of the footer
      const baselineY = h - desc - 6
      texCtx.fillText(AGENCY.fullName, w / 2, baselineY)

      textBox = {
        left: w / 2 - leftExt - 2,
        right: w / 2 + rightExt + 2,
        top: baselineY - asc - 2,
        bottom: baselineY + desc + 2,
      }
    }

    const resetPieces = () => {
      paintTexture()
      const initialRect: Vec2[] = [
        { x: textBox.left, y: textBox.top },
        { x: textBox.right, y: textBox.top },
        { x: textBox.right, y: textBox.bottom },
        { x: textBox.left, y: textBox.bottom },
      ]
      pieces = [makePieceFromPoly(initialRect, 0, 0, 0, 0, 0, 0, true)]
    }

    const onResize = () => {
      if (!wrap || !canvas) return
      const nextW = wrap.offsetWidth
      const nextH = wrap.offsetHeight
      if (Math.abs(nextW - w) < 2 && Math.abs(nextH - h) < 2) return
      w = nextW
      h = nextH
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      resetPieces()
    }

    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    resetPieces()
    redrawTexRef.current = paintTexture

    document.fonts?.ready.then(() => {
      paintTexture()
      if (pieces.length <= 1) resetPieces()
    })

    const segmentIntersectsPoly = (p1: Vec2, p2: Vec2, poly: Vec2[]) => {
      let hasPos = false
      let hasNeg = false
      for (const v of poly) {
        const c = (p2.x - p1.x) * (v.y - p1.y) - (p2.y - p1.y) * (v.x - p1.x)
        if (c > 0) hasPos = true
        else if (c < 0) hasNeg = true
        if (hasPos && hasNeg) break
      }
      if (!hasPos || !hasNeg) return false

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      for (const v of poly) {
        if (v.x < minX) minX = v.x
        if (v.y < minY) minY = v.y
        if (v.x > maxX) maxX = v.x
        if (v.y > maxY) maxY = v.y
      }
      const sMinX = Math.min(p1.x, p2.x) - 6
      const sMaxX = Math.max(p1.x, p2.x) + 6
      const sMinY = Math.min(p1.y, p2.y) - 6
      const sMaxY = Math.max(p1.y, p2.y) + 6
      return sMaxX >= minX && sMinX <= maxX && sMaxY >= minY && sMinY <= maxY
    }

    const sliceAll = (w1: Vec2, w2: Vec2) => {
      const now = performance.now()
      if (now - lastCutTime < 90) return
      if (pieces.length >= 28) return

      const sdx = w2.x - w1.x
      const sdy = w2.y - w1.y
      const slen = Math.hypot(sdx, sdy)
      if (slen < 12) return

      const nextPieces: Piece[] = []
      let didCut = false

      for (const piece of pieces) {
        const cos = Math.cos(-piece.angle)
        const sin = Math.sin(-piece.angle)

        const toTex = (wp: Vec2): Vec2 => {
          const rx = wp.x - piece.x
          const ry = wp.y - piece.y
          return {
            x: rx * cos - ry * sin + piece.cx,
            y: rx * sin + ry * cos + piece.cy,
          }
        }

        const t1 = toTex(w1)
        const t2 = toTex(w2)

        if (!segmentIntersectsPoly(t1, t2, piece.poly)) {
          nextPieces.push(piece)
          continue
        }

        const leftPoly = clipHalfPlane(piece.poly, t1, t2, true)
        const rightPoly = clipHalfPlane(piece.poly, t1, t2, false)

        const leftInfo = leftPoly.length >= 3 ? polyAreaAndCentroid(leftPoly) : { area: 0, cx: 0, cy: 0 }
        const rightInfo = rightPoly.length >= 3 ? polyAreaAndCentroid(rightPoly) : { area: 0, cx: 0, cy: 0 }

        if (leftInfo.area < 180 || rightInfo.area < 180) {
          nextPieces.push(piece)
          continue
        }

        didCut = true

        const nx = -sdy / slen
        const ny = sdx / slen
        const swipeX = Math.max(-8, Math.min(8, sdx * 0.16))
        const swipeY = Math.max(-6, Math.min(6, sdy * 0.12))

        const pCos = Math.cos(piece.angle)
        const pSin = Math.sin(piece.angle)
        const worldOffset = (info: { cx: number; cy: number }) => {
          const lx = info.cx - piece.cx
          const ly = info.cy - piece.cy
          return {
            wx: piece.x + lx * pCos - ly * pSin,
            wy: piece.y + lx * pSin + ly * pCos,
          }
        }

        const lWorld = worldOffset(leftInfo)
        const rWorld = worldOffset(rightInfo)

        // Pop upward slightly so bottom-aligned chunks separate and tumble back to floor
        const leftPiece = makePieceFromPoly(
          leftPoly,
          lWorld.wx - leftInfo.cx,
          lWorld.wy - leftInfo.cy,
          piece.angle,
          piece.vx + nx * 2.8 + swipeX * 0.55,
          piece.vy + ny * 2.2 - 3.6 + swipeY * 0.4,
          piece.va - (sdx >= 0 ? 0.032 : -0.032),
          false
        )

        const rightPiece = makePieceFromPoly(
          rightPoly,
          rWorld.wx - rightInfo.cx,
          rWorld.wy - rightInfo.cy,
          piece.angle,
          piece.vx - nx * 2.8 + swipeX * 0.45,
          piece.vy - ny * 2.2 - 2.6 + swipeY * 0.4,
          piece.va + (sdx >= 0 ? 0.032 : -0.032),
          false
        )

        nextPieces.push(leftPiece, rightPiece)
      }

      if (didCut) {
        lastCutTime = now
        pieces = nextPieces

        const mx = (w1.x + w2.x) / 2
        const my = (w1.y + w2.y) / 2
        const baseAngle = Math.atan2(sdy, sdx)
        for (let i = 0; i < 10; i++) {
          const a = baseAngle + (Math.random() - 0.5) * 1.3
          const spd = 2.5 + Math.random() * 5
          sparks.push({
            x: mx + (Math.random() - 0.5) * 24,
            y: my + (Math.random() - 0.5) * 24,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            life: 1,
          })
        }
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      if (!pointer.inside) {
        pointer.px = x
        pointer.py = y
        pointer.inside = true
      }

      trail.push({ x, y, life: 1 })
      if (trail.length > 22) trail.shift()

      sliceAll({ x: pointer.px, y: pointer.py }, { x, y })

      pointer.px = pointer.x
      pointer.py = pointer.y
      pointer.x = x
      pointer.y = y
    }

    const onPointerEnter = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      pointer.x = pointer.px = e.clientX - rect.left
      pointer.y = pointer.py = e.clientY - rect.top
      pointer.inside = true
      setHovering(true)
    }

    const onPointerLeave = () => {
      pointer.inside = false
      setHovering(false)
    }

    const draw = () => {
      if (!visible) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const isLight = themeRef.current === 'light'
      const bladeCore = isLight ? '17, 19, 24' : '243, 241, 236'
      const floorY = h - 4

      for (const p of pieces) {
        if (!p.settled) {
          p.vy += 0.36
          p.vx *= 0.985
          p.vy *= 0.99
          p.va *= 0.965

          p.x += p.vx
          p.y += p.vy
          p.angle += p.va

          const cos = Math.cos(p.angle)
          const sin = Math.sin(p.angle)
          let minWorldX = Infinity
          let maxWorldX = -Infinity
          let maxWorldY = -Infinity

          for (const v of p.local) {
            const wx = p.x + v.x * cos - v.y * sin
            const wy = p.y + v.x * sin + v.y * cos
            if (wx < minWorldX) minWorldX = wx
            if (wx > maxWorldX) maxWorldX = wx
            if (wy > maxWorldY) maxWorldY = wy
          }

          if (minWorldX < 8) {
            p.x += 8 - minWorldX
            p.vx = Math.abs(p.vx) * 0.45
          } else if (maxWorldX > w - 8) {
            p.x -= maxWorldX - (w - 8)
            p.vx = -Math.abs(p.vx) * 0.45
          }

          if (maxWorldY > floorY) {
            p.y -= maxWorldY - floorY
            if (p.vy > 0) p.vy *= -0.24
            p.vx *= 0.8
            p.va *= 0.65
            if (Math.abs(p.vy) < 0.4 && Math.abs(p.vx) < 0.15 && Math.abs(p.va) < 0.002) {
              p.vy = 0
              p.vx = 0
              p.va = 0
              p.settled = true
            }
          }
        }

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.angle)

        ctx.beginPath()
        p.local.forEach((v, idx) => {
          if (idx === 0) ctx.moveTo(v.x, v.y)
          else ctx.lineTo(v.x, v.y)
        })
        ctx.closePath()
        ctx.clip()

        ctx.drawImage(tex, -p.cx, -p.cy, w, h)
        ctx.restore()
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 0.085
        if (trail[i].life <= 0) trail.splice(i, 1)
      }

      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1]
          const p1 = trail[i]
          const prog = i / trail.length
          const alpha = p1.life * prog * 0.9

          ctx.strokeStyle = `rgba(255, 107, 53, ${alpha * 0.65})`
          ctx.lineWidth = prog * 7
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(p0.x, p0.y)
          ctx.lineTo(p1.x, p1.y)
          ctx.stroke()

          ctx.strokeStyle = `rgba(${bladeCore}, ${alpha})`
          ctx.lineWidth = prog * 2
          ctx.beginPath()
          ctx.moveTo(p0.x, p0.y)
          ctx.lineTo(p1.x, p1.y)
          ctx.stroke()
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.x += s.vx
        s.y += s.vy
        s.vx *= 0.94
        s.vy *= 0.94
        s.life -= 0.055
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx.fillStyle = `rgba(255, 107, 53, ${s.life})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, 1.8 * s.life, 0, Math.PI * 2)
        ctx.fill()
      }

      if (pointer.inside) {
        const vx = pointer.x - pointer.px
        const vy = pointer.y - pointer.py
        const angle = Math.hypot(vx, vy) > 1 ? Math.atan2(vy, vx) : -Math.PI / 4

        ctx.save()
        ctx.translate(pointer.x, pointer.y)
        ctx.rotate(angle)

        ctx.strokeStyle = '#FF6B35'
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(-14, 0)
        ctx.lineTo(14, 0)
        ctx.stroke()

        ctx.fillStyle = `rgb(${bladeCore})`
        ctx.beginPath()
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2)
        ctx.fill()

        ctx.restore()
      }

      raf = requestAnimationFrame(draw)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        cancelAnimationFrame(raf)
        if (visible) draw()
      },
      { threshold: 0.01 }
    )
    io.observe(wrap)

    wrap.addEventListener('pointermove', onPointerMove)
    wrap.addEventListener('pointerenter', onPointerEnter)
    wrap.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      wrap.removeEventListener('pointermove', onPointerMove)
      wrap.removeEventListener('pointerenter', onPointerEnter)
      wrap.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <footer className="bg-[var(--bg)] overflow-hidden transition-colors duration-300">
      <div
        ref={wrapRef}
        role="img"
        aria-label={AGENCY.fullName}
        className={`relative w-full h-[180px] sm:h-[220px] md:h-[260px] select-none touch-none ${
          hovering ? 'cursor-none' : 'cursor-crosshair'
        }`}
      >
        <canvas
          ref={canvasRef}
          className="block w-full h-full"
        />
      </div>
      <div className="px-6 md:px-12 py-8 border-t border-[var(--border)]">
        <a
          href="/blog/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
        >
          <span>Read the orbitly blog</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </footer>
  )
}
