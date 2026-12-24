// Lemar home page.
//
// Adapted from "Astronomy Club Website Template with Bubble Poster Design"
// (Astro Association Template) by Kedhareswer Naidu, listed as MIT on 21st.dev:
// https://21st.dev/@kedhareswer/templates/astronomy-club-website-template-with-bubble-poster-design
//
// The bubble wordmark, bubble bands, ribbons and tilting card are the
// template's. The logo, copy, game cards, question and player card are Lemar's.
// Bubbles are drawn on canvas and stop drawing while off-screen.

import * as React from "react"
import "@fontsource/poppins/latin-400.css"
import "@fontsource/poppins/latin-700.css"
import "@fontsource/poppins/latin-800.css"
import { GAMES, HERO, LINKS, MISSION, PLAYER_TYPES, QUESTIONS, RULES, STEPS } from "./content"
import { AA_CSS } from "./styles"

/* ------------------------------------------------------------------ types */

type AstroNavLink = { label: string; target: string }
type AstroPalette = { name: string; accent: string; frame: string; colors: string[] }
type AstroPaletteName = "cobalt" | "aurora" | "nebula" | "solar"
type Theme = "light" | "dark"

/* ------------------------------------------------------------------ logic */

// #region logic
function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v))
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashStr(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1)
  return 1 - Math.pow(1 - c, 3)
}

// "ASTRO.\nASSOCiATION" → lines. A literal backslash-n counts too, since
// that's what "\n" becomes in a JSX attribute.
function lines(s: string): string[] {
  return s.split(/\n|\\n/).filter((l) => l.length > 0)
}

type Bubble = { x: number; y: number; r: number; c: number; ph: number; amp: number; sp: number }

// A seeded confetti of circles covering a w × h field (and a little past its
// edges, so nothing reads as cut). Sizes lean small; the big ones go first so
// the small ones layer on top.
function buildBubbles(seed: number, w: number, h: number, nColors: number, density = 1, scale = 1): Bubble[] {
  const rnd = mulberry32(seed)
  const unit = Math.max(6, Math.min(w, h) * 0.12 * scale)
  const n = Math.round(clamp(((w * h) / (unit * unit * 1.25)) * density, 12, 1400))
  const out: Bubble[] = []
  for (let i = 0; i < n; i++) {
    const r = unit * (0.22 + 1.3 * Math.pow(rnd(), 2.3))
    out.push({
      x: rnd() * (w + r) - r / 2,
      y: rnd() * (h + r) - r / 2,
      r,
      c: 1 + Math.floor(rnd() * Math.max(1, nColors - 1)),
      ph: rnd() * Math.PI * 2,
      amp: 1 + rnd() * 3.5,
      sp: 0.25 + rnd() * 0.6,
    })
  }
  return out.sort((a, b) => b.r - a.r)
}

// The same confetti as a CSS background, for small surfaces that don't need a
// live canvas: hard-edged radial gradients over the ground colour.
function bubbleCss(seed: number, colors: string[], n = 34, maxR = 46): string {
  const rnd = mulberry32(seed)
  const layers: string[] = []
  for (let i = 0; i < n; i++) {
    const r = Math.round(6 + (maxR - 6) * Math.pow(rnd(), 1.8))
    const x = Math.round(rnd() * 100)
    const y = Math.round(rnd() * 100)
    const c = colors[1 + Math.floor(rnd() * Math.max(1, colors.length - 1))] ?? colors[0]
    layers.push("radial-gradient(circle at " + x + "% " + y + "%, " + c + " 0 " + r + "px, transparent " + (r + 0.6) + "px)")
  }
  return layers.reverse().join(", ") + ", " + (colors[0] ?? "#2b3bff")
}

// "1,840+" → { prefix: "", value: 1840, decimals: 0, suffix: "+" }
function splitStat(s: string): { prefix: string; value: number; decimals: number; suffix: string } | null {
  const m = s.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/)
  if (!m) return null
  const num = m[2].replace(/,/g, "")
  const dot = num.indexOf(".")
  return { prefix: m[1], value: parseFloat(num), decimals: dot < 0 ? 0 : num.length - dot - 1, suffix: m[3] }
}

function formatStat(s: string, t: number): string {
  const p = splitStat(s)
  if (!p) return s
  const v = p.value * easeOutCubic(t)
  const grouped = p.value >= 1000 && p.decimals === 0
  const body = grouped ? Math.round(v).toLocaleString("en-US") : v.toFixed(p.decimals)
  return p.prefix + body + p.suffix
}

// #endregion logic

/* ---------------------------------------------------------------- palettes */

const PALETTES: Record<AstroPaletteName, AstroPalette> = {
  cobalt: {
    name: "Cobalt",
    accent: "#2233ff",
    frame: "#8d9cff",
    colors: ["#2f47ff", "#1a2cff", "#3d63ff", "#1e88ff", "#27b4f5", "#12d0ff", "#1fe3c0", "#41ef96", "#7f93ff", "#b5c3ff", "#dfe6ff", "#0f1fc4", "#5a46ff"],
  },
  aurora: {
    name: "Aurora",
    accent: "#00876a",
    frame: "#86dcc2",
    colors: ["#00a884", "#007a63", "#00c49a", "#25e0a7", "#7ef5c4", "#00b3c7", "#1f8fff", "#a8f0d8", "#d9fff1", "#00594a", "#5be37f", "#c6f86a"],
  },
  nebula: {
    name: "Nebula",
    accent: "#6a22ff",
    frame: "#c3a8ff",
    colors: ["#6f3cff", "#4b1fd6", "#8f5bff", "#c04dff", "#ff4fd2", "#ff8ad9", "#3d6bff", "#b8a4ff", "#ead9ff", "#2a118f", "#ff6f91", "#7cd3ff"],
  },
  solar: {
    name: "Solar",
    accent: "#e23d00",
    frame: "#ffb48c",
    colors: ["#ff5a1f", "#e23d00", "#ff7a00", "#ffa400", "#ffd23f", "#ff3d6e", "#ff8f6b", "#ffe08a", "#fff1cc", "#b52a00", "#ff5fa2", "#ffc2a1"],
  },
}
const PALETTE_ORDER: AstroPaletteName[] = ["cobalt", "aurora", "nebula", "solar"]
const SECTION_KEYS = ["home", "about", "games", "try", "join"]

