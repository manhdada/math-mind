// Kiểm thử độc lập cho Vương Quốc Hình: mọi tính chất (tên hình, số cạnh, góc vuông, trục đối xứng,
// chu vi, diện tích, số hình ẩn) được tính lại trực tiếp từ tọa độ hình vẽ, không dùng bảng tính chất của bộ sinh.
import { describe, expect, it } from 'vitest'
import { CONCAVE, parseCells, PIECES, polyPoints, shapePoints, SYM_LINES, type Pt, type ShapeName } from '../geometry'
import { fmt, generateQuestion, QUESTION_TYPES, TYPE_SKILL, type Difficulty, type Question } from '../index'
import { createRng } from '../rng'
import { holds, mathPart } from './evaluate'

const TYPES = QUESTION_TYPES.filter((t) => TYPE_SKILL[t] === 'geometry')
const DIFFS: Difficulty[] = [1, 2, 3]
const N = 300
const num = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'))

function sample(type: Question['type'], d: Difficulty, seed: number): Question[] {
  const rng = createRng(seed)
  return Array.from({ length: N }, () => generateQuestion(type, d, rng))
}

const tok = (t: string) => {
  const [kind, ...args] = t.slice(3, -1).split(':')
  return { kind, args }
}

// ---------- Hình học từ tọa độ ----------
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0]
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1]
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const angleAt = (p: Pt[], i: number) => {
  const n = p.length
  const u = sub(p[(i + n - 1) % n], p[i])
  const v = sub(p[(i + 1) % n], p[i])
  return (Math.acos(dot(u, v) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI
}
const parallel = (a: Pt, b: Pt) => Math.abs(cross(a, b)) / (Math.hypot(...a) * Math.hypot(...b)) < 0.02
const isConvex = (p: Pt[]) => {
  const s = p.map((_, i) => Math.sign(cross(sub(p[(i + 1) % p.length], p[i]), sub(p[(i + 2) % p.length], p[(i + 1) % p.length]))))
  return s.every((x) => x === s[0])
}
const rightCount = (p: Pt[]) => p.filter((_, i) => Math.abs(angleAt(p, i) - 90) < 1.5).length

/** Tên gọi đúng của một hình, suy ra từ tọa độ. */
function labelsOf(name: string, variant: number): string[] {
  if (name === 'circle') return ['Hình tròn']
  const p = shapePoints(name as ShapeName, variant)!
  if (p.length === 3) return ['Hình tam giác']
  if (p.length === 5) return ['Hình ngũ giác']
  if (p.length === 6) return ['Hình lục giác']
  if (p.length !== 4) return []
  const e = p.map((q, i) => sub(p[(i + 1) % 4], q))
  const par = (parallel(e[0], e[2]) ? 1 : 0) + (parallel(e[1], e[3]) ? 1 : 0)
  const len = e.map((v) => Math.hypot(...v))
  const equal = len.every((l) => Math.abs(l - len[0]) < 0.6)
  const right = rightCount(p) === 4
  const out = ['Hình tứ giác']
  if (par >= 1) out.push('Hình thang')
  if (par === 2) out.push('Hình bình hành')
  if (par === 2 && equal) out.push('Hình thoi')
  if (par === 2 && right) out.push('Hình chữ nhật')
  if (par === 2 && right && equal) out.push('Hình vuông')
  return out
}

function polyOf(t: string): Pt[] | null {
  const { kind, args } = tok(t)
  if (kind === 's' || kind === 'y') return args[0] === 'circle' || args[0] === 'heart' ? null : shapePoints(args[0] as ShapeName, kind === 'y' ? 0 : Number(args[1]))
  if (kind === 'p') return polyPoints(Number(args[0]), Number(args[1]))
  if (kind === 'c') return CONCAVE[args[0]]
  return null
}

/** Phản chiếu điểm qua đường thẳng AB. */
function reflect(p: Pt, a: Pt, b: Pt): Pt {
  const d = sub(b, a)
  const t = dot(sub(p, a), d) / dot(d, d)
  const f: Pt = [a[0] + d[0] * t, a[1] + d[1] * t]
  return [2 * f[0] - p[0], 2 * f[1] - p[1]]
}
const sameSet = (p: Pt[], q: Pt[]) => p.every((x) => q.some((y) => dist(x, y) < 1.2))
const isAxis = (p: Pt[], a: Pt, b: Pt) => sameSet(p.map((x) => reflect(x, a, b)), p)

/** Đếm trục đối xứng của đa giác: thử các đường qua tâm và một đỉnh hoặc trung điểm một cạnh. */
function axisCount(p: Pt[]): number {
  const c: Pt = [p.reduce((s, x) => s + x[0], 0) / p.length, p.reduce((s, x) => s + x[1], 0) / p.length]
  const cands = [...p, ...p.map((x, i) => [(x[0] + p[(i + 1) % p.length][0]) / 2, (x[1] + p[(i + 1) % p.length][1]) / 2] as Pt)]
  const dirs: Pt[] = []
  for (const q of cands) {
    if (dist(q, c) < 0.5) continue
    const d = sub(q, c)
    const u: Pt = [d[0] / Math.hypot(...d), d[1] / Math.hypot(...d)]
    if (!isAxis(p, c, [c[0] + u[0], c[1] + u[1]])) continue
    if (!dirs.some((v) => Math.abs(cross(v, u)) < 0.02)) dirs.push(u)
  }
  return dirs.length
}

/** Trục đối xứng của các hình không phải đa giác (đã biết). */
const CURVED_AXES: Record<string, number> = { heart: 1 }

function featuresOf(t: string): (string | number | boolean)[] {
  const { args } = tok(t)
  if (args[0] === 'circle') return [0, false, false, true]
  const p = shapePoints(args[0] as ShapeName, Number(args[1]))!
  const len = p.map((q, i) => dist(q, p[(i + 1) % p.length]))
  return [p.length, rightCount(p) > 0, len.every((l) => Math.abs(l - len[0]) < 0.6), axisCount(p) > 0]
}

/** Chỉ số những phần tử bị tách riêng bởi một đặc điểm mà đúng ba phần tử kia cùng có. */
function oddByFeatures(items: (string | number | boolean)[][]): Set<number> {
  const out = new Set<number>()
  for (let f = 0; f < items[0].length; f++) {
    const vals = items.map((x) => x[f])
    for (const v of new Set(vals)) {
      const same = vals.map((x) => x === v)
      if (same.filter(Boolean).length === 3) out.add(same.indexOf(false))
    }
  }
  return out
}

// ---------- Ô vuông ghép (xoay, lật) viết lại độc lập ----------
const norm = (c: Pt[]) => {
  const mx = Math.min(...c.map((x) => x[0]))
  const my = Math.min(...c.map((x) => x[1]))
  return c
    .map(([x, y]) => `${x - mx},${y - my}`)
    .sort()
    .join(' ')
}
const rot90 = (c: Pt[]): Pt[] => c.map(([x, y]) => [y, -x])
const allRot = (c: Pt[]) => [c, rot90(c), rot90(rot90(c)), rot90(rot90(rot90(c)))].map(norm)
const congruent = (a: Pt[], b: Pt[]) => allRot(a).includes(norm(b))

// ---------- Đáp án đúng suy ra từ hình ----------
function truthNumber(q: Question): number | null {
  const fig = q.figure ?? []
  const eq = q.equation.join(' ')
  const t = fig.map(tok)
  const f = t[0]
  if (!f) return null
  switch (f.kind) {
    case 'p':
    case 'c':
      return fig.reduce((s, x) => s + polyOf(x)!.length, 0)
    case 't':
      return Number(f.args[0]) + Number(f.args[1]) + Number(f.args[2])
    case 'r': {
      const [w, h] = [Number(f.args[0]), Number(f.args[1])]
      if (eq.startsWith('Chu vi')) return 2 * (w + h)
      if (eq.startsWith('Diện tích')) return w * h
      if (eq.startsWith('Chiều rộng')) return h
      if (eq.startsWith('Cạnh')) return w
      return null
    }
    case 'n':
      return Number(f.args[0]) * num(f.args[1].split(' ')[0])
    case 'g':
      return Number(f.args[0]) * Number(f.args[1])
    case 'L': {
      const [W, H, cw, ch] = f.args.slice(0, 4).map(Number)
      // Đếm từng ô một.
      let n = 0
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!(r < ch && c >= W - cw)) n++
      return n
    }
    case 'y':
      return f.args[0] in CURVED_AXES ? CURVED_AXES[f.args[0]] : axisCount(polyOf(fig[0])!)
    case 's':
      return rightCount(polyOf(fig[0])!)
    case 'f': {
      // Mỗi tam giác chọn 2 trong (m + 2) đường đi ra từ đỉnh.
      const lines = Number(f.args[0]) + 2
      let n = 0
      for (let i = 0; i < lines; i++) for (let j = i + 1; j < lines; j++) n++
      return n
    }
    case 'k': {
      const parts = Number(f.args[0])
      let n = 0
      for (let i = 0; i <= parts; i++) for (let j = i + 1; j <= parts; j++) n++
      return n
    }
    case 'q': {
      const [cols, rows] = [Number(f.args[0]), Number(f.args[1])]
      let squares = 0
      let rects = 0
      for (let x1 = 0; x1 <= cols; x1++)
        for (let x2 = x1 + 1; x2 <= cols; x2++)
          for (let y1 = 0; y1 <= rows; y1++)
            for (let y2 = y1 + 1; y2 <= rows; y2++) {
              rects++
              if (x2 - x1 === y2 - y1) squares++
            }
      return /vuông/.test(q.instruction) ? squares : rects
    }
    case 'd': {
      const w = q.equation[1]
      return w === 'mặt' ? 6 : w === 'đỉnh' ? 8 : w === 'cạnh' ? 12 : null
    }
  }
  return null
}

function angleKind(deg: number): number {
  if (deg === 90) return 0
  if (deg < 90) return 1
  if (deg < 180) return 2
  return 3
}

/** Đáp án đúng (chỉ số phương án) cho câu chọn, suy ra từ hình. */
function truthChoice(q: Question): number[] {
  const fig = q.figure?.[0]
  const opts = q.options
  const which = (pred: (o: string, i: number) => boolean) => opts.map((o, i) => (pred(o, i) ? i : -1)).filter((i) => i >= 0)
  switch (q.type) {
    case 'shape_name': {
      if (fig) {
        const { args } = tok(fig)
        const truth = labelsOf(args[0], Number(args[1]))
        return which((o) => truth.includes(o))
      }
      const asked = /^Hình nào là (.+)\?$/.exec(q.instruction)![1]
      return which((o) => {
        const { args } = tok(o)
        return labelsOf(args[0], Number(args[1])).some((l) => l.toLowerCase() === asked)
      })
    }
    case 'angle_type': {
      const deg = Number(tok(fig!).args[0])
      if (opts[0] === 'Có') return [deg === 90 ? 0 : 1]
      return [angleKind(deg)]
    }
    case 'symmetry': {
      if (fig) {
        const { args } = tok(fig)
        const l = SYM_LINES[args[0] as ShapeName]![Number(args[1])]
        const axis = args[0] === 'heart' ? l.p[0][0] === 50 && l.p[1][0] === 50 : isAxis(polyOf(fig)!, l.p[0], l.p[1])
        return [axis ? 0 : 1]
      }
      return which((o) => {
        const { args } = tok(o)
        const l = SYM_LINES[args[0] as ShapeName]![Number(args[1])]
        return args[0] === 'heart' ? l.p[0][0] === 50 && l.p[1][0] === 50 : isAxis(polyOf(o)!, l.p[0], l.p[1])
      })
    }
    case 'solid_shape': {
      if (q.instruction === 'Hình nào là hình khối?') return which((o) => tok(o).kind === 'd')
      if (q.instruction === 'Hình nào là hình phẳng?') return which((o) => tok(o).kind !== 'd')
      const solid = tok(fig!).args[0]
      const NAMES: Record<string, string> = { cube: 'Khối lập phương', box: 'Khối hộp chữ nhật', cylinder: 'Khối trụ', sphere: 'Khối cầu', cone: 'Khối nón' }
      const THINGS: Record<string, string[]> = {
        cube: ['Con xúc xắc', 'Khối rubik'],
        box: ['Hộp sữa giấy', 'Viên gạch', 'Hộp bút'],
        cylinder: ['Lon nước ngọt', 'Cái cốc tròn', 'Hộp sữa bột tròn'],
        sphere: ['Quả bóng', 'Viên bi', 'Quả cam'],
        cone: ['Nón sinh nhật', 'Ốc quế kem', 'Cái nón lá'],
      }
      return which((o) => o === NAMES[solid] || THINGS[solid].includes(o))
    }
    case 'odd_shape': {
      if (fig) {
        const model = parseCells(tok(fig).args[0])
        return which((o) => congruent(model, parseCells(tok(o).args[0])))
      }
      return [...oddByFeatures(opts.map(featuresOf))]
    }
  }
  return []
}

describe('Vương Quốc Hình', () => {
  for (const type of TYPES) {
    for (const d of DIFFS) {
      describe(`${type} — mức ${d}`, () => {
        const qs = sample(type, d, 5000 + d * 13 + type.length)
        const thinking = /_kingdom$/.test(type)

        it('có hướng dẫn, gợi ý, ít nhất 2 lời giải; phương án không trùng', () => {
          for (const q of qs) {
            expect(q.instruction.length).toBeGreaterThan(0)
            expect(q.hint.length).toBeGreaterThan(0)
            expect(q.methods.length, q.key).toBeGreaterThanOrEqual(2)
            expect(new Set(q.options).size, q.key).toBe(q.options.length)
            if (q.answerKind === 'choice') expect(Number(q.answer)).toBeLessThan(q.options.length)
            else expect(q.options).toContain(q.answer)
            for (const f of q.figure ?? []) expect(f).toMatch(/^\{g:[^{}]+\}$/)
          }
        })

        it('mọi phép tính trong lời giải đều đúng', () => {
          for (const q of qs)
            for (const mt of [...q.methods, ...(q.panels ?? [])])
              for (const step of mt.steps) {
                const part = mathPart(step)
                if (part) expect(holds(part), `${q.key} :: ${step}`).toBe(true)
              }
        })

        if (!thinking) {
          it('đáp án đúng với hình vẽ (tính lại độc lập)', () => {
            for (const q of qs) {
              if (q.answerKind === 'number') {
                expect(String(truthNumber(q)), q.key).toBe(q.answer)
              } else {
                expect(truthChoice(q), `${q.key} => ${q.answer}`).toEqual([Number(q.answer)])
              }
            }
          })
        } else if (type !== 'bug_kingdom' && type !== 'better_kingdom') {
          it('kết quả cuối cùng đúng với hình vẽ', () => {
            for (const q of qs) {
              const blanks = (q.build ?? []).filter((b) => 'answer' in b) as { answer: string }[]
              expect(blanks[blanks.length - 1].answer).toBe(String(truthNumber(q)))
            }
          })
        } else if (type === 'better_kingdom') {
          it('cách nhanh cho ra đúng đáp án của hình', () => {
            for (const q of qs) {
              const fast = q.panels![Number(q.answer)]
              const last = fast.steps.map(mathPart).filter(Boolean).pop()!
              expect(last.split('=').pop()!.trim(), q.key).toBe(fmt(truthNumber(q)!))
            }
          })
        } else {
          it('lời giải đúng cho ra đúng đáp án của hình', () => {
            for (const q of qs) {
              const correct = q.methods[1].steps
              const last = mathPart(correct[correct.length - 1])!
              expect(last.split('=').pop()!.trim(), q.key).toBe(fmt(truthNumber(q)!))
            }
          })
        }
      })
    }
  }

  it('đa giác để đếm cạnh có mọi đỉnh nhìn rõ', () => {
    const rng = createRng(77)
    for (const d of DIFFS)
      for (let i = 0; i < 300; i++) {
        const q = generateQuestion('count_sides', d, rng)
        for (const f of q.figure!) {
          const p = polyOf(f)!
          for (let k = 0; k < p.length; k++) {
            const a = angleAt(p, k)
            expect(a, f).toBeLessThanOrEqual(163)
            expect(dist(p[k], p[(k + 1) % p.length]), f).toBeGreaterThanOrEqual(13.9)
          }
        }
      }
  })

  it('hình mẫu đều lồi (trừ mũi tên, nhà) và các hình ghép ô vuông đều "có chiều"', () => {
    for (const name of ['triangle', 'square', 'rect', 'rhombus', 'parallelogram', 'trapezoid', 'quad', 'pentagon', 'hexagon'] as ShapeName[])
      for (let v = 0; v < 3; v++) expect(isConvex(shapePoints(name, v)!), `${name} ${v}`).toBe(true)
    for (const p of PIECES) expect(congruent(p, p.map(([x, y]) => [-x, y] as Pt)), JSON.stringify(p)).toBe(false)
  })

  it('tứ giác thường không có cặp cạnh song song (không bị nhầm hình thang)', () => {
    for (let v = 0; v < 3; v++) expect(labelsOf('quad', v)).toEqual(['Hình tứ giác'])
  })
})
