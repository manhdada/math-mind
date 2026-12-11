// Nhóm 2 — Tư duy bảng nhân và bảng chia (Rừng Phép Nhân). 6 dạng bài.
import { vi } from '../../content/vi-content'
import { expr } from '../format'
import { int, pick } from '../rng'
import type { Difficulty, Method, Operator, Rng } from '../types'
import { BLANK, build, choiceKeypad, coin, type Generator, numeric, operatorKeypad, tokens } from './common'

const X = vi.sol
const H = vi.hints
const skill = 'muldiv' as const

/** Chọn bảng nhân và thừa số theo độ khó. */
function factors(rng: Rng, d: Difficulty): [number, number] {
  if (d === 1) return [int(rng, 2, 5), int(rng, 2, 10)]
  if (d === 2) return [int(rng, 2, 7), int(rng, 2, 9)]
  // Mức khó: tập trung các bảng 6–9.
  return [int(rng, 6, 9), int(rng, 3, 9)]
}

/** Các cách giải cho a × b. */
export function timesMethods(a: number, b: number): Method[] {
  const out: Method[] = []
  if (b <= 5 || a <= 5) out.push(X.timesCount(a, b))
  else out.push(X.timesSplit(a, b))
  if (a !== b && b > 5 && a > 5) out.push(X.timesSwap(a, b))
  if (b >= 8) out.push(X.timesTen(a, b))
  else if (b % 2 === 0 && b >= 4) out.push(X.timesDouble(a, b))
  if (out.length < 2 && b >= 2) out.push(X.timesNearby(a, b))
  if (out.length < 2 && a !== b) out.push(X.timesSwap(a, b))
  return out
}

function timesHint(a: number, b: number): string {
  if (b <= 5) return H.timesCount(a)
  if (a <= 5) return H.timesSwap(a, b)
  return H.timesSplit(a)
}

// ---------- 8. Bảng nhân 2–9 ----------
export const timesTable: Generator = (rng, d) => {
  const [a, b] = factors(rng, d)
  const [x, y] = coin(rng) ? [a, b] : [b, a]
  return numeric(
    rng,
    { skill, type: 'times_table', difficulty: d, equation: tokens(x, '×', y, '=', BLANK), hint: timesHint(x, y), methods: timesMethods(x, y) },
    a * b,
    Math.min(a, b),
  )
}

function divideMethods(c: number, a: number, b: number): Method[] {
  return [X.divideTimes(c, a, b), b <= 6 ? X.divideRepeat(c, a, b) : X.divideShare(c, a, b)]
}

// ---------- 9. Bảng chia tương ứng ----------
export const divisionTable: Generator = (rng, d) => {
  const [a, b] = factors(rng, d)
  const c = a * b
  return numeric(
    rng,
    { skill, type: 'division_table', difficulty: d, equation: tokens(c, '÷', a, '=', BLANK), hint: H.divideThink(a, c), methods: divideMethods(c, a, b) },
    b,
  )
}

// ---------- 10. Điền thừa số còn thiếu ----------
export const missingFactor: Generator = (rng, d) => {
  const [a, b] = factors(rng, d)
  const c = a * b
  if (d === 3 && coin(rng)) {
    // c ÷ ? = b
    return numeric(
      rng,
      {
        skill,
        type: 'missing_factor',
        difficulty: d,
        equation: tokens(c, '÷', BLANK, '=', b),
        hint: H.divisorThink(c, b),
        methods: [X.divisorTimes(c, b, a), X.divisorDivide(c, b, a)],
      },
      a,
    )
  }
  const first = coin(rng)
  const equation = first ? tokens(BLANK, '×', b, '=', c) : tokens(a, '×', BLANK, '=', c)
  const known = first ? b : a
  const ans = first ? a : b
  return numeric(
    rng,
    {
      skill,
      type: 'missing_factor',
      difficulty: d,
      equation,
      hint: H.factorThink(known, c),
      methods: ans <= 6 ? [X.factorCount(known, c), X.factorDivide(known, c)] : [X.factorDivide(known, c), X.factorCount(known, c)],
    },
    ans,
  )
}

const ALL_OPS: Operator[] = ['+', '−', '×', '÷']

function applyOp(a: number, op: Operator, b: number): number {
  switch (op) {
    case '+':
      return a + b
    case '−':
      return a - b
    case '×':
      return a * b
    case '÷':
      return a / b
  }
}

