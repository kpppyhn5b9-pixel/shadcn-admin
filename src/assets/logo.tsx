import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * Logo built from a geometric "construction" recipe.
 *
 * Clock angles are measured in degrees, clockwise from 12 o'clock:
 *   12h = 0°, 3h = 90°, 6h = 180°, 9h = 270°, 7h20 = 220°.
 *
 * Three concentric construction circles C1 < C2 < C3 are spaced by one
 * interval G (so R2 - R1 = R3 - R2 = G).
 */
const CX = 50
const CY = 50
const G = 9 // one interval (gap between consecutive circles)
const R1 = 13
const R2 = 22
const R3 = 31
const RINGS = [R1, R2, R3]

// 7h20 → 7 * 30° + 20min * 0.5°/min = 220°
const A720 = 220

// Point on the circle of radius r at the given clock angle (degrees).
function pt(deg: number, r: number): [number, number] {
  const a = (deg * Math.PI) / 180
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)]
}

const f = ([x, y]: [number, number]) => `${x.toFixed(2)} ${y.toFixed(2)}`

// Circular arc on radius r, from clock angle a0 to a1 (a1 > a0 = clockwise).
function arc(r: number, a0: number, a1: number) {
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  const sweep = a1 > a0 ? 1 : 0
  return `M ${f(pt(a0, r))} A ${r} ${r} 0 ${large} ${sweep} ${f(pt(a1, r))}`
}

// Radial segment along a single clock direction, between two radii.
function radial(deg: number, rIn: number, rOut: number) {
  return `M ${f(pt(deg, rIn))} L ${f(pt(deg, rOut))}`
}

// Spiral: angle sweeps a0 → a1 while radius interpolates r0 → r1.
function spiral(a0: number, a1: number, r0: number, r1: number, steps = 90) {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    d += (i ? ' L ' : 'M ') + f(pt(a0 + (a1 - a0) * t, r0 + (r1 - r0) * t))
  }
  return d
}

// Four-pointed star (sparkle) centered at (cx, cy).
function star(cx: number, cy: number, ro: number, ri: number) {
  let d = ''
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 * Math.PI) / 180
    const r = i % 2 === 0 ? ro : ri
    d += (i ? ' L ' : 'M ') + `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`
  }
  return d + ' Z'
}

// --- Pre-computed path data ---------------------------------------------

// Left side: an arc on each ring, from 7h20 up to 12h (clockwise).
const leftArcs = RINGS.map((r) => arc(r, A720, 360))

// Radial wall at 12h: from C3 down to C1, overshooting C1 inward by G/3.
const wall12 = radial(0, R1 - G / 3, R3)

// Radial wall at 7h20: from C3 down to the inner bottom (G/2 below C1),
// where the inward spiral begins.
const wall720 = radial(A720, R1 - G / 2, R3)

// Two thinner walls splitting the 12h → 7h20 span (0° → 220°) into thirds.
const wallM1 = radial(A720 / 3, R2, R3) // M1: C2 → C3
const wallM2 = radial((2 * A720) / 3, R1, R3) // M2: C1 → C3

// Inward spiral from the bottom of the 7h20 wall, diving toward the centre
// counter-clockwise over ~1 + 1/8 turns (405°).
const innerSpiral = spiral(A720, A720 - 405, R1 - G / 2, 0.6, 130)

// Right side: two spiral arcs from 12h (on C1 / C2) sweeping clockwise to
// 7h20, ending half an interval further out than where they started.
const rightSpiral1 = spiral(0, A720, R1, R1 + G / 2)
const rightSpiral2 = spiral(0, A720, R2, R2 + G / 2)

// Outer arc just past C3, along the bottom from 3h to 7h20. Its distance to
// C3 slides from ~G/3 (at 3h) to ~2G/3 (at 7h20).
const outerArc = spiral(90, A720, R3 + G / 3, R3 + (2 * G) / 3)

// Red four-pointed star, centred toward 1h30 (45°), ~2G/3 beyond C3.
const [sx, sy] = pt(45, R3 + (2 * G) / 3)
const starPath = star(sx, sy, G * 0.62, G * 0.22)

export function Logo({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      id='shadcn-admin-logo'
      viewBox='0 0 100 100'
      xmlns='http://www.w3.org/2000/svg'
      height='24'
      width='24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2.6'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={cn('size-6', className)}
      {...props}
    >
      <title>Shadcn-Admin</title>

      {/* Left construction arcs (C1, C2, C3) */}
      {leftArcs.map((d, i) => (
        <path key={`arc-${i}`} d={d} />
      ))}

      {/* Right spiral arcs */}
      <path d={rightSpiral1} />
      <path d={rightSpiral2} />

      {/* Inward spiral toward the centre */}
      <path d={innerSpiral} />

      {/* Outer sweeping arc */}
      <path d={outerArc} />

      {/* Thin dividing walls M1, M2 */}
      <path d={wallM1} strokeWidth='1.6' />
      <path d={wallM2} strokeWidth='1.6' />

      {/* Main radial walls (12h and 7h20) */}
      <path d={wall12} strokeWidth='3.4' />
      <path d={wall720} strokeWidth='3.4' />

      {/* Red four-pointed star */}
      <path d={starPath} fill='#ef4444' stroke='#ef4444' strokeWidth='1' />
    </svg>
  )
}
