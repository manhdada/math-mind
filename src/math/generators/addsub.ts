// Nhóm 1 — Tư duy cộng trừ và tính nhẩm (Làng Số Học). 7 dạng bài.
import { vi } from '../../content/vi-content'
import { expr } from '../format'
import { int, pick, shuffle } from '../rng'
import type { Comparison, Difficulty, Method, Question, Rng } from '../types'
import { BLANK, build, coin, compareKeypad, type Generator, m, numeric, operatorKeypad, tokens } from './common'

const S = vi.steps
const M = vi.methods
const H = vi.hints
const skill = 'addsub' as const

// ---------- Cách giải dùng chung ----------

/** Các cách giải cho a + b (a, b < 100). */
function addMethods(a: number, b: number): Method[] {
  const sum = a + b
  const out: Method[] = []
  if (a < 10 && b < 10) {
    const big = Math.max(a, b)
    const small = Math.min(a, b)
    if (sum > 10) {
      out.push(m(M.makeTen, S.split(b, 10 - a, b - (10 - a)), expr(a, '+', 10 - a, '=', 10), expr(10, '+', b - (10 - a), '=', sum)))
      out.push(m(M.makeTenOther, S.split(a, 10 - b, a - (10 - b)), expr(b, '+', 10 - b, '=', 10), expr(10, '+', a - (10 - b), '=', sum)))
    } else {
      const list = Array.from({ length: small }, (_, i) => big + i + 1)
      out.push(m(M.countOn, `${big} → ${S.countList(list)}`, expr(a, '+', b, '=', sum)))
      if (a !== b) out.push(m(M.swap, expr(a, '+', b, '=', b, '+', a), expr(b, '+', a, '=', sum)))
      else out.push(m(M.thinkSub, expr(sum, '−', a, '=', b), S.so(expr(a, '+', b, '=', sum))))
    }
    return out
  }
  // Ít nhất một số có hai chữ số.
  const [x, y] = a >= b ? [a, b] : [b, a]
  const x1 = Math.floor(x / 10) * 10
  const x0 = x % 10
  const y1 = Math.floor(y / 10) * 10
  const y0 = y % 10
  if (y < 10) {
    if (x0 + y < 10) {
      if (x0 > 0) out.push(m(M.onesFirst, S.split(x, x1, x0), expr(x0, '+', y, '=', x0 + y), expr(x1, '+', x0 + y, '=', sum)))
      else out.push(m(M.onesFirst, S.split(sum, x, y), expr(x, '+', y, '=', sum)))
      if (y <= 5) {
        const list = Array.from({ length: y }, (_, i) => x + i + 1)
        out.push(m(M.countOn, `${x} → ${S.countList(list)}`, expr(x, '+', y, '=', sum)))
      }
    } else {
      const need = 10 - x0
      out.push(m(M.makeTen, S.split(y, need, y - need), expr(x, '+', need, '=', x + need), expr(x + need, '+', y - need, '=', sum)))
    }
  } else if (x0 === 0 && y0 === 0) {
    out.push(m(M.tensCount, S.tensAdd(x / 10, y / 10), expr(x, '+', y, '=', sum)))
  } else {
    if (y0 > 0) out.push(m(M.tensFirst, S.split(y, y1, y0), expr(x, '+', y1, '=', x + y1), expr(x + y1, '+', y0, '=', sum)))
    else out.push(m(M.tensFirst, expr(x, '+', y, '=', sum)))
    if (x0 > 0 && y0 > 0) {
      out.push(
        m(M.splitBoth, expr(x1, '+', y1, '=', x1 + y1), expr(x0, '+', y0, '=', x0 + y0), expr(x1 + y1, '+', x0 + y0, '=', sum)),
      )
    }
  }
  if (x0 >= 6) {
    const r = x1 + 10
    const d = r - x
    out.push(m(M.roundAdjust, S.round(x, r), expr(r, '+', y, '=', r + y), S.takeBack(d), expr(r + y, '−', d, '=', sum)))
  } else if (y0 >= 6 && y > 10) {
    const r = y1 + 10
    const d = r - y
    out.push(m(M.roundAdjust, S.round(y, r), expr(x, '+', r, '=', x + r), S.takeBack(d), expr(x + r, '−', d, '=', sum)))
  }
  if (out.length < 2) out.push(m(M.swap, expr(a, '+', b, '=', b, '+', a), expr(b, '+', a, '=', sum)))
  return out
}