const NAV: AstroNavLink[] = [
  { label: "About", target: "about" },
  { label: "Games", target: "games" },
  { label: "Try it", target: "try" },
  { label: "Join", target: "join" },
]
const BRAND = "Lemar"
const RIBBON = "any lesson, six games"
const SEED = 102

const FONT_DISPLAY = '"Poppins","Noto Sans Ethiopic","Montserrat","Gilroy","Avenir Next","Century Gothic","Futura",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'
const FONT_MONO = '"JetBrains Mono","IBM Plex Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace'

/* ---------------------------------------------------------------- helpers */

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    if (typeof matchMedia !== "function") return
    const mq = matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener?.("change", on)
    return () => mq.removeEventListener?.("change", on)
  }, [])
  return reduced
}

// true once the element has been on screen
function useInView(threshold = 0.2) {
  const ref = React.useRef(null as HTMLElement | null)
  const [inView, setInView] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    if (typeof IntersectionObserver !== "function") {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [inView, threshold])
  return [ref, inView] as const
}

/* ------------------------------------------------------------------- logo */

// Lemar's mark, in a 100-unit box: an L inside a rounded square.
const LOGO = {
  ring: "M32 14H68A18 18 0 0 1 86 32V68A18 18 0 0 1 68 86H32A18 18 0 0 1 14 68V32A18 18 0 0 1 32 14Z",
  letter: "M41 32V67H64",
}

function LogoMark({ size = 40, className = "", title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg className={"aa-logo " + className} width={size} height={size} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g className="aa-logo-spin">
        <path d={LOGO.ring} strokeWidth="9" />
        <path d={LOGO.letter} strokeWidth="13" />
      </g>
    </svg>
  )
}

function Asterisk({ size = 22, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  const [turn, setTurn] = React.useState(0)
  return (
    <button
      type="button"
      className={"aa-ast " + className}
      style={{ ...style, transform: turn ? "rotate(" + turn * 120 + "deg)" : undefined }}
      onClick={() => setTurn((t) => t + 1)}
      aria-label="Spin"
      tabIndex={-1}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" aria-hidden="true">
        <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5" />
      </svg>
    </button>
  )
}

// the last line of a title, kept on one line
function Echo({ text }: { text: string }) {
  return <span className="aa-echo">{text}</span>
}

function Title({ text, className = "", as = "div" }: { text: string; className?: string; as?: "div" | "h1" | "h2" }) {
  const ls = lines(text)
  const Tag = as
  return (
    <Tag className={"aa-title " + className}>
      {ls.map((l, i) => (
        <span key={i}>{i === ls.length - 1 ? <Echo text={l} /> : l}</span>
      ))}
    </Tag>
  )
}

function Arrow({ size = 14 }: { size?: number }) {
  return (
    <svg className="aa-arr" width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  )
}

function Plus() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M8 2.5v11M2.5 8h11" />
    </svg>
  )
}

function Check() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 6.5l2.6 2.5L10 3.5" />
    </svg>
  )
}

function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z" />
    </svg>
  )
}

/* ---------------------------------------------------------------- bubbles */

type BubbleMask =
  | { kind: "text"; text: string; font: string; /** fraction of the width the word spans */ fit: number; x: number; baseline: number }
  | { kind: "logo"; cx: number; cy: number; /** logo box, as a fraction of the field's height */ size: number; bar?: boolean }
  | null

type Spark = { x: number; y: number; vx: number; vy: number; r: number; c: number; life: number }

