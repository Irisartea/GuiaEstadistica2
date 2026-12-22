import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import type { Distribution } from '../../content/types'
import styles from './graphics.module.css'

function choose(n: number, k: number) {
  let value = 1
  for (let i = 1; i <= k; i++) value *= (n - i + 1) / i
  return value
}

const binomial = Array.from({ length: 13 }, (_, x) => choose(12, x) * 0.4 ** x * 0.6 ** (12 - x))
const poisson = [Math.exp(-3)]
for (let x = 1; x <= 8; x++) poisson.push(poisson[x - 1] * 3 / x)

const TRIALS = 12
const P_SUCCESS = 0.4
const BALLS = 320
const SPAWN_MS = 30
const ROW_MS = 62
const SCALE = 520
const BASE = 299
const PEG_TOP = 34
const PEG_STEP = 8.6
const EXIT_Y = PEG_TOP + TRIALS * PEG_STEP
const binX = (x: number) => 83 + 42 * x
const pegX = (row: number, rights: number) => 335 + 21 * (2 * rights - row)
const mean = TRIALS * P_SUCCESS
const sd = Math.sqrt(mean * (1 - P_SUCCESS))
const normal = (x: number) => Math.exp(-(((x - mean) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI))
const curvePath = Array.from({ length: 131 }, (_, i) => {
  const x = -0.5 + i * 0.1
  return `${i ? 'L' : 'M'}${binX(x).toFixed(1)} ${(BASE - normal(x) * SCALE).toFixed(1)}`
}).join('')
const pegs = Array.from({ length: TRIALS }, (_, row) => Array.from({ length: row + 1 }, (_, k) => ({ row, k }))).flat()

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Ball = { id: number; start: number; path: number[]; bin: number; landed: boolean }
type Frame = { balls: { id: number; x: number; y: number }[]; counts: number[]; dropped: number; hits: number[]; progress: number; settled: boolean }

const finalFrame: Frame = { balls: [], counts: binomial.map(p => p * BALLS), dropped: BALLS, hits: pegs.map(() => -1e9), progress: 1, settled: true }

/** Máquina de Galton: cada bolita realiza 12 ensayos de Bernoulli con p = 0,4 y su bin final es X ∼ B(12; 0,4). */
function useGalton(svg: RefObject<SVGSVGElement | null>) {
  const [frame, setFrame] = useState<Frame>(() => ({ ...finalFrame, counts: binomial.map(() => 0), dropped: 0, progress: 0, settled: false }))

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setFrame(finalFrame); return }
    let visible = true
    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    if (svg.current) watcher.observe(svg.current)

    let random = seeded(2026)
    let clock = 0
    let last = performance.now()
    let raf = 0
    let balls: Ball[] = []
    let spawned = 0
    let counts = binomial.map(() => 0)
    let hits = pegs.map(() => -1e9)
    let phase: 'run' | 'hold' | 'drain' = 'run'
    let phaseStart = 0

    const pegIndex = (row: number, k: number) => row * (row + 1) / 2 + k

    function spawn() {
      const path = [0]
      for (let row = 0; row < TRIALS; row++) path.push(path[row] + (random() < P_SUCCESS ? 1 : 0))
      balls.push({ id: spawned, start: clock, path, bin: path[TRIALS], landed: false })
      spawned++
    }

    function tick(now: number) {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(now - last, 50)
      last = now
      if (!visible) return
      clock += dt

      if (phase === 'run') {
        while (spawned < BALLS && spawned * SPAWN_MS <= clock - phaseStart) spawn()
      }

      const shown: Frame['balls'] = []
      for (const ball of balls) {
        if (ball.landed) continue
        const age = clock - ball.start
        const row = Math.floor(age / ROW_MS)
        if (row < TRIALS) {
          const t = (age % ROW_MS) / ROW_MS
          const from = pegX(row, ball.path[row])
          const to = pegX(row + 1, ball.path[row + 1])
          const ease = t * t * (3 - 2 * t)
          hits[pegIndex(row, ball.path[row])] = Math.max(hits[pegIndex(row, ball.path[row])], ball.start + row * ROW_MS)
          shown.push({ id: ball.id, x: from + (to - from) * ease, y: PEG_TOP - 4 + PEG_STEP * (row + t) - Math.sin(Math.PI * t) * 5 })
        } else {
          const fall = (age - TRIALS * ROW_MS) / 1000
          const top = BASE - counts[ball.bin] / BALLS * SCALE
          const y = EXIT_Y + 140 * fall + 900 * fall * fall
          if (y >= top - 3) { ball.landed = true; counts[ball.bin]++; continue }
          shown.push({ id: ball.id, x: binX(ball.bin), y })
        }
      }
      balls = balls.filter(ball => !ball.landed)

      let progress = spawned / BALLS
      if (phase === 'run' && spawned === BALLS && balls.length === 0) { phase = 'hold'; phaseStart = clock }
      if (phase === 'hold' && clock - phaseStart > 5200) { phase = 'drain'; phaseStart = clock }
      if (phase === 'drain') {
        const t = Math.min((clock - phaseStart) / 700, 1)
        const drained = counts.map(c => c * (1 - t * t))
        progress = 1 - t
        if (t >= 1) {
          random = seeded(Math.floor(clock))
          counts = binomial.map(() => 0); spawned = 0; phase = 'run'; phaseStart = clock
        }
        setFrame({ balls: [], counts: drained, dropped: Math.round(BALLS * (1 - t)), hits: hits.map(h => h - clock), progress, settled: false })
        return
      }
      setFrame({ balls: shown, counts: [...counts], dropped: counts.reduce((a, b) => a + b, 0), hits: hits.map(h => h - clock), progress, settled: phase === 'hold' })
    }

    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); watcher.disconnect() }
  }, [svg])

  return frame
}

