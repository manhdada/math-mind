// Nhóm 3 — Nhận biết quy luật (Lâu Đài Logic). 6 dạng bài.
import { vi } from '../../content/vi-content'
import { applyRule, COLOR_NAMES, SHAPE_NAMES, type NumProp, type SeqRule } from '../../content/vi-pattern'
import { fmt } from '../format'
import { chance, int, pick, shuffle } from '../rng'
import { COLORS, SHAPES, shapeToken, type ShapeColor, type ShapeItem, type ShapeKind } from '../shapes'
import type { Difficulty, Method, QuestionType, Rng, Token } from '../types'
import { BLANK, build, choiceKeypad, digitsKeypad, type Generator } from './common'

const P = vi.pattern
const X = P.sol
const H = P.hints
const skill = 'pattern' as const
const MAX = 100

/** Biến dãy số (null là ô trống) thành token hiển thị. */
function seqTokens(terms: (number | null)[]): Token[] {
  return terms.map((t) => (t === null ? BLANK : fmt(t)))
}

function withBlank<T>(terms: T[], b: number): (T | null)[] {
  return terms.map((t, i) => (i === b ? null : t))
}

const inRange = (ns: number[]) => ns.every((n) => n >= 0 && n <= MAX)

/** Phương án dự phòng (khi trẻ sai nhiều lần): gần đáp án, trong phạm vi 0–100. */
function seqOptions(rng: Rng, ans: number, step: number): string[] {
  const k = Math.max(1, Math.abs(step))
  const near = [ans + k, ans - k, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3, ans - 3]
  const picked = [...new Set(shuffle(rng, near.slice(0, 6)).concat(near.slice(6)))].filter((x) => x !== ans && x >= 0 && x <= MAX).slice(0, 3)
  return shuffle(rng, [ans, ...picked]).map(String)
}

function seqNumeric(rng: Rng, type: QuestionType, d: Difficulty, shown: (number | null)[], ans: number, step: number, hint: string, methods: Method[]) {
  return build({
    skill,
    type,
    difficulty: d,
    equation: seqTokens(shown),
    answerKind: 'number',
    answer: String(ans),
    options: seqOptions(rng, ans, step),
    keypad: digitsKeypad(ans),
    hint,
    methods,
    layout: 'sequence',
  })
}

// ---------- 14. Tìm số tiếp theo ----------
type SeqKind = 'arith' | 'double' | 'grow'

/** Sinh dãy n số theo loại; trả về dãy (n + 1 số, số cuối là số tiếp theo) và bước nhảy đặc trưng. */
function makeSeq(rng: Rng, d: Difficulty, kind: SeqKind, n: number): { all: number[]; step: number } | null {
  if (kind === 'double') {
    const start = int(rng, 1, 6)
    const all = Array.from({ length: n + 1 }, (_, i) => start * 2 ** i)
    return inRange(all) ? { all, step: all[n] - all[n - 1] } : null
  }
  if (kind === 'grow') {
    const g = d === 3 && chance(rng, 0.3) ? 2 : 1
    const j0 = int(rng, 1, 3)
    const all = [int(rng, 1, 15)]
    for (let i = 0; i < n; i++) all.push(all[i] + j0 + i * g)
    return inRange(all) ? { all, step: all[n] - all[n - 1] } : null
  }
  let step: number
  if (d === 1) step = pick(rng, [1, 2, 2, 5, 10])
  else if (d === 2) step = chance(rng, 0.2) ? 10 : int(rng, 2, 9)
  else step = int(rng, 3, 12)
  const down = d === 1 ? chance(rng, 0.15) : chance(rng, 0.4)
  const lastMax = d === 1 ? 50 : MAX
  let start: number
  if (d === 1 && step === 5) start = pick(rng, [0, 5, 10, 15, 20])
  else if (d === 1 && step === 10) start = int(rng, 1, 9)
  else start = int(rng, 0, d === 1 ? 20 : 40)
  if (down) start = start + n * step
  const s = down ? -step : step
  const all = Array.from({ length: n + 1 }, (_, i) => start + i * s)
  if (!inRange(all) || Math.max(...all) > lastMax) return null
  return { all, step: s }
}