// ---------- 11. Tìm phép tính ngược ----------
export const inverseOp: Generator = (rng, d) => {
  const [a, b] = factors(rng, Math.max(2, d) as Difficulty)
  if (a === b && d < 3) return null
  const c = a * b
  const fact = expr(a, '×', b, '=', c)
  if (d === 3) {
    // Điền dấu phép tính, đảm bảo chỉ một dấu đúng.
    const variant = pick(rng, ['mul', 'div'] as const)
    const [x, y, z, op]: [number, number, number, Operator] = variant === 'mul' ? [a, b, c, '×'] : [c, a, b, '÷']
    const valid = ALL_OPS.filter((o) => applyOp(x, o, y) === z)
    if (valid.length !== 1) return null
    return build({
      skill,
      type: 'inverse_op',
      difficulty: d,
      instruction: vi.types.inverse_operator.instruction,
      context: [vi.known(fact)],
      equation: tokens(x, BLANK, y, '=', z),
      answerKind: 'operator',
      answer: op,
      options: ALL_OPS,
      keypad: operatorKeypad(ALL_OPS),
      hint: H.inverseOperator,
      methods: [X.opMulDiv(x, y, z, op as '×' | '÷'), X.opFromFact(a, b, x, y, z, op as '×' | '÷')],
    })
  }
  const shape = d === 1 ? pick(rng, ['divA', 'divB'] as const) : pick(rng, ['divA', 'divB', 'swap'] as const)
  const [equation, ans] =
    shape === 'divA'
      ? [tokens(c, '÷', a, '=', BLANK), b]
      : shape === 'divB'
        ? [tokens(c, '÷', b, '=', BLANK), a]
        : [tokens(b, '×', a, '=', BLANK), c]
  return numeric(
    rng,
    {
      skill,
      type: 'inverse_op',
      difficulty: d,
      context: [vi.known(fact)],
      equation,
      hint: H.inverseUse,
      methods:
        shape === 'swap'
          ? [X.inverseSwap(a, b), X.inverseCheck(expr(b, '×', a, '=', c))]
          : [X.inverseDivide(a, b, shape === 'divA' ? a : b), X.inverseCheckMul(ans, shape === 'divA' ? a : b, c)],
    },
    ans,
  )
}

// ---------- 12. Phát hiện phép tính sai ----------
export const spotWrong: Generator = (rng, d) => {
  const count = d === 1 ? 3 : 4
  const facts: { a: number; b: number; div: boolean }[] = []
  const seen = new Set<string>()
  let guard = 0
  while (facts.length < count && guard++ < 50) {
    const [a, b] = factors(rng, d)
    const div = d === 3 && coin(rng)
    const k = `${Math.min(a, b)}x${Math.max(a, b)}${div}`
    if (seen.has(k)) continue
    seen.add(k)
    facts.push({ a, b, div })
  }
  if (facts.length < count) return null
  const wrongIdx = int(rng, 0, count - 1)
  const lines: string[] = []
  const checks: { text: string; ok: boolean; truth: number }[] = []
  let wrongInfo: { a: number; b: number; shown: number; truth: number; div: boolean } | null = null
  facts.forEach((f, i) => {
    const truth = f.div ? f.b : f.a * f.b
    let shown = truth
    if (i === wrongIdx) {
      const deltas = f.div ? [1, -1, 2] : [f.a, -f.a, 1, -1, 2, -2, 10]
      shown = truth + pick(rng, deltas)
      if (shown <= 0) shown = truth + 1
    }
    const line = f.div ? expr(f.a * f.b, '÷', f.a, '=', shown) : expr(f.a, '×', f.b, '=', shown)
    lines.push(line)
    checks.push({ text: line, ok: i !== wrongIdx, truth })
    if (i === wrongIdx) wrongInfo = { a: f.a, b: f.b, shown, truth, div: f.div }
  })
  const w = wrongInfo as { a: number; b: number; shown: number; truth: number; div: boolean } | null
  if (!w) return null
  let second: Method
  if (!w.div && (w.a % 2 === 0 || w.b % 2 === 0) && w.shown % 2 === 1) second = X.evenRule(w.a, w.b, w.shown)
  else if (!w.div && (w.a === 5 || w.b === 5) && w.shown % 5 !== 0) second = X.fiveRule(w.a, w.b, w.shown)
  else if (w.div) second = X.wrongDivCheck(w.a * w.b, w.a, w.shown)
  else second = X.wrongNearby(w.a, w.b, w.shown)
  return build({
    skill,
    type: 'spot_wrong',
    difficulty: d,
    equation: [],
    answerKind: 'choice',
    answer: String(wrongIdx),
    options: lines,
    keypad: choiceKeypad,
    hint: H.spotCheck,
    methods: [X.checkEach(checks), second],
  })
}

// ---------- 13. Suy luận từ phép tính gần đó ----------
export const deriveNearby: Generator = (rng, d) => {
  const a = d === 1 ? int(rng, 2, 5) : int(rng, 3, 9)
  const kind = d === 1 ? 'more' : d === 2 ? pick(rng, ['more', 'less'] as const) : pick(rng, ['double', 'twoMore', 'less'] as const)
  let b: number
  let target: number
  switch (kind) {
    case 'more':
      b = int(rng, 2, 9)
      target = b + 1
      break
    case 'less':
      b = int(rng, 3, 10)
      target = b - 1
      break
    case 'double':
      b = int(rng, 2, 5)
      target = b * 2
      break
    case 'twoMore':
      b = int(rng, 2, 8)
      target = b + 2
      break
  }
  const known = a * b
  const ans = a * target
  const fact = expr(a, '×', b, '=', known)
  let first: Method
  let hint: string
  switch (kind) {
    case 'more':
      first = X.nearbyMore(a, b)
      hint = H.nearbyMore(a)
      break
    case 'less':
      first = X.nearbyLess(a, b)
      hint = H.nearbyLess(a)
      break
    case 'double':
      first = X.nearbyDouble(a, b)
      hint = H.nearbyDouble
      break
    case 'twoMore':
      first = X.nearbyTwoMore(a, b)
      hint = H.nearbyTwoMore(a)
      break
  }
  const direct = timesMethods(a, target)[0]
  return numeric(
    rng,
    {
      skill,
      type: 'derive_nearby',
      difficulty: d,
      context: [vi.known(fact)],
      equation: tokens(a, '×', target, '=', BLANK),
      hint,
      methods: [first, { ...direct, title: 'Tính trực tiếp' }],
    },
    ans,
    a,
  )
}