export function HeroPlot() {
  const svg = useRef<SVGSVGElement>(null)
  const { balls, counts, dropped, hits, progress, settled } = useGalton(svg)
  const curve = Math.min(Math.max((progress - .35) / .65, 0), 1)

  return <svg ref={svg} className={styles.heroPlot} viewBox="0 0 630 365" role="img"
    aria-label="Máquina de Galton: bolitas que realizan doce ensayos con probabilidad de éxito 0,4 forman la distribución binomial B(12; 0,4), que se aproxima a una curva normal. La mayor probabilidad corresponde a cinco éxitos.">
    <defs>
      <pattern id="hero-grid" width="28" height="28" patternUnits="userSpaceOnUse">
        <path d="M 28 0 H 0 V 28" className={styles.plotGrid} />
      </pattern>
      <linearGradient id="hero-bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" className={styles.barTop} />
        <stop offset="1" className={styles.barBottom} />
      </linearGradient>
      <radialGradient id="hero-ball">
        <stop offset="0" className={styles.ballCore} />
        <stop offset="1" className={styles.ballEdge} />
      </radialGradient>
    </defs>
    <path d="M62 20H608V299H62Z" fill="url(#hero-grid)" />
    {[.05, .10, .15, .20].map(value => <path key={value} d={`M62 ${BASE - value * SCALE}H608`} className={styles.plotGuide} />)}
    <path d="M62 20v279h550" className={styles.plotAxis} />
    <g className={styles.svgLabel}>
      <text x="63" y="12">P(X = x)</text>
      <text x="608" y="12" textAnchor="end">X ∼ B(12, 0.4)</text>
      <text x="608" y="30" textAnchor="end" className={styles.counter}>n = {Math.round(dropped)}</text>
      {[0, 0.05, 0.1, 0.15, 0.2].map(value => <text key={value} x="51" y={BASE + 4 - value * SCALE} textAnchor="end">{value.toFixed(2)}</text>)}
      <text x="610" y="344" textAnchor="end">x · éxitos</text>
    </g>

    <g className={styles.pegs}>
      {pegs.map(({ row, k }, i) => {
        const glow = Math.max(0, 1 + hits[i] / 260)
        return <circle key={i} cx={pegX(row, k)} cy={PEG_TOP + PEG_STEP * row} r={1.6 + glow * 1.4}
          style={{ opacity: .32 + glow * .68, '--peg-delay': `${row * 45 + k * 12}ms` } as CSSProperties} />
      })}
    </g>

    {counts.map((count, x) => {
      const height = count / BALLS * SCALE
      const target = binomial[x] * SCALE
      return <g key={x} data-highlighted={x === 5 || undefined}>
        <path d={`M${binX(x) - 12} ${BASE - target}h24`} className={styles.expected} />
        <rect className={styles.heroBar} x={binX(x) - 11} y={BASE - height} width="22" height={height} rx="3" />
        <text x={binX(x)} y="320" textAnchor="middle" className={styles.svgLabel}>{x}</text>
      </g>
    })}

    <path d={curvePath} className={styles.normalCurve} pathLength="1" style={{ strokeDashoffset: 1 - curve }} />
    <g className={styles.balls}>
      {balls.map(ball => <circle key={ball.id} cx={ball.x} cy={ball.y} r="3.4" />)}
    </g>

    <g className={styles.annotation} data-visible={settled || undefined}>
      <path className={styles.heroLeader} d={`M${binX(5)} ${BASE - binomial[5] * SCALE - 4}L${binX(5) + 34} 150H520`} />
      <circle cx={binX(5)} cy={BASE - binomial[5] * SCALE - 4} r="3.5" className={styles.heroPoint} />
      <text x="370" y="144" className={`${styles.svgLabel} ${styles.heroAnnotation}`}>P(X = 5) ≈ {binomial[5].toFixed(3)}</text>
      <text x="370" y="166" className={`${styles.svgLabel} ${styles.normalLabel}`}>≈ N(μ = 4,8; σ² = 2,88)</text>
    </g>
  </svg>
}