export const nextInSeq: Generator = (rng, d) => {
  const kind: SeqKind = d < 3 ? 'arith' : pick(rng, ['arith', 'double', 'grow'] as const)
  const n = kind === 'double' ? (chance(rng, 0.5) ? 4 : 5) : 5
  const seq = makeSeq(rng, d, kind, n)
  if (!seq) return null
  const t = seq.all.slice(0, n)
  const ans = seq.all[n]
  let methods: Method[]
  let hint: string
  if (kind === 'double') {
    methods = [X.seqDouble(t, ans), X.seqDoubleJumps(t, ans)]
    hint = H.double
  } else if (kind === 'grow') {
    methods = [X.seqGrow(t, ans), X.seqGrowEach(t, ans)]
    hint = H.grow
  } else {
    methods = [X.seqStep(t, seq.step, ans), Math.abs(seq.step) === 10 ? X.seqTens(t, ans) : X.seqCount(t, seq.step, ans)]
    hint = H.stepSize
  }
  return seqNumeric(rng, 'next_in_seq', d, [...t, null], ans, seq.step, hint, methods)
}

// ---------- 15. Tìm số còn thiếu trong dãy ----------
export const missingInSeq: Generator = (rng, d) => {
  const kind: SeqKind = d === 3 && chance(rng, 0.3) ? 'double' : 'arith'
  const n = d === 3 && kind === 'arith' ? 6 : 5
  const seq = makeSeq(rng, d, kind, n - 1)
  if (!seq) return null
  const t = seq.all
  const b = kind === 'double' ? int(rng, 1, n - 2) : d === 3 ? int(rng, 0, n - 2) : int(rng, 1, n - 2)
  const ans = t[b]
  let methods: Method[]
  if (kind === 'double') {
    methods = [X.missDouble(t[b - 1], ans), X.missHalf(t[b + 1], ans)]
  } else {
    const step = seq.step
    // Cặp số đứng cạnh nhau, đều đã biết, để tìm bước nhảy.
    const [p, q] = b >= 2 ? [t[b - 2], t[b - 1]] : [t[b + 1], t[b + 2]]
    methods = b >= 1 ? [X.missForward(p, q, step, t[b - 1], ans), X.missBackward(p, q, step, t[b + 1], ans)] : [X.missBackward(p, q, step, t[b + 1], ans), X.missCheck(ans, step, t[b + 1])]
  }
  return seqNumeric(rng, 'missing_in_seq', d, withBlank(t, b), ans, seq.step, kind === 'double' ? H.double : H.missing, methods)
}

// ---------- 16. Nhận biết quy luật tăng, giảm ----------
const ruleKey = (r: SeqRule) => P.ruleText(r)

function fitsAll(r: SeqRule, t: number[]): boolean {
  return t.slice(1).every((x, i) => applyRule(r, t[i]) === x)
}

export const growShrink: Generator = (rng, d) => {
  let r: SeqRule
  if (d === 3 && chance(rng, 0.3)) r = { kind: 'double' }
  else {
    const k = d === 1 ? pick(rng, [1, 2, 5, 10]) : d === 2 ? int(rng, 2, 9) : int(rng, 3, 12)
    r = chance(rng, d === 1 ? 0.3 : 0.5) ? { kind: 'sub', k } : { kind: 'add', k }
  }
  const n = 5
  let t: number[]
  if (r.kind === 'double') {
    const s = int(rng, 1, 6)
    t = Array.from({ length: n }, (_, i) => s * 2 ** i)
  } else {
    const s = r.kind === 'add' ? int(rng, 0, d === 1 ? 20 : 40) : int(rng, 0, d === 1 ? 10 : 30) + (n - 1) * r.k
    t = Array.from({ length: n }, (_, i) => (r.kind === 'add' ? s + i * r.k : s - i * r.k))
  }
  if (!inRange(t)) return null

  // Phương án nhiễu: ngược chiều, lệch bước, và một quy luật khớp bước đầu nhưng sai về sau.
  const pool: SeqRule[] = []
  if (r.kind === 'double') {
    pool.push({ kind: 'add', k: t[1] - t[0] }, { kind: 'add', k: t[1] - t[0] + 1 }, { kind: 'sub', k: t[1] - t[0] }, { kind: 'add', k: (t[1] - t[0]) * 2 })
  } else {
    const k = r.k
    pool.push({ kind: r.kind === 'add' ? 'sub' : 'add', k })
    pool.push({ kind: r.kind, k: k + 1 })
    if (k > 1) pool.push({ kind: r.kind, k: k - 1 })
    pool.push({ kind: r.kind, k: k * 2 })
    if (r.kind === 'add' && d >= 2) pool.push({ kind: 'double' })
  }
  const seen = new Set([ruleKey(r)])
  const wrong: SeqRule[] = []
  for (const w of shuffle(rng, pool)) {
    if (wrong.length >= 3) break
    if (seen.has(ruleKey(w)) || fitsAll(w, t)) continue
    seen.add(ruleKey(w))
    wrong.push(w)
  }
  if (wrong.length < 3) return null
  const rules = shuffle(rng, [r, ...wrong])
  return build({
    skill,
    type: 'grow_shrink',
    difficulty: d,
    equation: seqTokens(t),
    answerKind: 'choice',
    answer: String(rules.indexOf(r)),
    options: rules.map(ruleKey),
    keypad: choiceKeypad,
    hint: H.rule,
    methods: [X.ruleEach(t, r), X.ruleEliminate(t, r, wrong)],
    layout: 'sequence',
  })
}