/** Các cách giải cho a − b (0 ≤ b ≤ a ≤ 100). */
function subMethods(a: number, b: number): Method[] {
  const r = a - b
  const out: Method[] = []
  const a0 = a % 10
  const b0 = b % 10
  const b1 = b - b0
  if (b < 10 && a > 10 && b > a0 && a0 > 0) {
    // Trừ qua 10, ví dụ 15 − 8
    out.push(m(M.throughTen, S.split(b, a0, b - a0), expr(a, '−', a0, '=', a - a0), expr(a - a0, '−', (b - a0), '=', r)))
  } else if (b < 10 && a >= 10 && b <= a0) {
    const a1 = a - a0
    out.push(m(M.onesSub, S.split(a, a1, a0), expr(a0, '−', b, '=', a0 - b), expr(a1, '+', a0 - b, '=', r)))
  } else if (a0 === 0 && b0 === 0 && b > 0) {
    out.push(m(M.tensCount, S.tensSub(a / 10, b / 10), expr(a, '−', b, '=', r)))
  } else if (b1 > 0 && b0 === 0 && a0 > 0) {
    const a1 = a - a0
    out.push(m(M.tensFirstSub, S.split(a, a1, a0), expr(a1, '−', b, '=', a1 - b), expr(a1 - b, '+', a0, '=', r)))
  } else if (b1 > 0 && b0 > 0) {
    out.push(m(M.tensFirstSub, S.split(b, b1, b0), expr(a, '−', b1, '=', a - b1), expr(a - b1, '−', b0, '=', r)))
  } else if (b <= 5) {
    const list = Array.from({ length: b }, (_, i) => a - i - 1)
    out.push(m(M.countBack, `${a} → ${S.countList(list)}`, expr(a, '−', b, '=', r)))
  } else {
    out.push(m(M.direct, expr(a, '−', b, '=', r)))
  }
  if (b0 >= 6 && b > 10) {
    const br = b1 + 10
    const d = br - b
    out.push(m(M.roundAdjust, S.round(b, br), expr(a, '−', br, '=', a - br), S.addBack(d), expr(a - br, '+', d, '=', r)))
    out.push(m(M.addBoth, expr(a, '+', d, '=', a + d), expr(b, '+', d, '=', br), expr(a + d, '−', br, '=', r)))
  }
  out.push(m(M.thinkAdd, expr(b, '+', '?', '=', a), expr(b, '+', r, '=', a), S.so(expr(a, '−', b, '=', r))))
  return out
}

function hintForAdd(a: number, b: number): string {
  if (a < 10 && b < 10) return a + b > 10 ? H.makeTen(a, 10 - a) : H.countOn(Math.max(a, b))
  if (a % 10 >= 7) return H.roundUp(a, a - (a % 10) + 10)
  if (b % 10 >= 7 && b > 10) return H.roundUp(b, b - (b % 10) + 10)
  return H.tensThenOnes
}

function hintForSub(a: number, b: number): string {
  if (b < 10 && a > 10 && b > a % 10 && a % 10 > 0) return H.subThroughTen(a, a % 10)
  if (b < 10) return H.countBack(a)
  return H.tensThenOnes
}

function addQ(rng: Rng, type: 'add_sub_20' | 'add_sub_100', d: Difficulty, a: number, b: number): Question {
  return numeric(rng, { skill, type, difficulty: d, equation: tokens(a, '+', b, '=', BLANK), hint: hintForAdd(a, b), methods: addMethods(a, b) }, a + b)
}

function subQ(rng: Rng, type: 'add_sub_20' | 'add_sub_100', d: Difficulty, a: number, b: number): Question {
  return numeric(rng, { skill, type, difficulty: d, equation: tokens(a, '−', b, '=', BLANK), hint: hintForSub(a, b), methods: subMethods(a, b) }, a - b)
}

