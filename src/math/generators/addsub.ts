// Nhóm 1 — Tư duy cộng trừ và tính nhẩm (Làng Số Học). 7 dạng bài.
import { vi } from '../../content/vi-content'
import { expr } from '../format'
import { int, pick, shuffle } from '../rng'
import type { Comparison, Difficulty, Method, Question, Rng } from '../types'
import { BLANK, build, coin, compareKeypad, type Generator, numeric, operatorKeypad, tokens } from './common'

const X = vi.sol
const H = vi.hints
const skill = 'addsub' as const

// ---------- Cách giải dùng chung ----------

/** Các cách giải cho a + b (a, b < 100). */
export function addMethods(a: number, b: number): Method[] {
  const sum = a + b
  const out: Method[] = []
  if (a < 10 && b < 10) {
    if (sum > 10) {
      // Gom số lớn hơn cho tròn 10 trước (dễ hơn), cách 2 gom số kia.
      const [p, q] = a >= b ? [a, b] : [b, a]
      out.push(X.makeTen(p, q), X.makeTen(q, p))
    } else {
      out.push(X.countOn(a, b))
      if (a === b) out.push(X.doubles(a))
      else if (sum === 10) out.push(X.friendsOfTen(Math.min(a, b)))
      else out.push(a < b ? X.swap(a, b) : X.swap(b, a))
    }
    return out
  }
  // Ít nhất một số có hai chữ số; x là số lớn hơn.
  const [x, y] = a >= b ? [a, b] : [b, a]
  const x0 = x % 10
  const y0 = y % 10
  if (y < 10) {
    if (x0 + y < 10) {
      out.push(X.onesFirst(x, y))
      if (y <= 5) out.push(X.countOn(x, y))
    } else {
      out.push(X.makeTen(x, y))
    }
  } else if (x0 === 0 && y0 === 0) {
    out.push(X.tensCount(x, y, '+'))
  } else {
    out.push(X.tensFirst(x, y))
    if (x0 > 0 && y0 > 0) out.push(X.splitBoth(x, y))
  }
  // Khi gợi ý bảo "làm tròn", đưa cách làm tròn lên đầu cho khớp với gợi ý.
  if (y >= 10 && x0 >= 7) out.unshift(X.roundAddAdjust(x, y))
  else if (y > 10 && y0 >= 7) out.unshift(X.roundAddAdjust(y, x))
  else if (x0 >= 6) out.push(X.roundAddAdjust(x, y))
  else if (y0 >= 6 && y > 10) out.push(X.roundAddAdjust(y, x))
  if (out.length < 2) out.push(X.tensFirst(y, x))
  return out
}

/** Các cách giải cho a − b (0 ≤ b ≤ a ≤ 100). */
export function subMethods(a: number, b: number): Method[] {
  const out: Method[] = []
  const a0 = a % 10
  const b0 = b % 10
  const b1 = b - b0
  if (b < 10 && a > 10 && b > a0 && a0 > 0) out.push(X.throughTen(a, b))
  else if (b < 10 && a >= 10 && b <= a0) out.push(X.onesSub(a, b))
  else if (a0 === 0 && b0 === 0 && b > 0) out.push(X.tensCount(a, b, '−'))
  else if (b1 > 0 && b0 === 0 && a0 > 0) out.push(X.tensOnlySub(a, b))
  else if (b1 > 0 && b0 > 0) out.push(X.tensFirstSub(a, b))
  else if (b <= 5) out.push(X.countBack(a, b))
  else if (a - b <= 5) out.push(X.countUp(a, b))
  // Gợi ý bảo "làm tròn" thì cách làm tròn đứng đầu.
  if (b0 >= 6 && b > 10) {
    out.unshift(X.roundSubAdjust(a, b))
    out.push(X.addBoth(a, b))
  }
  if (b <= 5 && a - b <= 5 && a <= 10 && out.length < 2) out.push(X.countUp(a, b))
  out.push(X.thinkAdd(a, b))
  return out
}