// ---------- 17. Quy luật xen kẽ ----------
type AltKind = 'repeat' | 'jumps' | 'twoRows'

export const alternating: Generator = (rng, d) => {
  const kind: AltKind = d === 1 ? 'repeat' : pick(rng, ['jumps', 'twoRows', ...(d === 2 ? (['repeat'] as const) : [])] as const)
  if (kind === 'repeat') {
    const p = d === 1 ? pick(rng, [2, 2, 3]) : 3
    const group = shuffle(rng, Array.from({ length: 20 }, (_, i) => i + 1)).slice(0, p)
    const len = p === 2 ? 7 : 8
    const t = Array.from({ length: len }, (_, i) => group[i % p])
    const b = int(rng, p, len - 1)
    const ans = t[b]
    return seqNumeric(rng, 'alternating', d, withBlank(t, b), ans, 1, H.repeat, [X.repeatGroup(group, (b % p) + 1, ans), X.repeatLook(p, true, ans)])
  }
  const len = d === 2 ? 7 : 8
  let t: number[]
  let stepEven: number
  let stepOdd: number
  if (kind === 'jumps') {
    // Bước nhảy thay phiên: +a, +b (mức vừa) hoặc +a, −b (mức khó).
    const a = int(rng, d === 2 ? 1 : 3, d === 2 ? 6 : 9)
    const bb = d === 2 ? int(rng, 1, 6) : -int(rng, 1, a - 1)
    if (a === bb) return null
    t = [int(rng, 1, 20)]
    for (let i = 1; i < len; i++) t.push(t[i - 1] + (i % 2 === 1 ? a : bb))
    stepEven = a + bb
    stepOdd = a + bb
    if (!inRange(t)) return null
    const b = d === 2 ? pick(rng, [len - 1, len - 1, len - 2, len - 3]) : int(rng, 2, len - 1)
    const ans = t[b]
    const nj = b % 2 === 1 ? a : bb
    const shown = withBlank(t, b)
    const sub = subRow(shown, b)
    return seqNumeric(rng, 'alternating', d, shown, ans, a, H.jumps, [
      X.altJumps(shown, a, bb, t[b - 1], nj, ans),
      X.altSplit(sub.cells, sub.vals, stepEven, t[b - 2], ans),
    ])
  }
  // Hai dãy đan xen: ô lẻ một dãy, ô chẵn một dãy khác.
  const aStart = int(rng, 1, 9)
  const aStep = int(rng, 1, d === 2 ? 2 : 3)
  const bStep = d === 2 ? pick(rng, [5, 10]) : -int(rng, 2, 5)
  const bStart = d === 2 ? pick(rng, [10, 20, 30]) : int(rng, 30, 50)
  t = Array.from({ length: len }, (_, i) => (i % 2 === 0 ? aStart + (i / 2) * aStep : bStart + ((i - 1) / 2) * bStep))
  stepEven = aStep
  stepOdd = bStep
  if (!inRange(t)) return null
  const b = int(rng, 2, len - 1)
  const ans = t[b]
  const shown = withBlank(t, b)
  const sub = subRow(shown, b)
  const rowA = subRow(shown, 0)
  const rowB = subRow(shown, 1)
  const step = b % 2 === 0 ? stepEven : stepOdd
  return seqNumeric(rng, 'alternating', d, shown, ans, step, H.twoRows, [
    X.altSplit(sub.cells, sub.vals, step, t[b - 2], ans),
    X.altBoth(rowA.cells, rowA.vals, stepEven, rowB.cells, rowB.vals, stepOdd, b % 2 === 0, ans),
  ])
}