// ---------- 1. Cộng trừ trong phạm vi 20 ----------
export const addSub20: Generator = (rng, d) => {
  const add = coin(rng)
  if (d === 1) {
    if (add) {
      const a = int(rng, 1, 9)
      return addQ(rng, 'add_sub_20', d, a, int(rng, 1, 10 - a))
    }
    const a = int(rng, 2, 10)
    return subQ(rng, 'add_sub_20', d, a, int(rng, 1, a - 1))
  }
  if (d === 2) {
    if (add) {
      const x = int(rng, 0, 8)
      return addQ(rng, 'add_sub_20', d, 10 + x, int(rng, 1, 9 - x))
    }
    const x = int(rng, 1, 9)
    return subQ(rng, 'add_sub_20', d, 10 + x, int(rng, 1, x))
  }
  if (add) {
    const a = int(rng, 2, 9)
    return addQ(rng, 'add_sub_20', d, a, int(rng, 11 - a, 9))
  }
  const a = int(rng, 11, 18)
  return subQ(rng, 'add_sub_20', d, a, int(rng, (a % 10) + 1, 9))
}

// ---------- 2. Cộng trừ trong phạm vi 100 ----------
export const addSub100: Generator = (rng, d) => {
  const add = coin(rng)
  if (d === 1) {
    if (add) {
      if (coin(rng)) {
        const a = int(rng, 1, 8) * 10
        return addQ(rng, 'add_sub_100', d, a, int(rng, 1, 10 - a / 10) * 10)
      }
      const a = int(rng, 1, 9) * 10
      return addQ(rng, 'add_sub_100', d, a, int(rng, 1, 9))
    }
    if (coin(rng)) {
      const a = int(rng, 2, 10) * 10
      return subQ(rng, 'add_sub_100', d, a, int(rng, 1, a / 10 - 1) * 10)
    }
    const t = int(rng, 1, 9) * 10
    const o = int(rng, 1, 9)
    return subQ(rng, 'add_sub_100', d, t + o, o)
  }
  if (d === 2) {
    if (add) {
      const a1 = int(rng, 1, 7)
      const b1 = int(rng, 1, 8 - a1)
      const a0 = int(rng, 0, 8)
      const b0 = int(rng, 1, 9 - a0)
      return addQ(rng, 'add_sub_100', d, a1 * 10 + a0, b1 * 10 + b0)
    }
    const a1 = int(rng, 2, 9)
    const b1 = int(rng, 1, a1 - 1)
    const a0 = int(rng, 1, 9)
    const b0 = int(rng, 0, a0)
    return subQ(rng, 'add_sub_100', d, a1 * 10 + a0, b1 * 10 + b0)
  }
  if (add) {
    const a1 = int(rng, 1, 7)
    const b1 = int(rng, 1, 8 - a1)
    const a0 = int(rng, 2, 9)
    const b0 = int(rng, 10 - a0 + 0, 9)
    if (a0 + b0 < 10) return null
    return addQ(rng, 'add_sub_100', d, a1 * 10 + a0, b1 * 10 + b0)
  }
  const a1 = int(rng, 3, 9)
  const b1 = int(rng, 1, a1 - 1)
  const a0 = int(rng, 0, 7)
  const b0 = int(rng, a0 + 1, 9)
  return subQ(rng, 'add_sub_100', d, a1 * 10 + a0, b1 * 10 + b0)
}

// ---------- 3. Tìm số tạo thành 10, 20, 50, 100 ----------
export const makeTarget: Generator = (rng, d) => {
  const t = d === 1 ? 10 : d === 2 ? pick(rng, [10, 20, 20]) : pick(rng, [50, 100, 100])
  const a = d === 3 && t === 100 ? int(rng, 11, 89) : int(rng, 1, t - 1)
  if (a % 10 === 0 && t > 10 && d === 3) return null
  const ans = t - a
  const first = coin(rng)
  const equation = first ? tokens(BLANK, '+', a, '=', t) : tokens(a, '+', BLANK, '=', t)
  const methods: Method[] = [m(M.thinkSub, expr(t, '−', a, '=', ans), S.so(expr(a, '+', ans, '=', t)))]
  if (t === 10) {
    methods.push(m(M.countOn, S.friendsOfTen(a, ans), expr(a, '+', ans, '=', 10)))
  } else {
    const next = a - (a % 10) + 10
    if (a % 10 !== 0 && next < t) {
      methods.push(
        m(M.countOn, expr(a, '+', next - a, '=', next), expr(next, '+', t - next, '=', t), expr(next - a, '+', (t - next), '=', ans)),
      )
    } else {
      methods.push(m(M.checkBack, expr(a, '+', ans, '=', t), S.so(`? = ${ans}`)))
    }
  }
  return numeric(rng, { skill, type: 'make_target', difficulty: d, equation, hint: t === 100 ? H.target100 : H.target(t), methods }, ans)
}

