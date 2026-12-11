// Nhóm 2 — Tư duy bảng nhân và bảng chia (Rừng Phép Nhân). 6 dạng bài.
import { vi } from '../../content/vi-content'
import { expr, fmt } from '../format'
import { int, pick } from '../rng'
import type { Difficulty, Method, Operator, Rng } from '../types'
import { BLANK, build, choiceKeypad, coin, type Generator, m, numeric, operatorKeypad, tokens } from './common'

const S = vi.steps
const M = vi.methods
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
  const p = a * b
  const out: Method[] = []
  if (b <= 5 || a <= 3) {
    const [k, n] = b <= 5 ? [a, b] : [b, a]
    const list = Array.from({ length: n }, (_, i) => k * (i + 1))
    out.push(m(M.timesCount, S.countTimes(k, n), S.countList(list), S.so(expr(a, '×', b, '=', p))))
  } else {
    const b1 = 5
    const b2 = b - 5
    out.push(m(M.timesSplit, expr(a, '×', b, '=', a, '×', `(${b1} + ${b2})`), expr(a, '×', b1, '+', a, '×', b2), expr(a * b1, '+', a * b2, '=', p)))
  }
  if (a !== b) out.push(m(M.swap, expr(a, '×', b, '=', b, '×', a), expr(b, '×', a, '=', p)))
  if (b >= 8) {
    out.push(m(M.timesTen, expr(a, '×', 10, '=', a * 10), S.so(`${expr(a, '×', b)} = ${expr(a * 10, '−', a, '×', 10 - b)}`), expr(a * 10, '−', a * (10 - b), '=', p)))
  } else if (b % 2 === 0 && b >= 4) {
    const h = b / 2
    out.push(m(M.timesDouble, expr(a, '×', h, '=', a * h), S.double, expr(a * h, '+', a * h, '=', p)))
  }
  if (out.length < 2) {
    out.push(m(M.nearbyAdd, expr(a, '×', b - 1, '=', a * (b - 1)), S.oneMore(a), expr(a * (b - 1), '+', a, '=', p)))
  }
  return out
}

function timesHint(a: number, b: number): string {
  if (b <= 5) return H.timesCount(a)
  if (a <= 5) return H.timesSwap
  return H.timesSplit(a, b, 5, b - 5)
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
  const list = Array.from({ length: b }, (_, i) => c - a * (i + 1))
  const second =
    b <= 6
      ? m(M.divideRepeat, `${fmt(c)} → ${S.countList(list)}`, S.countedTimes(b), S.so(expr(c, '÷', a, '=', b)))
      : m(M.divideEqual, S.divideEqual(c, a, b), S.so(expr(c, '÷', a, '=', b)))
  return [m(M.divideTimes, expr(a, '×', '?', '=', c), expr(a, '×', b, '=', c), S.so(expr(c, '÷', a, '=', b))), second]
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
        hint: H.divideThink(b, c),
        methods: [
          m(M.divideTimes, expr(b, '×', '?', '=', c), expr(b, '×', a, '=', c), S.so(expr(c, '÷', a, '=', b))),
          m(M.direct, expr(c, '÷', b, '=', a), S.so(`? = ${a}`)),
        ],
      },
      a,
    )
  }
  const first = coin(rng)
  const equation = first ? tokens(BLANK, '×', b, '=', c) : tokens(a, '×', BLANK, '=', c)
  const known = first ? b : a
  const ans = first ? a : b
  const list = Array.from({ length: ans }, (_, i) => known * (i + 1))
  return numeric(
    rng,
    {
      skill,
      type: 'missing_factor',
      difficulty: d,
      equation,
      hint: H.factorThink(c, known),
      methods: [
        m(M.divideTimes, expr(c, '÷', known, '=', ans), S.so(`? = ${ans}`)),
        m(M.timesCount, S.countTimes(known, ans), S.countList(list), S.countedTimes(ans)),
      ],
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
  const family = m(M.familyFacts, fact, expr(b, '×', a, '=', c), expr(c, '÷', a, '=', b), expr(c, '÷', b, '=', a))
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
      methods: [
        m(M.sizeCheck, op === '×' ? expr(z, '>', x) : expr(z, '<', x), S.opIs(op), expr(x, op, y, '=', z)),
        family,
      ],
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
      methods: [family, m(M.checkBack, shape === 'swap' ? expr(a, '×', b, '=', c) : expr(ans, '×', shape === 'divA' ? a : b, '=', c), S.right)],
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
  const checks: string[] = []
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
    if (i === wrongIdx) {
      wrongInfo = { a: f.a, b: f.b, shown, truth, div: f.div }
      checks.push(`${f.div ? expr(f.a * f.b, '÷', f.a) : expr(f.a, '×', f.b)}: ${S.wrongNot(truth, shown)}`)
    } else {
      checks.push(`${line} ${S.right}`)
    }
  })
  const w = wrongInfo as { a: number; b: number; shown: number; truth: number; div: boolean } | null
  if (!w) return null
  let second: Method
  if (!w.div && (w.a % 2 === 0 || w.b % 2 === 0) && w.shown % 2 === 1) {
    second = m(M.lastDigit, S.evenRule, `${fmt(w.shown)} là số lẻ ✗`, S.so(expr(w.a, '×', w.b, '=', w.truth)))
  } else if (!w.div && (w.a === 5 || w.b === 5) && w.shown % 5 !== 0) {
    second = m(M.lastDigit, S.fiveRule, `${fmt(w.shown)} ✗`, S.so(expr(w.a, '×', w.b, '=', w.truth)))
  } else if (w.div) {
    second = m(M.checkBack, expr(w.shown, '×', w.a, '=', w.shown * w.a), `${fmt(w.shown * w.a)} ≠ ${fmt(w.a * w.b)} ✗`, S.so(expr(w.a * w.b, '÷', w.a, '=', w.truth)))
  } else {
    const prev = w.a * (w.b - 1)
    second = m(M.nearbyAdd, expr(w.a, '×', w.b - 1, '=', prev), S.oneMore(w.a), expr(prev, '+', w.a, '=', w.truth), `${fmt(w.shown)} ✗`)
  }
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
    methods: [m(M.checkEach, ...checks), second],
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
      first = m(M.nearbyAdd, fact, S.oneMore(a), expr(known, '+', a, '=', ans))
      hint = H.nearbyMore(a)
      break
    case 'less':
      first = m(M.nearbyAdd, fact, S.oneLess(a), expr(known, '−', a, '=', ans))
      hint = H.nearbyLess(a)
      break
    case 'double':
      first = m(M.timesDouble, fact, `${fmt(target)} = ${fmt(b)} × 2`, S.double, expr(known, '+', known, '=', ans))
      hint = H.nearbyDouble
      break
    case 'twoMore':
      first = m(M.nearbyAdd, fact, S.twoMore(a), expr(known, '+', a, '+', a, '=', ans))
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
      methods: [first, { ...direct, title: M.direct }],
    },
    ans,
    a,
  )
}