// A seeded, living confetti field on canvas. Bubbles drift, scatter from the
// pointer and pop on click. A mask either keeps only what's inside a word, or
// knocks the logo out of the field so the page shows through.
function Bubbles({
  seed,
  colors,
  density = 1,
  scale = 1,
  mask = null,
  reduced,
  interactive = true,
  onPop,
}: {
  seed: number
  colors: string[]
  density?: number
  scale?: number
  mask?: BubbleMask
  reduced: boolean
  interactive?: boolean
  onPop?: () => void
}) {
  const ref = React.useRef(null as HTMLCanvasElement | null)
  const live = React.useRef({ colors, mask, onPop })
  live.current = { colors, mask, onPop }
  const redraw = React.useRef(() => {})
  const maskKey = mask ? JSON.stringify(mask) : ""

  React.useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext("2d")
    if (!cv || !ctx) return
    const host = (cv.parentElement?.parentElement ?? cv.parentElement) as HTMLElement
    const rand = mulberry32(seed ^ 0x5bd1e995)
    let w = 0
    let h = 0
    let dpr = 1
    let list: (Bubble & { ox: number; oy: number; s: number })[] = []
    let sparks: Spark[] = []
    let raf = 0
    let running = false
    let visible = true
    let knock = null as HTMLCanvasElement | null
    const ptr = { x: -1e4, y: -1e4, on: false, dx: 0, dy: 0, down: false }

    const buildKnock = () => {
      const m = live.current.mask
      knock = null
      if (!m || m.kind !== "logo" || typeof Path2D !== "function" || !w || !h) return
      const off = document.createElement("canvas")
      off.width = Math.round(w * dpr)
      off.height = Math.round(h * dpr)
      const o = off.getContext("2d")
      if (!o) return
      const s = (h * m.size) / 100
      o.setTransform(dpr, 0, 0, dpr, 0, 0)
      o.translate(m.cx * w - s * 50, m.cy * h - s * 50)
      o.scale(s, s)
      o.lineCap = "round"
      o.strokeStyle = "#000"
      o.lineWidth = 9
      o.stroke(new Path2D(LOGO.ring))
      o.lineJoin = "round"
      o.lineWidth = 13
      o.stroke(new Path2D(LOGO.letter))
      if (m.bar) {
        o.setTransform(dpr, 0, 0, dpr, 0, 0)
        o.fillRect(w * 0.72, h * 0.74, w * 0.3, h * 0.1)
      }
      knock = off
    }

    let textSize = 0
    let textFor = ""
    const draw = (t: number) => {
      const { colors: cols, mask: m } = live.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = cols[0] ?? "#2233ff"
      ctx.fillRect(0, 0, w, h)
      const ts = t / 1000
      const R = Math.max(70, Math.min(h, w) * 0.34)
      for (const b of list) {
        let tx = 0
        let ty = 0
        if (ptr.on) {
          const dx = b.x + b.ox - ptr.x
          const dy = b.y + b.oy - ptr.y
          const d = Math.hypot(dx, dy) || 1
          const reach = R + b.r
          if (d < reach) {
            const f = 1 - d / reach
            const push = f * f * R * 0.6
            tx = (dx / d) * push + ptr.dx * f * 0.6
            ty = (dy / d) * push + ptr.dy * f * 0.6
          }
        }
        if (reduced) {
          b.ox = tx
          b.oy = ty
          b.s = 1
        } else {
          b.ox += (tx - b.ox) * 0.09
          b.oy += (ty - b.oy) * 0.09
          b.s += (1 - b.s) * 0.07
        }
        const wx = reduced ? 0 : Math.sin(ts * b.sp + b.ph) * b.amp
        const wy = reduced ? 0 : Math.cos(ts * b.sp * 0.8 + b.ph) * b.amp
        ctx.fillStyle = cols[b.c % cols.length]
        ctx.beginPath()
        ctx.arc(b.x + b.ox + wx, b.y + b.oy + wy, Math.max(0.1, b.r * b.s), 0, Math.PI * 2)
        ctx.fill()
      }
      ptr.dx *= 0.85
      ptr.dy *= 0.85
      if (sparks.length) {
        for (const s of sparks) {
          s.x += s.vx
          s.y += s.vy
          s.vx *= 0.94
          s.vy = s.vy * 0.94 - 0.05
          s.life -= 0.022
          if (s.life <= 0) continue
          ctx.fillStyle = cols[s.c % cols.length]
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2)
          ctx.fill()
        }
        sparks = sparks.filter((s) => s.life > 0)
      }
      if (m && m.kind === "text") {
        const key = m.font + "|" + m.text + "|" + w + "|" + h + "|" + m.fit
        if (key !== textFor) {
          ctx.font = "800 100px " + m.font
          const mw = ctx.measureText(m.text).width || 1
          textSize = Math.min((100 * w * m.fit) / mw, h * 1.32)
          textFor = key
        }
        ctx.globalCompositeOperation = "destination-in"
        ctx.fillStyle = "#000"
        ctx.font = "800 " + textSize.toFixed(1) + "px " + m.font
        ctx.textBaseline = "alphabetic"
        ctx.fillText(m.text, w * m.x, h * m.baseline)
      } else if (knock) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.globalCompositeOperation = "destination-out"
        ctx.drawImage(knock, 0, 0)
      }
    }

    const loop = (t: number) => {
      draw(t)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduced || !visible || !w) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    redraw.current = () => {
      buildKnock()
      if (!running) draw(performance.now())
    }

    const resize = () => {
      // layout size, not the transformed box: a rotated ribbon must not stretch its bubbles
      if (!cv.clientWidth || !cv.clientHeight) return
      w = cv.clientWidth
      h = cv.clientHeight
      dpr = Math.min(2, devicePixelRatio || 1)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      list = buildBubbles(seed, w, h, live.current.colors.length, density, scale).map((b) => ({ ...b, ox: 0, oy: 0, s: 1 }))
      textFor = ""
      buildKnock()
      draw(performance.now())
      start()
    }

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top] as const
    }
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e)
      if (ptr.on) {
        ptr.dx = clamp(x - ptr.x, -40, 40)
        ptr.dy = clamp(y - ptr.y, -40, 40)
      }
      ptr.x = x
      ptr.y = y
      ptr.on = x >= -40 && y >= -40 && x <= w + 40 && y <= h + 40
      if (!running) draw(performance.now())
    }
    const onLeave = () => {
      ptr.on = false
      if (!running) draw(performance.now())
    }
    let downAt = [0, 0]
    const onDown = (e: PointerEvent) => {
      downAt = [e.clientX, e.clientY]
    }
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return
      if ((e.target as HTMLElement | null)?.closest?.("a,button,input,label,select,textarea")) return
      const [x, y] = local(e)
      if (x < 0 || y < 0 || x > w || y > h) return
      // only what you can see pops: the pixel under the pointer must be painted
      const px = ctx.getImageData(Math.round(x * dpr), Math.round(y * dpr), 1, 1).data
      if (px[3] < 10) return
      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i]
        if (Math.hypot(b.x + b.ox - x, b.y + b.oy - y) > b.r * b.s + 2) continue
        const n = live.current.colors.length
        const old = b.c
        b.c = 1 + ((b.c + Math.floor(rand() * (n - 2))) % Math.max(1, n - 1))
        b.s = reduced ? 1 : 0
        if (!reduced) {
          for (let k = 0; k < 9; k++) {
            const a = (k / 9) * Math.PI * 2 + rand() * 0.5
            const sp = 2 + rand() * 4
            sparks.push({ x: b.x + b.ox, y: b.y + b.oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: b.r * (0.18 + rand() * 0.22), c: old, life: 1 })
          }
        }
        live.current.onPop?.()
        if (!running) draw(performance.now())
        break
      }
    }

    resize()
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null
    ro?.observe(cv)
    const io =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver((es) => {
            visible = es.some((e) => e.isIntersecting)
            if (visible) start()
            else stop()
          })
        : null
    io?.observe(cv)
    const vis = () => (document.hidden ? stop() : start())
    document.addEventListener("visibilitychange", vis)
    if (interactive) {
      host.addEventListener("pointermove", onMove, { passive: true })
      host.addEventListener("pointerleave", onLeave)
      host.addEventListener("pointerdown", onDown)
      host.addEventListener("pointerup", onUp)
    }
    // a webfont the host loads later changes the word's width
    const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts
    let alive = true
    fonts?.ready?.then(() => {
      if (!alive) return
      textFor = ""
      if (!running) draw(performance.now())
    })
    return () => {
      alive = false
      stop()
      ro?.disconnect()
      io?.disconnect()
      document.removeEventListener("visibilitychange", vis)
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerleave", onLeave)
      host.removeEventListener("pointerdown", onDown)
      host.removeEventListener("pointerup", onUp)
    }
  }, [seed, density, scale, reduced, interactive])

  // palette swaps and mask changes repaint without reshuffling
  React.useEffect(() => {
    redraw.current()
  }, [colors, maskKey])

  return (
    <div className="aa-bub" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}