// ---------- 4. Cộng nhiều số liên tiếp ----------
export const chainAdd: Generator = (rng, d) => {
  let nums: number[]
  let pairs: [number, number][] = []
  if (d === 1) {
    nums = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6)]
  } else if (d === 2) {
    const x = int(rng, 1, 9)
    const y = int(rng, 1, 9)
    pairs = [[x, 10 - x]]
    // Đặt cặp tạo thành 10 ở hai đầu để trẻ phải "nhìn ra".
    nums = coin(rng) ? [x, y, 10 - x] : [10 - x, y, x]
  } else {
    const x = int(rng, 1, 9)
    const y = int(rng, 11, 19)
    pairs = [
      [x, 10 - x],
      [y, 20 - y],
    ]
    nums = shuffle(rng, [x, 10 - x, y, 20 - y])
    if (nums[0] + nums[1] === 10 || nums[0] + nums[1] === 20) nums = [nums[0], nums[2], nums[1], nums[3]]
  }
  const sum = nums.reduce((s, n) => s + n, 0)
  const eq: (number | string)[] = []
  nums.forEach((n, i) => {
    if (i > 0) eq.push('+')
    eq.push(n)
  })
  const running: string[] = []
  let acc = nums[0]
  for (let i = 1; i < nums.length; i++) {
    running.push(expr(acc, '+', nums[i], '=', acc + nums[i]))
    acc += nums[i]
  }
  const methods: Method[] = []
  if (pairs.length > 0) {
    const steps = pairs.map(([p, q]) => expr(p, '+', q, '=', p + q))
    const rest = [...nums]
    for (const [p, q] of pairs) {
      rest.splice(rest.indexOf(p), 1)
      rest.splice(rest.indexOf(q), 1)
    }
    const partial = pairs.map(([p, q]) => p + q)
    const all = [...partial, ...rest]
    steps.push(expr(...all.flatMap((n, i) => (i === 0 ? [n] : ['+', n])), '=', sum))
    methods.push(m(M.groupTen, ...steps))
    methods.push(m(M.leftToRight, ...running))
  } else {
    methods.push(m(M.leftToRight, ...running))
    const sorted = [...nums].sort((p, q) => q - p)
    const r2: string[] = []
    let acc2 = sorted[0]
    for (let i = 1; i < sorted.length; i++) {
      r2.push(expr(acc2, '+', sorted[i], '=', acc2 + sorted[i]))
      acc2 += sorted[i]
    }
    methods.push(m(M.bigFirst, ...r2))
  }
  const hint = d === 1 ? H.addAll : d === 2 ? H.pairTen : H.pairRound
  return numeric(rng, { skill, type: 'chain_add', difficulty: d, equation: tokens(...eq, '=', BLANK), hint, methods }, sum)
}

