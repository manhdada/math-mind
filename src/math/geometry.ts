// Hình học cho Vương Quốc Hình: mô tả hình bằng token "{g:...}" và các tính chất của hình.
// Token được vẽ bằng SVG (ui/components/GeoFigure.tsx). Mọi tọa độ nằm trong khung 100 × 100
// (trừ khi ghi khác), tính sẵn ở đây để phần vẽ và phần kiểm thử dùng chung một nguồn.
import { createRng } from './rng'

export type Pt = [number, number]

export const GEO_TOKEN = /\{g:[^{}]+\}/
export const isGeoToken = (t: string) => new RegExp(`^${GEO_TOKEN.source}$`).test(t)

export function geo(kind: string, ...args: (string | number)[]): string {
  return `{g:${[kind, ...args].join(':')}}`
}

export function parseGeo(token: string): { kind: string; args: string[] } | null {
  if (!isGeoToken(token)) return null
  const [kind, ...args] = token.slice(3, -1).split(':')
  return { kind, args }
}

// ---------- Hình phẳng có tên ----------
export const SHAPE_NAMES = [
  'triangle',
  'equiTri',
  'rtriangle',
  'square',
  'rect',
  'rhombus',
  'parallelogram',
  'trapezoid',
  'rtrap',
  'quad',
  'pentagon',
  'hexagon',
  'circle',
  'house',
  'kite',
  'arrow',
  'heart',
] as const
export type ShapeName = (typeof SHAPE_NAMES)[number]

const regular = (n: number, r = 40, cx = 50, cy = 52, rot = -Math.PI / 2): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (2 * Math.PI * i) / n
    return [round(cx + r * Math.cos(a)), round(cy + r * Math.sin(a))]
  })

const round = (x: number) => Math.round(x * 10) / 10

/** Ba kiểu vẽ khác nhau (kích thước, tỉ lệ) cho mỗi hình, không xoay để không gây nhầm. */
const SHAPE_VARIANTS: Record<Exclude<ShapeName, 'circle' | 'heart'>, Pt[][]> = {
  triangle: [
    [[50, 12], [90, 86], [10, 86]],
    [[38, 16], [88, 84], [14, 84]],
    [[64, 20], [86, 82], [12, 82]],
  ],
  equiTri: [regular(3, 44, 50, 58), regular(3, 38, 50, 58), regular(3, 30, 50, 56)],
  rtriangle: [
    [[14, 14], [14, 86], [80, 86]],
    [[14, 30], [14, 84], [90, 84]],
    [[86, 18], [86, 84], [20, 84]],
  ],
  square: [
    [[16, 16], [84, 16], [84, 84], [16, 84]],
    [[24, 24], [76, 24], [76, 76], [24, 76]],
    [[30, 30], [70, 30], [70, 70], [30, 70]],
  ],
  rect: [
    [[6, 28], [94, 28], [94, 72], [6, 72]],
    [[30, 8], [70, 8], [70, 92], [30, 92]],
    [[14, 34], [86, 34], [86, 66], [14, 66]],
  ],
  rhombus: [
    [[50, 6], [80, 50], [50, 94], [20, 50]],
    [[50, 20], [94, 50], [50, 80], [6, 50]],
    [[50, 14], [72, 50], [50, 86], [28, 50]],
  ],
  parallelogram: [
    [[30, 26], [94, 26], [70, 74], [6, 74]],
    [[6, 26], [70, 26], [94, 74], [30, 74]],
    [[24, 20], [90, 20], [76, 80], [10, 80]],
  ],
  trapezoid: [
    [[30, 24], [70, 24], [94, 76], [6, 76]],
    [[20, 28], [80, 28], [94, 72], [6, 72]],
    [[38, 18], [62, 18], [86, 82], [14, 82]],
  ],
  rtrap: [
    [[10, 22], [60, 22], [92, 78], [10, 78]],
    [[10, 22], [90, 22], [90, 78], [40, 78]],
    [[12, 26], [70, 26], [88, 76], [12, 76]],
  ],
  quad: [
    [[9, 24], [79, 17], [73, 88], [24, 72]],
    [[14, 21], [92, 10], [71, 93], [28, 79]],
    [[17, 10], [89, 38], [78, 73], [28, 83]],
  ],
  pentagon: [regular(5, 42), regular(5, 34), regular(5, 28)],
  hexagon: [regular(6, 42, 50, 50, 0), regular(6, 34, 50, 50, 0), regular(6, 40, 50, 50, -Math.PI / 2)],
  house: [
    [[50, 8], [86, 40], [86, 90], [14, 90], [14, 40]],
    [[50, 14], [80, 42], [80, 86], [20, 86], [20, 42]],
    [[50, 20], [92, 46], [92, 84], [8, 84], [8, 46]],
  ],
  kite: [
    [[50, 6], [78, 40], [50, 94], [22, 40]],
    [[50, 10], [72, 36], [50, 90], [28, 36]],
    [[50, 8], [80, 44], [50, 92], [20, 44]],
  ],
  arrow: [
    [[8, 38], [56, 38], [56, 18], [92, 50], [56, 82], [56, 62], [8, 62]],
    [[10, 40], [60, 40], [60, 24], [90, 50], [60, 76], [60, 60], [10, 60]],
    [[14, 36], [50, 36], [50, 14], [90, 50], [50, 86], [50, 64], [14, 64]],
  ],
}