/** Các ô cùng dãy (cùng chẵn/lẻ) với ô `b`. Ô đếm từ 1. */
function subRow(shown: (number | null)[], b: number): { cells: number[]; vals: (number | null)[] } {
  const cells: number[] = []
  const vals: (number | null)[] = []
  for (let i = b % 2; i < shown.length; i += 2) {
    cells.push(i + 1)
    vals.push(shown[i])
  }
  return { cells, vals }
}

// ---------- 18. Quy luật hình và màu ----------
/** Mẫu nhóm lặp: chữ cái giống nhau là cùng một hình. */
const UNITS: Record<2 | 3 | 4, string[]> = {
  2: ['AB'],
  3: ['ABC', 'AAB', 'ABB'],
  4: ['AABB', 'ABAC', 'ABCD', 'ABBC', 'AABC'],
}

/** Chọn k hình khác nhau theo kiểu: cùng hình khác màu, cùng màu khác hình, hoặc khác cả hai. */
function pickItems(rng: Rng, k: number, mode: 'color' | 'shape' | 'both'): ShapeItem[] {
  if (mode === 'color') {
    const shape = pick(rng, SHAPES)
    return shuffle(rng, COLORS).slice(0, k).map((color) => ({ shape, color }))
  }
  if (mode === 'shape') {
    const color = pick(rng, COLORS)
    return shuffle(rng, SHAPES).slice(0, k).map((shape) => ({ shape, color }))
  }
  const shapes = shuffle(rng, SHAPES)
  const colors = shuffle(rng, COLORS)
  return Array.from({ length: k }, (_, i) => ({ shape: shapes[i], color: colors[i] }))
}

/** Dãy (có một ô trống) khớp với quy luật lặp chu kỳ p không? */
function fitsPeriod<T>(seq: (T | null)[], p: number): boolean {
  for (let i = p; i < seq.length; i++) {
    const a = seq[i]
    const b = seq[i - p]
    if (a !== null && b !== null && a !== b) return false
  }
  return true
}

function periodicAnswers(seq: (string | null)[], candidates: string[]): string[] {
  const b = seq.indexOf(null)
  return candidates.filter((c) => {
    const filled = seq.map((x, i) => (i === b ? c : x))
    for (let p = 1; p <= 4; p++) if (seq.length >= 2 * p && fitsPeriod(filled, p)) return true
    return false
  })
}

export const shapePattern: Generator = (rng, d) => {
  const p = d === 1 ? 2 : d === 2 ? 3 : pick(rng, [3, 4, 4] as const)
  const unitShape = pick(rng, UNITS[p])
  const letters = [...new Set(unitShape)]
  const mode = d === 1 ? pick(rng, ['color', 'shape'] as const) : pick(rng, ['color', 'shape', 'both'] as const)
  const items = pickItems(rng, letters.length, mode)
  const tokOf = (ch: string) => shapeToken(items[letters.indexOf(ch)])
  const unit = [...unitShape].map(tokOf)
  const len = p === 2 ? 7 : p === 3 ? (d === 3 ? 9 : 8) : 10
  const seq = Array.from({ length: len }, (_, i) => unit[i % p])
  const b = d === 1 ? pick(rng, [len - 1, len - 1, len - 2, len - 3]) : int(rng, p, len - 1)
  const ans = seq[b]
  const shown = withBlank(seq, b)

  // Phương án: đáp án, các hình khác trong nhóm, và hình "gần giống" (cùng hình khác màu / cùng màu khác hình).
  const pool = new Set<string>(unit.filter((u) => u !== ans))
  const a = items[letters.indexOf(unitShape[b % p])]
  for (const c of shuffle(rng, COLORS)) if (c !== a.color) pool.add(shapeToken({ shape: a.shape, color: c }))
  for (const s of shuffle(rng, SHAPES)) if (s !== a.shape) pool.add(shapeToken({ shape: s, color: a.color }))
  const near = [...pool]
  const fromUnit = near.filter((x) => unit.includes(x))
  const others = near.filter((x) => !unit.includes(x))
  const distractors = [...shuffle(rng, fromUnit), ...shuffle(rng, others)].slice(0, 3)
  const options = shuffle(rng, [ans, ...distractors])
  if (periodicAnswers(shown, options).join() !== ans) return null

  return build({
    skill,
    type: 'shape_pattern',
    difficulty: d,
    equation: shown.map((x) => x ?? BLANK),
    answerKind: 'choice',
    answer: String(options.indexOf(ans)),
    options,
    keypad: choiceKeypad,
    hint: H.shapes,
    methods: [X.shapeGroup(unit, (b % p) + 1, ans), X.shapeLook(p, true, ans)],
    layout: 'sequence',
  })
}