// ---------- 5. Tính nhẩm bằng cách làm tròn rồi điều chỉnh ----------
export const roundAdjust: Generator = (rng, d) => {
  if (d === 3 && coin(rng)) {
    // Phép trừ: a − b với b tận cùng 8 hoặc 9.
    const b = int(rng, 1, 7) * 10 + pick(rng, [8, 9])
    const a = int(rng, b + 3, 99)
    const br = b - (b % 10) + 10
    const dlt = br - b
    const r = a - b
    const methods = [
      m(M.roundAdjust, S.round(b, br), expr(a, '−', br, '=', a - br), S.addBack(dlt), expr(a - br, '+', dlt, '=', r)),
      m(M.addBoth, expr(a, '+', dlt, '=', a + dlt), expr(b, '+', dlt, '=', br), expr(a + dlt, '−', br, '=', r)),
      m(M.thinkAdd, expr(b, '+', '?', '=', a), expr(b, '+', r, '=', a), S.so(expr(a, '−', b, '=', r))),
    ]
    return numeric(rng, { skill, type: 'round_adjust', difficulty: d, equation: tokens(a, '−', b, '=', BLANK), hint: H.roundUp(b, br), methods }, r)
  }
  const a = d === 1 ? int(rng, 1, 8) * 10 + 9 : int(rng, 1, 7) * 10 + pick(rng, [8, 9])
  const maxB = 100 - a
  const minB = d === 1 ? 2 : 11
  if (maxB < minB) return null
  const b = d === 1 ? int(rng, 2, Math.min(9, maxB)) : int(rng, minB, Math.min(maxB, 49))
  if (b % 10 === 0) return null
  const ar = a - (a % 10) + 10
  const dlt = ar - a
  if (b < dlt) return null
  const sum = a + b
  const a1 = a - (a % 10)
  const methods = [
    m(M.roundAdjust, S.round(a, ar), expr(ar, '+', b, '=', ar + b), S.takeBack(dlt), expr(ar + b, '−', dlt, '=', sum)),
    m(M.transfer, S.moveFrom(dlt, b, a), expr(a, '+', b, '=', ar, '+', b - dlt), expr(ar, '+', b - dlt, '=', sum)),
    m(M.splitTens, S.split(a, a1, a % 10), expr(a1, '+', b, '=', a1 + b), expr(a1 + b, '+', a % 10, '=', sum)),
  ]
  const [x, y] = coin(rng) ? [a, b] : [b, a]
  return numeric(rng, { skill, type: 'round_adjust', difficulty: d, equation: tokens(x, '+', y, '=', BLANK), hint: H.roundUp(a, ar), methods }, sum)
}

// ---------- 6. Tìm số còn thiếu (và dấu phép tính) ----------
export const missingNumber: Generator = (rng, d) => {
  if (d === 3 && coin(rng)) {
    // Điền dấu + hoặc −.
    const add = coin(rng)
    const a = int(rng, 5, 60)
    const b = add ? int(rng, 2, Math.min(39, 99 - a, a)) : int(rng, 2, a - 1)
    const c = add ? a + b : a - b
    const op = add ? '+' : '−'
    const tries = [expr(a, '+', b, '=', a + b), expr(a, '−', b, '=', a - b)]
    const methods = [
      m(M.sizeCheck, add ? expr(c, '>', a) : expr(c, '<', a), add ? S.biggerSo : S.smallerSo, expr(a, op, b, '=', c)),
      m(M.compareOps, ...tries, S.opIs(op)),
    ]
    return build({
      skill,
      type: 'missing_number',
      difficulty: d,
      instruction: vi.types.missing_operator.instruction,
      equation: tokens(a, BLANK, b, '=', c),
      answerKind: 'operator',
      answer: op,
      options: ['+', '−'],
      keypad: operatorKeypad(['+', '−']),
      hint: H.whichOp,
      methods,
    })
  }
  const max = d === 1 ? 20 : d === 2 ? 50 : 100
  const shape = int(rng, 0, 3)
  const a = int(rng, 2, max - 2)
  const b = int(rng, 1, max - a)
  const c = a + b
  let equation
  let ans: number
  let methods: Method[]
  let hint: string
  switch (shape) {
    case 0: // a + ? = c
      equation = tokens(a, '+', BLANK, '=', c)
      ans = b
      methods = [m(M.thinkSub, expr(c, '−', a, '=', b)), m(M.checkBack, expr(a, '+', b, '=', c), S.so(`? = ${b}`))]
      hint = H.inverseAdd
      break
    case 1: // ? + b = c
      equation = tokens(BLANK, '+', b, '=', c)
      ans = a
      methods = [m(M.thinkSub, expr(c, '−', b, '=', a)), m(M.checkBack, expr(a, '+', b, '=', c), S.so(`? = ${a}`))]
      hint = H.inverseAdd
      break
    case 2: // c − ? = a
      equation = tokens(c, '−', BLANK, '=', a)
      ans = b
      methods = [m(M.thinkSub, expr(c, '−', a, '=', b)), m(M.thinkAdd, expr(a, '+', '?', '=', c), expr(a, '+', b, '=', c))]
      hint = H.inverseSub
      break
    default: // ? − b = a
      equation = tokens(BLANK, '−', b, '=', a)
      ans = c
      methods = [m(M.thinkAdd, expr(a, '+', b, '=', c)), m(M.checkBack, expr(c, '−', b, '=', a), S.so(`? = ${c}`))]
      hint = H.inverseSub
  }
  return numeric(rng, { skill, type: 'missing_number', difficulty: d, equation, hint, methods }, ans)
}