export const HEART_PATH = 'M50 88 C18 66 6 46 16 28 C26 12 44 14 50 30 C56 14 74 12 84 28 C94 46 82 66 50 88 Z'

export function shapePoints(name: ShapeName, variant = 0): Pt[] | null {
  if (name === 'circle' || name === 'heart') return null
  const vs = SHAPE_VARIANTS[name]
  return vs[variant % vs.length]
}

export interface ShapeFacts {
  sides: number
  /** Số góc vuông. */
  right: number
  /** Mọi cạnh dài bằng nhau. */
  equal: boolean
  /** Số trục đối xứng (hình tròn: vô số, ghi -1). */
  axes: number
}

export const SHAPE_FACTS: Record<ShapeName, ShapeFacts> = {
  triangle: { sides: 3, right: 0, equal: false, axes: 1 },
  equiTri: { sides: 3, right: 0, equal: true, axes: 3 },
  rtriangle: { sides: 3, right: 1, equal: false, axes: 0 },
  square: { sides: 4, right: 4, equal: true, axes: 4 },
  rect: { sides: 4, right: 4, equal: false, axes: 2 },
  rhombus: { sides: 4, right: 0, equal: true, axes: 2 },
  parallelogram: { sides: 4, right: 0, equal: false, axes: 0 },
  trapezoid: { sides: 4, right: 0, equal: false, axes: 1 },
  rtrap: { sides: 4, right: 2, equal: false, axes: 0 },
  quad: { sides: 4, right: 0, equal: false, axes: 0 },
  pentagon: { sides: 5, right: 0, equal: true, axes: 5 },
  hexagon: { sides: 6, right: 0, equal: true, axes: 6 },
  circle: { sides: 0, right: 0, equal: false, axes: -1 },
  house: { sides: 5, right: 2, equal: false, axes: 1 },
  kite: { sides: 4, right: 0, equal: false, axes: 1 },
  arrow: { sides: 7, right: 4, equal: false, axes: 1 },
  heart: { sides: 0, right: 0, equal: false, axes: 1 },
}

/** Tên gọi của hình (để chọn tên). */
export const LABELS = ['tri', 'square', 'rect', 'circle', 'quad', 'penta', 'hexa', 'rhombus', 'para', 'trap'] as const
export type Label = (typeof LABELS)[number]

/**
 * Những tên gọi ĐÚNG với từng hình. Hình vuông cũng là hình chữ nhật, hình thoi, hình bình hành…
 * nên các tên này không bao giờ được dùng làm phương án sai cho hình vuông.
 */
export const TRUE_LABELS: Partial<Record<ShapeName, Label[]>> = {
  triangle: ['tri'],
  equiTri: ['tri'],
  rtriangle: ['tri'],
  square: ['square', 'rect', 'rhombus', 'para', 'trap', 'quad'],
  rect: ['rect', 'para', 'trap', 'quad'],
  rhombus: ['rhombus', 'para', 'trap', 'quad'],
  parallelogram: ['para', 'trap', 'quad'],
  trapezoid: ['trap', 'quad'],
  rtrap: ['trap', 'quad'],
  quad: ['quad'],
  kite: ['quad'],
  pentagon: ['penta'],
  house: ['penta'],
  hexagon: ['hexa'],
  circle: ['circle'],
}