/* ------------------------------------------------------------------ stats */

function StatValue({ value, run, reduced }: { value: string; run: boolean; reduced: boolean }) {
  const [t, setT] = React.useState(reduced ? 1 : 0)
  React.useEffect(() => {
    if (!run) return
    if (reduced) {
      setT(1)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = clamp((now - t0) / 1600, 0, 1)
      setT(p)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, reduced])
  return <>{formatStat(value, t)}</>
}

/* ------------------------------------------------------------------ marquee */

function Marquee({ text, reverse, duration = 26, big }: { text: string; reverse?: boolean; duration?: number; big?: boolean }) {
  // each half must outrun the longest ribbon (190% of the stage), or its tail shows mid-loop
  const REPS = 10
  const items = Array.from({ length: REPS })
  const run = (key: string) => (
    <div key={key} style={{ display: "flex" }} aria-hidden={key === "b" ? true : undefined}>
      {items.map((_, i) => (
        <span className="aa-marq-item" key={i}>
          {text}
          <LogoMark size={big ? 64 : 36} />
        </span>
      ))}
    </div>
  )
  return (
    <div className={"aa-marq" + (reverse ? " aa-marq-r" : "")} style={{ ["--d" as string]: (duration * REPS) / 4 + "s" } as React.CSSProperties}>
      {run("a")}
      {run("b")}
    </div>
  )
}

/* ----------------------------------------------------------------- template */

export default function LemarHome({ onStaffSignIn }: { onStaffSignIn?: () => void }) {
  const uid = "aa" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const reduced = useReducedMotion()
  const seed = SEED
  const display = FONT_DISPLAY

  /* palette */
  const swatches = PALETTE_ORDER.map((k) => PALETTES[k])
  const [pal, setPal] = React.useState(PALETTES.cobalt)
  const colors = pal.colors

  /* theme: "system" follows the host's .dark class first, then the OS */
  const [theme, setTheme] = React.useState("light" as Theme)
  const [themeTouched, setThemeTouched] = React.useState(false)
  React.useEffect(() => {
    if (themeTouched) return
    const read = () =>
      setTheme(
        document.documentElement.classList.contains("dark") ||
          (typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches)
          ? "dark"
          : "light",
      )
    read()
    const mo = new MutationObserver(read)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    const mq = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null
    mq?.addEventListener?.("change", read)
    return () => {
      mo.disconnect()
      mq?.removeEventListener?.("change", read)
    }
  }, [themeTouched])
  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark"
    setThemeTouched(true)
    setTheme(next)
  }

  /* sections + nav */
  const sections = React.useRef({} as Record<string, HTMLElement | null>)
  const setSection = (key: string) => (el: HTMLElement | null) => {
    sections.current[key] = el
  }
  const [active, setActive] = React.useState("")
  const [menu, setMenu] = React.useState(false)
  React.useEffect(() => {
    if (typeof IntersectionObserver !== "function") return
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.section ?? "")
      },
      { rootMargin: "-40% 0px -55% 0px" },
    )
    Object.values(sections.current).forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])
  const scrollTo = (target: string) => {
    const el = sections.current[target]
    setMenu(false)
    if (!el) return false
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
    setActive(target)
    return true
  }
  const go = (target: string) => (e: React.MouseEvent) => {
    if (scrollTo(target)) e.preventDefault()
  }
  /* hero */
  const [pops, setPops] = React.useState(0)
  const popsRef = React.useRef(0)
  const handlePop = React.useCallback(() => {
    popsRef.current += 1
    setPops(popsRef.current)
  }, [])
  const [wide, setWide] = React.useState(true)
  const shellRef = React.useRef(null as HTMLDivElement | null)
  useIsoLayoutEffect(() => {
    const el = shellRef.current
    if (!el) return
    const read = () => setWide(el.clientWidth >= 640)
    read()
    if (typeof ResizeObserver !== "function") return
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const wordMask = React.useMemo(
    () => ({ kind: "text" as const, text: HERO.wordmark, font: display, fit: wide ? 0.69 : 0.94, x: 0.03, baseline: 0.8 }),
    [HERO.wordmark, display, wide],
  )
  const bandMask = React.useMemo(() => ({ kind: "logo" as const, cx: wide ? 0.5 : 0.66, cy: 0.5, size: 0.92, bar: wide }), [wide])
  const footMask = React.useMemo(() => ({ kind: "logo" as const, cx: 0.52, cy: 0.88, size: 1.9 }), [])

  /* ribbons follow the pointer a little */
  const stageRef = React.useRef(null as HTMLDivElement | null)
  const onStageMove = (e: React.PointerEvent) => {
    const el = stageRef.current
    if (!el || reduced) return
    const r = el.getBoundingClientRect()
    el.style.setProperty("--mx", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3))
    el.style.setProperty("--my", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3))
  }
  const onStageLeave = () => {
    stageRef.current?.style.setProperty("--mx", "0")
    stageRef.current?.style.setProperty("--my", "0")
  }

  /* games */
  const [open, setOpen] = React.useState(-1)
  const cardFill = (i: number) => bubbleCss(seed * 31 + i * 7, colors, 30, 52)
  const aimFill = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement
    const r = el.getBoundingClientRect()
    el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%")
    el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%")
  }

  /* try a question */
  const [qi, setQi] = React.useState(0)
  const [picked, setPicked] = React.useState(-1)
  const q = QUESTIONS[qi]
  const answered = picked >= 0
  const nextQuestion = () => {
    setQi((n) => (n + 1) % QUESTIONS.length)
    setPicked(-1)
  }

  /* player card */
  const [tier, setTier] = React.useState(0)
  const [name, setName] = React.useState("")
  const chosen = PLAYER_TYPES[tier]
  const cardRef = React.useRef(null as HTMLDivElement | null)
  const tilt = (e: React.PointerEvent) => {
    const el = cardRef.current
    if (!el || reduced) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty("--rx", (x * 16).toFixed(2) + "deg")
    el.style.setProperty("--ry", (-y * 12).toFixed(2) + "deg")
    el.style.setProperty("--sx", ((1 - (x + 0.5)) * 100).toFixed(1) + "%")
  }
  const untilt = () => {
    const el = cardRef.current
    if (!el) return
    el.style.setProperty("--rx", "0deg")
    el.style.setProperty("--ry", "0deg")
    el.style.setProperty("--sx", "100%")
  }

  /* reveals */
  const [missionRef, missionIn] = useInView(0.15)
  const [projRef, projIn] = useInView(0.1)
  const [nightsRef, nightsIn] = useInView(0.12)
  const [joinRef, joinIn] = useInView(0.12)

  const rootStyle = {
    minHeight: "100svh",
    "--aa-h": "100svh",
    "--aa-max": "1240px",
    "--aa-accent": pal.accent,
    "--aa-frame": pal.frame,
    "--aa-display": display,
    "--aa-body": display,
    "--aa-mono": FONT_MONO,
  } as React.CSSProperties

  const navLink = (l: AstroNavLink, i: number) => {
    const internal = SECTION_KEYS.includes(l.target)
    return (
      <a
        key={i}
        className="aa-link"
        href={internal ? "#" + l.target : l.target}
        aria-current={internal && active === l.target ? "true" : undefined}
        onClick={internal ? go(l.target) : undefined}
      >
        {l.label}
      </a>
    )
  }

  const swatchRow = (
    <div className="aa-swatches" role="group" aria-label="Page colours">
      {swatches.map((p) => (
        <button key={p.name} type="button" aria-pressed={p.name === pal.name} aria-label={p.name + " colours"} title={p.name} className="aa-sw" style={{ background: "conic-gradient(" + [p.colors[1], p.colors[4], p.colors[6], p.colors[1]].join(",") + ")" }} onClick={() => setPal(p)} />
      ))}
    </div>
  )

  return (
    <div className="aa-root" data-theme={theme} style={rootStyle}>
      <style>{AA_CSS}</style>
      <div className="aa-shell" ref={shellRef}>
        {/* ------------------------------------------------------------ nav */}
        <header className="aa-nav">
          <div className="aa-in">
            <a className="aa-brand" href="#home" onClick={go("home")} aria-label={BRAND + " home"}>
              <LogoMark size={34} />
              <span>{BRAND}</span>
            </a>
            <span className="aa-issue">{HERO.issue}</span>
            <nav className="aa-links" aria-label="Sections">
              {NAV.map(navLink)}
            </nav>
            <div className="aa-nav-end">
              {swatchRow}
              <button type="button" className="aa-icon" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
                <ThemeIcon dark={theme === "dark"} />
              </button>
              <a className="aa-btn aa-btn-solid" href={LINKS.play}>
                Play now
                <Arrow size={12} />
              </a>
              <button type="button" className="aa-icon aa-menu-btn" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu((m) => !m)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  {menu ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /> : <path d="M2.5 5h11M2.5 11h11" />}
                </svg>
              </button>
            </div>
          </div>
          {menu && (
            <nav className="aa-mobile" aria-label="Sections">
              {NAV.map(navLink)}
              {swatchRow}
            </nav>
          )}
        </header>

        {/* ----------------------------------------------------------- hero */}
        <section className="aa-hero aa-sec" ref={setSection("home")} data-section="home">
          <div className="aa-orbits" aria-hidden="true">
            <svg style={{ left: "38%", top: "-30%", width: "90cqi", height: "90cqi" }} viewBox="0 0 100 100" fill="none">
              <g className="aa-orbit-spin">
                <circle cx="50" cy="50" r="49" stroke="currentColor" strokeWidth=".15" />
                <circle cx="99" cy="50" r=".9" fill="var(--aa-blue)" />
              </g>
            </svg>
            <svg style={{ left: "-22%", top: "30%", width: "60cqi", height: "60cqi" }} viewBox="0 0 100 100" fill="none">
              <g className="aa-orbit-spin aa-orbit-spin-r">
                <circle cx="50" cy="50" r="49" stroke="currentColor" strokeWidth=".2" />
                <circle cx="50" cy="1" r="1.4" fill={colors[6]} />
                {Array.from({ length: 14 }).map((_, i) => {
                  const a = Math.PI * 0.62 + i * 0.075
                  return <circle key={i} cx={50 + Math.cos(a) * 44} cy={50 + Math.sin(a) * 44} r={0.35 + (14 - i) * 0.06} fill={colors[(i % (colors.length - 1)) + 1]} opacity={0.4 + (14 - i) / 28} />
                })}
              </g>
            </svg>
          </div>

          <h1 className="aa-sr">Lemar turns any lesson into a game</h1>
          <div className="aa-wm">
            <Bubbles seed={seed} colors={colors} density={2} scale={0.4} mask={wordMask} reduced={reduced} onPop={handlePop} />
            <div className="aa-hero-mark">
              <LogoMark size={150} title={BRAND + " logo"} />
              {wide && <Title text={HERO.title} className="aa-hero-title" />}
            </div>
          </div>

          <div className="aa-in">
            <div className="aa-hero-row">
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <span className="aa-issue-big">{HERO.issue}</span>
                {!wide && <Title text={HERO.title} className="aa-hero-title" />}
                {HERO.hint && (
                  <span className="aa-hint aa-mono" aria-live="polite">
                    <i className="aa-pop-dot" />
                    {HERO.hint}
                    {pops > 0 && <b>{pops} popped</b>}
                  </span>
                )}
              </div>
              <div className="aa-hero-copy">
                <Asterisk size={20} style={{ alignSelf: "flex-start" }} />
                <p>{HERO.blurb}</p>
                <div className="aa-ctas">
                  <a className="aa-btn aa-btn-solid" href={LINKS.play}>
                    {HERO.primaryCta}
                    <Arrow />
                  </a>
                  <button type="button" className="aa-btn aa-btn-line" onClick={() => scrollTo("try")}>
                    {HERO.secondaryCta}
                  </button>
                </div>
                <div className="aa-credit">{HERO.credit}</div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- mission */}
        <section className="aa-sec" ref={setSection("about")} data-section="about">
          <div className="aa-band">
            <Bubbles seed={seed + 1} colors={colors} density={2} scale={0.42} mask={bandMask} reduced={reduced} onPop={handlePop} />
            <Title text={MISSION.bandTitle} className="aa-band-title" />
            <Asterisk size={18} />
          </div>
          <div className="aa-in">
            <div className="aa-kicker">
              <span className="aa-label">{MISSION.kicker}</span>
              <Asterisk size={26} />
            </div>
            {MISSION.meta.length > 0 && (
              <div className="aa-meta">
                {MISSION.meta.map((m, i) => (
                  <span key={i} className="aa-label">
                    {m}
                  </span>
                ))}
              </div>
            )}
            <div className="aa-mission aa-reveal" ref={missionRef as React.Ref<HTMLDivElement>} data-in={missionIn}>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <h2 className="aa-h2">{MISSION.title}</h2>
                <p className="aa-lede">{MISSION.body}</p>
              </div>
              <dl className="aa-stats">
                {MISSION.stats.map((s, i) => (
                  <div className="aa-stat" key={i}>
                    <dt>
                      <StatValue value={s.value} run={missionIn} reduced={reduced} />
                    </dt>
                    <dd className="aa-mono" style={{ color: "var(--aa-muted)" }}>
                      {s.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------- projects */}
        <section className="aa-sec aa-pad" ref={setSection("games")} data-section="games" style={{ paddingTop: 0 }}>
          <div className="aa-stage" ref={stageRef} onPointerMove={onStageMove} onPointerLeave={onStageLeave}>
            <div className="aa-orbits" aria-hidden="true">
              <svg style={{ left: "-12%", top: "8%", width: "64cqi", height: "64cqi" }} viewBox="0 0 100 100" fill="none">
                <circle cx="50" cy="50" r="49" stroke="currentColor" strokeWidth=".18" />
                <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth=".18" />
              </svg>
            </div>
            <div className="aa-stage-type aa-title" aria-hidden="true">
              {lines("ANY\nLESSON").map((l, i, all) => (
                <span key={i} style={{ position: "relative", display: "block" }}>
                  {i === all.length - 1 ? <Echo text={l} /> : l}
                  {i === all.length - 1 && <sup>×6</sup>}
                </span>
              ))}
            </div>
            <div className="aa-rib" style={{ ["--x" as string]: "26%", ["--y" as string]: "62%", ["--w" as string]: "190%", ["--r" as string]: "-32deg", ["--k" as string]: "10" } as React.CSSProperties}>
              <Bubbles seed={seed + 2} colors={colors} density={1.8} scale={0.7} reduced={reduced} interactive={false} />
            </div>
            <div className="aa-rib aa-rib-ink" style={{ ["--x" as string]: "33%", ["--y" as string]: "56%", ["--w" as string]: "190%", ["--r" as string]: "70deg", ["--k" as string]: "-14" } as React.CSSProperties}>
              <Marquee text={lines("ANY\nLESSON").slice(-1)[0] ?? ""} duration={30} big />
            </div>
            <div className="aa-rib" style={{ ["--x" as string]: "56%", ["--y" as string]: "62%", ["--w" as string]: "190%", ["--r" as string]: "16deg", ["--k" as string]: "8" } as React.CSSProperties}>
              <Bubbles seed={seed + 3} colors={colors} density={1.8} scale={0.7} reduced={reduced} interactive={false} />
            </div>
            <div className="aa-rib aa-rib-ink" style={{ ["--x" as string]: "86%", ["--y" as string]: "64%", ["--w" as string]: "190%", ["--r" as string]: "38deg", ["--k" as string]: "-18" } as React.CSSProperties}>
              <Marquee text={RIBBON} reverse duration={22} />
            </div>
            <div className="aa-stage-foot">
              <div className="aa-stage-sign">
                <b>{BRAND}</b>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12 }}>
                <p className="aa-stage-body">Every new game type instantly works with every lesson already in Lemar, and every new lesson instantly plays in every game.</p>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--aa-ink)" }} className="aa-stage-sign">
                  <LogoMark size={52} />
                  <Asterisk size={18} style={{ color: "var(--aa-ink)" }} />
                </span>
              </div>
            </div>
          </div>

          <div className="aa-in aa-reveal" ref={projRef as React.Ref<HTMLDivElement>} data-in={projIn} style={{ marginTop: "clamp(36px,6cqi,72px)" }}>
            <div className="aa-proj-head">
              <h2 className="aa-h2" style={{ maxWidth: "16ch" }}>
                One lesson. Six ways to play.
              </h2>
              <span className="aa-label">6 playable now · 2 in development</span>
            </div>
            <div className="aa-proj-grid">
              {GAMES.map((g, i) => {
                const isOpen = open === i
                return (
                  <article key={g.title} className="aa-card" data-open={isOpen}>
                    <div className="aa-card-top" data-soon={g.image ? undefined : ""} onPointerMove={aimFill} onPointerEnter={aimFill}>
                      <div className="aa-card-fill" style={{ background: cardFill(i) }} />
                      <span className="aa-card-code" aria-hidden="true">{i + 1}</span>
                      {g.image ? <img className="aa-card-shot" src={g.image} alt={g.title + " on a phone"} width={540} height={1110} loading="lazy" style={{ objectPosition: "50% " + g.focus }} /> : <LogoMark size={44} />}
                    </div>
                    <div className="aa-card-body">
                      <span className="aa-chip" data-s={g.image ? "ongoing" : "archived"}>
                        <i />
                        {g.image ? "Playable now" : "In development"}
                      </span>
                      <h3>{g.title}</h3>
                      <p>{g.summary}</p>
                      {g.detail && (
                        <>
                          <div className="aa-more" id={uid + "-p" + i} aria-hidden={!isOpen}>
                            <div>
                              <div className="aa-more-in">
                                <p>{g.detail}</p>
                                <a className="aa-btn aa-btn-ink" style={{ alignSelf: "flex-start" }} href={LINKS.play} tabIndex={isOpen ? 0 : -1}>
                                  Play now
                                  <Arrow />
                                </a>
                              </div>
                            </div>
                          </div>
                          <div className="aa-card-foot">
                            <button type="button" className="aa-toggle" aria-expanded={isOpen} aria-controls={uid + "-p" + i} onClick={() => setOpen(isOpen ? -1 : i)}>
                              <Plus />
                              {isOpen ? "Close" : "How it plays"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ try it */}
        <section className="aa-sec aa-pad" ref={setSection("try")} data-section="try" style={{ paddingTop: 0 }}>
          <div className="aa-in aa-reveal" ref={nightsRef as React.Ref<HTMLDivElement>} data-in={nightsIn}>
            <div className="aa-meta">
              <span className="aa-label">Try a question</span>
              <span className="aa-label">How it works</span>
            </div>
            <div className="aa-proj-head" style={{ marginTop: "clamp(22px,3cqi,36px)", marginBottom: 0 }}>
              <h2 className="aa-h2" style={{ maxWidth: "18ch" }}>From any lesson to a game, in four steps.</h2>
              <Asterisk size={30} />
            </div>
            <div className="aa-nights">
              <div className="aa-sky">
                <div className="aa-sky-row">
                  <span className="aa-label">From {q.game}</span>
                  <span className="aa-label">{qi + 1} / {QUESTIONS.length}</span>
                </div>
                <h3 className="aa-q">{q.text}</h3>
                <div className="aa-answers">
                  {q.options.map((o, n) => (
                    <button key={o} type="button" className="aa-answer" data-r={!answered ? undefined : n === q.answer ? "right" : n === picked ? "wrong" : "off"} aria-disabled={answered} onClick={() => !answered && setPicked(n)}>
                      {o}
                      {answered && n === q.answer && <Check />}
                    </button>
                  ))}
                </div>
                <p className="aa-verdict" role="status">
                  {!answered ? "Pick an answer." : picked === q.answer ? "Right! That is how you score in every Lemar game." : "It is " + q.options[q.answer] + ". In Lemar, a missed question comes back until you know it."}
                </p>
                <button type="button" className="aa-btn aa-btn-solid" style={{ width: "100%" }} onClick={nextQuestion}>
                  Next question
                  <Arrow />
                </button>
              </div>
              <ol className="aa-events">
                {STEPS.map((step, i) => (
                  <li className="aa-event" key={step.title}>
                    <span className="aa-date" aria-hidden="true">
                      <b>{i + 1}</b>
                    </span>
                    <div>
                      <h3>{step.title}</h3>
                      <p className="aa-step-text">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <h2 className="aa-h2 aa-rules-h">Every game plays by the same learning rules.</h2>
            <dl className="aa-rules">
              {RULES.map((rule) => (
                <div key={rule.title}>
                  <dt>{rule.title}</dt>
                  <dd>{rule.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ----------------------------------------------------------- join */}
        <section className="aa-sec aa-pad" ref={setSection("join")} data-section="join" style={{ paddingTop: 0 }}>
          <div className="aa-in aa-reveal" ref={joinRef as React.Ref<HTMLDivElement>} data-in={joinIn}>
            <div className="aa-meta">
              <span className="aa-label">Students, teachers and schools</span>
              <span className="aa-label">No email needed to play</span>
            </div>
            <div className="aa-join">
              <div>
                <h2 className="aa-h2" style={{ marginTop: "clamp(18px,3cqi,30px)" }}>
                  Your nickname. Your PIN. Any phone.
                </h2>
                <p className="aa-lede" style={{ margin: "16px 0 22px" }}>
                  A player profile is just a nickname and a 4-digit PIN. You can also play without signing up.
                </p>
                <div className="aa-tiers" role="radiogroup" aria-label="Who are you?">
                  {PLAYER_TYPES.map((t, i) => (
                    <button
                      key={t.name + i}
                      type="button"
                      role="radio"
                      aria-checked={tier === i}
                      className="aa-tier"
                      onClick={() => setTier(i)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                          e.preventDefault()
                          setTier((tier + 1) % PLAYER_TYPES.length)
                        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                          e.preventDefault()
                          setTier((tier - 1 + PLAYER_TYPES.length) % PLAYER_TYPES.length)
                        }
                      }}
                      tabIndex={tier === i ? 0 : -1}
                    >
                      <span className="aa-tier-name">
                        {t.name}
                        <span className="aa-radio" />
                      </span>
                      <span style={{ fontSize: 13, color: "var(--aa-muted)" }}>{t.blurb}</span>
                      <ul>
                        {t.perks.map((p, k) => (
                          <li key={k}>
                            <Check />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </button>
                  ))}
                </div>
                <form className="aa-form" action={chosen.href} method="get" onSubmit={(e) => { e.preventDefault(); location.href = chosen.href }}>
                  <label className="aa-sr" htmlFor={uid + "-name"}>Nickname</label>
                  <input id={uid + "-name"} className="aa-field" value={name} maxLength={20} autoComplete="off" placeholder="Try a nickname" onChange={(e) => setName(e.target.value)} />
                  <button type="submit" className="aa-btn aa-btn-solid">
                    {chosen.cta}
                    <Arrow />
                  </button>
                </form>
                <p className="aa-msg">This previews your card. You choose your real nickname and PIN in the app.</p>
              </div>

              <div className="aa-card-wrap">
                <div
                  ref={cardRef}
                  className="aa-member"
                  onPointerMove={tilt}
                  onPointerLeave={untilt}
                  aria-label={"Player card preview for " + (name.trim() || "you")}
                  role="img"
                >
                  <div className="aa-member-bg" style={{ background: bubbleCss(hashStr(name + chosen.name) || seed, colors, 46, 60) }} />
                  <div className="aa-member-rib">
                    <Marquee text={RIBBON} duration={18} />
                  </div>
                  <div className="aa-member-in">
                    <div className="aa-member-top">
                      <Title text={HERO.title} />
                      <LogoMark size={52} />
                    </div>
                    <div className="aa-member-bottom">
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <small>Lemar {chosen.name.toLowerCase()}</small>
                        <div className="aa-member-name">{name.trim() || "Your nickname"}</div>
                      </div>
                      <div className="aa-member-no">
                        <small>PIN</small>
                        ••••
                      </div>
                    </div>
                  </div>
                  <div className="aa-member-shine" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- footer */}
        <footer className="aa-sec">
          <div className="aa-foot-band">
            <Bubbles seed={seed + 4} colors={colors} density={2} scale={0.5} mask={footMask} reduced={reduced} onPop={handlePop} />
            <Title text={HERO.title} />
            {wide && (
              <div className="aa-band-tag">
                {RIBBON}
                <LogoMark size={48} />
              </div>
            )}
          </div>
          <div className="aa-in aa-foot">
            <p className="aa-tagline">Every lesson deserves to be played.</p>
            <span className="aa-label" style={{ color: "var(--aa-ink)", fontSize: 11.5 }}>
              Free to play · Works offline · English and አማርኛ
            </span>
            <nav className="aa-foot-links" aria-label="Footer">
              <a href={LINKS.play}>Play now</a>
              <a href={LINKS.play}>Make a game</a>
              <a href={LINKS.site}>Install the app</a>
              {LINKS.schoolsEmail && <a href={"mailto:" + LINKS.schoolsEmail}>Schools and partners</a>}
              {onStaffSignIn && <button type="button" onClick={onStaffSignIn}>Staff sign in</button>}
            </nav>
            <div className="aa-foot-end">
              <button type="button" className="aa-icon" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
                <ThemeIcon dark={theme === "dark"} />
              </button>
              <a href="#home" className="aa-toggle" onClick={go("home")}>
                Back to top ↑
              </a>
              <span className="aa-mono">
                © {new Date().getFullYear()} {BRAND}
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