// ---------- 19. Tìm cái khác biệt ----------
/** Các đặc điểm dùng để kiểm tra một nhóm có đúng một phần tử khác biệt hay không. */
function numberSplits(ns: number[]): Set<number> {
  const tests: ((x: number) => boolean)[] = [(x) => x % 2 === 0, (x) => x % 2 === 1, (x) => x < 10, (x) => x >= 10]
  for (let k = 3; k <= 10; k++) tests.push((x) => x % k === 0)
  for (let dgt = 0; dgt <= 9; dgt++) tests.push((x) => x % 10 === dgt)
  for (let t = 0; t <= 9; t++) tests.push((x) => Math.floor(x / 10) === t)
  return oddIndexes(ns, tests)
}

/** Đặc điểm "chỉ ra" phần tử khác biệt khi đúng ba phần tử cùng có nó. */
function oddIndexes<T>(items: T[], tests: ((x: T) => boolean)[]): Set<number> {
  const out = new Set<number>()
  for (const f of tests) {
    const v = items.map(f)
    if (v.filter(Boolean).length === items.length - 1) out.add(v.indexOf(false))
  }
  return out
}

const holdsProp = (p: NumProp, x: number): boolean => {
  switch (p.kind) {
    case 'even':
      return x % 2 === 0
    case 'odd':
      return x % 2 === 1
    case 'mult':
      return x % p.k === 0
    case 'oneDigit':
      return x < 10
    case 'twoDigit':
      return x >= 10 && x < 100
    case 'last':
      return x % 10 === p.d
  }
}

function numberLine(p: NumProp, x: number): string {
  const same = holdsProp(p, x)
  if (p.kind === 'mult' && same) return `${fmt(x)} = ${fmt(p.k)} × ${fmt(x / p.k)}`
  return `${fmt(x)} ${same ? P.propText(p) : P.propOther(p, x)}`
}

function oddNumbers(rng: Rng, d: Difficulty) {
  let prop: NumProp
  let range: [number, number]
  if (d === 1) {
    prop = pick(rng, [{ kind: 'even' }, { kind: 'odd' }, { kind: 'oneDigit' }, { kind: 'twoDigit' }] as NumProp[])
    range = [1, 20]
  } else if (d === 2) {
    prop = pick(rng, [{ kind: 'mult', k: 5 }, { kind: 'mult', k: 10 }, { kind: 'mult', k: 3 }, { kind: 'even' }, { kind: 'odd' }] as NumProp[])
    range = prop.kind === 'mult' && prop.k === 3 ? [3, 30] : [10, 60]
  } else {
    prop = pick(rng, [{ kind: 'mult', k: 4 }, { kind: 'mult', k: 6 }, { kind: 'mult', k: 9 }, { kind: 'last', d: int(rng, 1, 9) }] as NumProp[])
    range = [10, 90]
  }
  const good: number[] = []
  const bad: number[] = []
  for (let x = range[0]; x <= range[1]; x++) (holdsProp(prop, x) ? good : bad).push(x)
  const group = shuffle(rng, good).slice(0, 3)
  // Số khác biệt nên "gần" với nhóm để không lộ quá.
  const near = bad.filter((x) => group.some((g) => Math.abs(g - x) <= 3))
  const odd = pick(rng, near.length ? near : bad)
  const items = shuffle(rng, [...group, odd])
  const answer = items.indexOf(odd)
  const splits = numberSplits(items)
  if (splits.size !== 1 || !splits.has(answer)) return null
  const methods = [
    X.oddEach(
      items.map((x) => ({ text: numberLine(prop, x), same: x !== odd })),
      fmt(odd),
    ),
    X.oddCommon('số', group.map(fmt), P.propText(prop), fmt(odd), P.propOther(prop, odd)),
  ]
  return { options: items.map(fmt), answer, methods, hint: H.oddNumber }
}