// ---------- Đa giác bất kỳ (để đếm cạnh) ----------
/** Đa giác n cạnh lồi lõm tùy ý theo hạt giống. Mỗi góc lệch khỏi đường thẳng ít nhất 18°. */
export function polyPoints(n: number, seed: number): Pt[] {
  const rng = createRng(seed)
  const step = (2 * Math.PI) / n
  const rot = rng() * step
  return Array.from({ length: n }, (_, i) => {
    const a = rot + i * step + (rng() - 0.5) * step * 0.5
    const r = 40 * (0.72 + rng() * 0.28)
    return [round(50 + r * Math.cos(a)), round(50 + r * Math.sin(a))] as Pt
  })
}

/** Góc trong tại mỗi đỉnh (độ). */
export function turnAngles(pts: Pt[]): number[] {
  const n = pts.length
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n]
    const b = pts[(i + 1) % n]
    const v1 = [a[0] - p[0], a[1] - p[1]]
    const v2 = [b[0] - p[0], b[1] - p[1]]
    const cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]))
    return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
  })
}

export function polyOk(n: number, seed: number): boolean {
  const pts = polyPoints(n, seed)
  const sideOk = pts.every((p, i) => {
    const q = pts[(i + 1) % n]
    return Math.hypot(p[0] - q[0], p[1] - q[1]) >= 14
  })
  return sideOk && turnAngles(pts).every((a) => a <= 162 && a >= 25)
}

// ---------- Hình lõm cạnh vuông (đếm cạnh mức khó) ----------
export const CONCAVE: Record<string, Pt[]> = {
  L: [[16, 10], [44, 10], [44, 62], [86, 62], [86, 90], [16, 90]],
  T: [[8, 14], [92, 14], [92, 40], [64, 40], [64, 90], [36, 90], [36, 40], [8, 40]],
  U: [[10, 12], [36, 12], [36, 62], [64, 62], [64, 12], [90, 12], [90, 90], [10, 90]],
  plus: [[36, 8], [64, 8], [64, 36], [92, 36], [92, 64], [64, 64], [64, 92], [36, 92], [36, 64], [8, 64], [8, 36], [36, 36]],
  step: [[10, 10], [38, 10], [38, 36], [64, 36], [64, 62], [90, 62], [90, 90], [10, 90]],
  Z: [[8, 12], [66, 12], [66, 40], [92, 40], [92, 88], [34, 88], [34, 60], [8, 60]],
}

// ---------- Trục đối xứng ----------
export interface SymLine {
  p: [Pt, Pt]
  axis: boolean
  /** Mô tả vị trí đường thẳng: dọc, ngang, chéo. */
  where: 'v' | 'h' | 'd' | 's'
}