// ---------- 7. So sánh hai cách tính ----------
function cmp(l: number, r: number): Comparison {
  return l < r ? '<' : l > r ? '>' : '='
}

export const compareWays: Generator = (rng, d) => {
  const structure = d === 1 ? 'shared' : d === 2 ? pick(rng, ['shared', 'transfer'] as const) : pick(rng, ['transfer', 'subShared'] as const)
  let L: [number, string, number]
  let R: [number, string, number]
  let methods: Method[]
  let hint: string
  if (structure === 'shared') {
    const max = d === 1 ? 9 : 19
    const s = int(rng, 1, d === 1 ? 9 : 12)
    const y = int(rng, 1, Math.min(9, max - s))
    const z = int(rng, 1, Math.min(9, max - s))
    const lv = s + y
    const rv = s + z
    const c = cmp(lv, rv)
    L = coin(rng) ? [s, '+', y] : [y, '+', s]
    R = coin(rng) ? [s, '+', z] : [z, '+', s]
    methods = [
      m(M.noCompute, S.shared(s), expr(y, c, z), S.so(expr(...L, c, ...R))),
      m(M.computeBoth, expr(...L, '=', lv), expr(...R, '=', rv), expr(lv, c, rv)),
    ]
    hint = H.compareShared
  } else if (structure === 'transfer') {
    const big = d === 3
    const a = big ? int(rng, 21, 69) : int(rng, 3, 12)
    const b = big ? int(rng, 12, 99 - a - 2) : int(rng, 3, 19 - a)
    if (b < 3) return null
    const k = big ? 10 - (a % 10 || 10) || 1 : int(rng, 1, Math.min(3, b - 1))
    if (k >= b) return null
    const delta = pick(rng, [-1, 0, 0, 1])
    const a2 = a + k
    const b2 = b - k + delta
    if (b2 < 1) return null
    const lv = a + b
    const rv = a2 + b2
    const c = cmp(lv, rv)
    L = [a, '+', b]
    R = [a2, '+', b2]
    methods = [
      m(M.noCompute, S.moveFrom(k, b, a), expr(a, '+', b, '=', a2, '+', b - k), S.sameTotal, expr(b - k, c, b2), S.so(expr(...L, c, ...R))),
      m(M.computeBoth, expr(...L, '=', lv), expr(...R, '=', rv), expr(lv, c, rv)),
    ]
    hint = H.compareTransfer
  } else {
    const a = int(rng, 30, 99)
    const b = int(rng, 5, a - 5)
    let c2 = b + pick(rng, [-3, -2, -1, 1, 2, 3, 0])
    if (c2 < 1 || c2 > a) c2 = b
    const lv = a - b
    const rv = a - c2
    const c = cmp(lv, rv)
    L = [a, '−', b]
    R = [a, '−', c2]
    methods = [
      m(M.noCompute, S.subShared(a), S.lessTakenMoreLeft, expr(b, cmp(b, c2), c2), S.so(expr(...L, c, ...R))),
      m(M.computeBoth, expr(...L, '=', lv), expr(...R, '=', rv), expr(lv, c, rv)),
    ]
    hint = H.compareSubShared
  }
  const lv = L[1] === '+' ? L[0] + L[2] : L[0] - L[2]
  const rv = R[1] === '+' ? R[0] + R[2] : R[0] - R[2]
  const answer = cmp(lv, rv)
  return build({
    skill,
    type: 'compare_ways',
    difficulty: d,
    equation: tokens(...L, BLANK, ...R),
    answerKind: 'compare',
    answer,
    options: ['<', '=', '>'],
    keypad: compareKeypad,
    hint,
    methods,
  })
}