function hintForAdd(a: number, b: number): string {
  if (a < 10 && b < 10) return a + b > 10 ? H.makeTen(Math.max(a, b), 10 - Math.max(a, b)) : H.countOn(Math.max(a, b))
  const [x, y] = a >= b ? [a, b] : [b, a]
  if (y < 10 && (x % 10) + y >= 10) return H.makeTen(x, 10 - (x % 10))
  if (y < 10 && x % 10 > 0) return H.onesOnly
  if (x % 10 >= 7) return H.roundUp(x, x - (x % 10) + 10)
  if (y % 10 >= 7 && y > 10) return H.roundUp(y, y - (y % 10) + 10)
  return H.tensThenOnes
}

function hintForSub(a: number, b: number): string {
  if (b < 10 && a > 10 && b > a % 10 && a % 10 > 0) return H.subThroughTen(a, a % 10)
  if (b % 10 >= 6 && b > 10) return H.roundUp(b, b - (b % 10) + 10)
  if (b < 10 && a >= 10 && b <= a % 10) return H.onesOnly
  if (b < 10 && b <= 5) return H.countBack(a)
  if (a - b <= 5) return H.countUp(b, a)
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
  const methods: Method[] = [X.targetSub(a, t)]
  if (t === 10) methods.push(X.friendsOfTen(a))
  else if (a % 10 !== 0 && a - (a % 10) + 10 < t) methods.push(X.targetSteps(a, t))
  else methods.push(X.missingAddendCount(a, t))
  const next = a - (a % 10) + 10
  const hint = t > 20 && a % 10 !== 0 ? H.targetSteps(a, next) : H.target(a, t)
  return numeric(rng, { skill, type: 'make_target', difficulty: d, equation, hint, methods }, ans)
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
  const methods: Method[] = []
  if (pairs.length > 0) {
    const rest = [...nums]
    for (const [p, q] of pairs) {
      rest.splice(rest.indexOf(p), 1)
      rest.splice(rest.indexOf(q), 1)
    }
    methods.push(X.groupPairs(pairs, rest, sum), X.leftToRight(nums))
  } else {
    methods.push(X.leftToRight(nums), X.bigFirst(nums))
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
    const r = a - b
    const methods = [X.roundSubAdjust(a, b), X.addBoth(a, b), X.thinkAdd(a, b)]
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
  const methods = [X.roundAddAdjust(a, b), X.transfer(a, b), X.splitTens(a, b)]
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
    const methods = [X.opBySize(a, b, c, op), X.opTryEach(a, b, op)]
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
      methods = [X.missingAddend(a, c), X.missingAddendCount(a, c)]
      hint = H.missingAddend(c, a)
      break
    case 1: // ? + b = c
      equation = tokens(BLANK, '+', b, '=', c)
      ans = a
      methods = [X.missingAddend(b, c), X.missingAddendCount(b, c)]
      hint = H.missingAddend(c, b)
      break
    case 2: // c − ? = a
      equation = tokens(c, '−', BLANK, '=', a)
      ans = b
      methods = [X.missingSubtrahend(c, a), X.missingSubtrahendAdd(c, a)]
      hint = H.missingSubtrahend(c, a)
      break
    default: // ? − b = a
      equation = tokens(BLANK, '−', b, '=', a)
      ans = c
      methods = [X.missingMinuend(b, a), X.missingMinuendCheck(b, a)]
      hint = H.missingMinuend(a, b)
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
    methods = [X.compareShared(s, y, z, c, expr(...L), expr(...R)), X.computeBoth(expr(...L), lv, expr(...R), rv, c)]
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
    methods = [X.compareTransfer(a, b, a2, b2, c), X.computeBoth(expr(...L), lv, expr(...R), rv, c)]
    hint = H.compareTransfer(a, a2)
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
    methods = [X.compareSubShared(a, b, c2, c), X.computeBoth(expr(...L), lv, expr(...R), rv, c)]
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