/** Hình dùng cho bài trục đối xứng và các đường nét đứt có thể vẽ lên nó (biến thể 0). */
export const SYM_LINES: Partial<Record<ShapeName, SymLine[]>> = {
  rect: [
    { p: [[50, 18], [50, 82]], axis: true, where: 'v' },
    { p: [[0, 50], [100, 50]], axis: true, where: 'h' },
    { p: [[6, 28], [94, 72]], axis: false, where: 'd' },
  ],
  square: [
    { p: [[50, 6], [50, 94]], axis: true, where: 'v' },
    { p: [[6, 50], [94, 50]], axis: true, where: 'h' },
    { p: [[10, 10], [90, 90]], axis: true, where: 'd' },
    { p: [[30, 6], [70, 94]], axis: false, where: 's' },
  ],
  triangle: [
    { p: [[50, 4], [50, 94]], axis: true, where: 'v' },
    { p: [[0, 52], [100, 52]], axis: false, where: 'h' },
  ],
  equiTri: [
    { p: [[50, 6], [50, 92]], axis: true, where: 'v' },
    { p: [[0, 62], [100, 62]], axis: false, where: 'h' },
  ],
  rhombus: [
    { p: [[50, 0], [50, 100]], axis: true, where: 'v' },
    { p: [[10, 50], [90, 50]], axis: true, where: 'h' },
    { p: [[24, 12], [76, 88]], axis: false, where: 's' },
  ],
  parallelogram: [
    { p: [[50, 16], [50, 84]], axis: false, where: 'v' },
    { p: [[0, 50], [100, 50]], axis: false, where: 'h' },
  ],
  trapezoid: [
    { p: [[50, 14], [50, 86]], axis: true, where: 'v' },
    { p: [[0, 50], [100, 50]], axis: false, where: 'h' },
  ],
  heart: [
    { p: [[50, 6], [50, 96]], axis: true, where: 'v' },
    { p: [[0, 46], [100, 46]], axis: false, where: 'h' },
  ],
  kite: [
    { p: [[50, 0], [50, 100]], axis: true, where: 'v' },
    { p: [[10, 40], [90, 40]], axis: false, where: 'h' },
  ],
  house: [
    { p: [[50, 0], [50, 98]], axis: true, where: 'v' },
    { p: [[4, 56], [96, 56]], axis: false, where: 'h' },
  ],
  arrow: [
    { p: [[0, 50], [100, 50]], axis: true, where: 'h' },
    { p: [[50, 8], [50, 92]], axis: false, where: 'v' },
  ],
  rtriangle: [
    { p: [[14, 14], [80, 86]], axis: false, where: 'd' },
    { p: [[47, 6], [47, 94]], axis: false, where: 'v' },
  ],
  pentagon: [
    { p: [[50, 2], [50, 98]], axis: true, where: 'v' },
    { p: [[0, 56], [100, 56]], axis: false, where: 'h' },
  ],
  hexagon: [
    { p: [[0, 50], [100, 50]], axis: true, where: 'h' },
    { p: [[50, 4], [50, 96]], axis: true, where: 'v' },
  ],
}

// ---------- Khối ----------
export const SOLIDS = ['cube', 'box', 'cylinder', 'sphere', 'cone'] as const
export type SolidName = (typeof SOLIDS)[number]

// ---------- Hình ghép từ ô vuông (polyomino) ----------
export type Cells = Pt[]

export function cellsToken(cells: Cells): string {
  return cells.map(([x, y]) => `${x}.${y}`).join('-')
}

export function parseCells(s: string): Cells {
  return s.split('-').map((c) => c.split('.').map(Number) as Pt)
}

/** Dời hình về góc trên trái và sắp xếp để so sánh. */
export function normalize(cells: Cells): Cells {
  const mx = Math.min(...cells.map((c) => c[0]))
  const my = Math.min(...cells.map((c) => c[1]))
  return cells.map(([x, y]) => [x - mx, y - my] as Pt).sort((a, b) => a[1] - b[1] || a[0] - b[0])
}

export const rotate = (cells: Cells): Cells => normalize(cells.map(([x, y]) => [-y, x] as Pt))
export const mirror = (cells: Cells): Cells => normalize(cells.map(([x, y]) => [-x, y] as Pt))
export const sameCells = (a: Cells, b: Cells) => cellsToken(normalize(a)) === cellsToken(normalize(b))

/** Các hướng khác nhau khi xoay (không lật). */
export function rotations(cells: Cells): Cells[] {
  const out: Cells[] = []
  let c = normalize(cells)
  for (let i = 0; i < 4; i++) {
    if (!out.some((o) => sameCells(o, c))) out.push(c)
    c = rotate(c)
  }
  return out
}

/** Hai hình trùng khít nhau được khi chỉ xoay (không lật)? */
export function congruentByRotation(a: Cells, b: Cells): boolean {
  return rotations(a).some((r) => sameCells(r, b))
}

/** Các mảnh "có chiều": hình lật lại không thể xoay cho trùng với hình gốc. */
export const PIECES: Cells[] = [
  [[0, 0], [0, 1], [0, 2], [1, 2]], // L4
  [[1, 0], [2, 0], [0, 1], [1, 1]], // S4
  [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], // F5
  [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], // L5
  [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]], // N5
  [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], // P5
  [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]], // Y5
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1]], // N5 nằm
]