const figureNotes: Record<Distribution, string> = {
  binomial: 'Masa de probabilidad para 12 ensayos independientes con p = 0,4.',
  multinomial: 'Una combinación posible en nueve ensayos: cuatro, tres y dos resultados por categoría.',
  hipergeometrica: 'Población de 24 elementos, cinco de interés. Los contornos marcan una muestra de seis, sin reemplazo.',
  poisson: 'Masa de probabilidad de los conteos 0 a 8 con λ = 3.',
}

export function DistributionPlot({ kind, small = false }: { kind: Distribution; small?: boolean }) {
  const height = 120
  const base = 92
  const start = 28
  const end = 335
  const masses = kind === 'binomial' ? binomial : poisson
  const sample = [1, 6, 8, 13, 17, 22]
  const marked = [1, 4, 8, 14, 20]

  return <svg viewBox={`0 0 360 ${height}`} className={styles.distribution}
    {...(small ? { 'aria-hidden': true as const } : { role: 'img', 'aria-label': figureNotes[kind] })}>
    {kind === 'binomial' || kind === 'poisson' ? <>
      <path className={styles.plotGuide} d="M28 50H335M28 22H335" />
      <path className={styles.plotAxis} d="M28 18V92H335" />
      {masses.map((p, x) => {
        const step = (end - start) / masses.length
        const cx = start + step * (x + 0.5)
        const y = base - p * 310
        return <g key={x}>
          <rect x={cx - step * .27} y={y} width={step * .54} height={base - y} className={x === (kind === 'binomial' ? 5 : 3) ? styles.strongBar : styles.bar} />
          {!small && <text x={cx} y="108" textAnchor="middle">{x}</text>}
        </g>
      })}
      {!small && <text x="8" y="18">p</text>}
    </> : kind === 'multinomial' ? <>
      {[4, 3, 2].map((count, i) => <g key={i}>
        <rect x={30 + i * 108} y="18" width="84" height="68" rx="3" className={styles.group} />
        {Array.from({ length: count }, (_, dot) =>
          <circle key={dot} cx={59 + i * 108 + dot % 2 * 26} cy={39 + Math.floor(dot / 2) * 24} r="8" className={i === 0 ? styles.dot : i === 1 ? styles.bar : styles.ring} />)}
        {!small && <text x={72 + i * 108} y="108" textAnchor="middle">{['Ferrari', 'McLaren', 'Mercedes'][i]}</text>}
      </g>)}
    </> : <>
      {Array.from({ length: 24 }, (_, i) => {
        const cx = 27 + i % 12 * 28;
        const cy = 43 + Math.floor(i / 12) * 31;
        return <g key={i}>
          {sample.includes(i) && <rect x={cx - 11} y={cy - 11} width="22" height="22" rx="3" className={styles.sample} />}
          <circle cx={cx} cy={cy} r="5.5" className={marked.includes(i) ? styles.dot : styles.bar} />
        </g>
      })}
      {!small && <text x="17" y="108">N = 24 · K = 5 · n = 6</text>}
    </>}
  </svg>
}

export function DistributionFigure({ kind }: { kind: Distribution }) {
  return <figure className={styles.figure} data-reveal>
    <DistributionPlot kind={kind} />
    <figcaption>{figureNotes[kind]}</figcaption>
  </figure>
}