function countLine(names: string[], all: string, each: string, unitWord: (name: string) => string): string {
  const counts = new Map<string, number>()
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1)
  if (counts.size === 1) return all
  if (counts.size === names.length) return each
  return [...counts.entries()]
    .sort((x, y) => y[1] - x[1])
    .map(([n, c]) => `${fmt(c)} ${unitWord(n)}`)
    .join(', ')
}

function oddShapes(rng: Rng, d: Difficulty) {
  // by: đặc điểm làm nên sự khác biệt. Ba hình trong nhóm luôn khác nhau ở đặc điểm còn lại.
  // Mức dễ: khác hình dạng. Mức vừa: khác màu. Mức khó: cái khác biệt "đánh lừa" bằng cách trùng đặc điểm kia với một hình trong nhóm.
  const by: 'shape' | 'color' = d === 1 ? 'shape' : d === 2 ? 'color' : pick(rng, ['shape', 'color'] as const)
  const shapes = shuffle(rng, SHAPES)
  const colors = shuffle(rng, COLORS)
  const decoy = d === 3 ? int(rng, 0, 2) : 3
  let items: ShapeItem[]
  if (by === 'shape') {
    items = [0, 1, 2].map((i) => ({ shape: shapes[0], color: colors[i] }))
    items.push({ shape: shapes[1], color: colors[decoy] })
  } else {
    items = [0, 1, 2].map((i) => ({ shape: shapes[i], color: colors[0] }))
    items.push({ shape: shapes[decoy], color: colors[1] })
  }
  const odd = items[3]
  const group = items.slice(0, 3)
  const order = shuffle(rng, items)
  const answer = order.indexOf(odd)
  const tests: ((x: ShapeItem) => boolean)[] = [
    ...SHAPES.map((s) => (x: ShapeItem) => x.shape === s),
    ...COLORS.map((c) => (x: ShapeItem) => x.color === c),
  ]
  const splits = oddIndexes(order, tests)
  if (splits.size !== 1 || !splits.has(answer)) return null
  const tok = shapeToken
  const shapeLine = countLine(
    order.map((x) => x.shape),
    `cả 4 đều là ${SHAPE_NAMES[order[0].shape]}`,
    'mỗi hình một kiểu',
    (n) => SHAPE_NAMES[n as ShapeKind],
  )
  const colorLine = countLine(
    order.map((x) => x.color),
    `cả 4 hình đều màu ${COLOR_NAMES[order[0].color]}`,
    'mỗi hình một màu',
    (n) => `hình màu ${COLOR_NAMES[n as ShapeColor]}`,
  )
  const common = by === 'shape' ? `là ${SHAPE_NAMES[group[0].shape]}` : `màu ${COLOR_NAMES[group[0].color]}`
  const oddText = by === 'shape' ? `là ${SHAPE_NAMES[odd.shape]}` : `màu ${COLOR_NAMES[odd.color]}`
  const methods = [X.oddCommon('hình', group.map(tok), common, tok(odd), oddText), X.oddCompare(shapeLine, colorLine, tok(odd))]
  return { options: order.map(tok), answer, methods, hint: H.oddShape }
}

export const oddOneOut: Generator = (rng, d) => {
  const useNumbers = chance(rng, d === 1 ? 0.5 : 0.6)
  const r = useNumbers ? oddNumbers(rng, d) : oddShapes(rng, d)
  if (!r) return null
  return build({
    skill,
    type: 'odd_one_out',
    difficulty: d,
    equation: [],
    answerKind: 'choice',
    answer: String(r.answer),
    options: r.options,
    keypad: choiceKeypad,
    hint: r.hint,
    methods: r.methods,
  })
}
