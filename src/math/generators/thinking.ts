// Bài tư duy giải toán, xen kẽ trong cả 3 khu vực:
// chọn bước đầu tiên, tự xây lời giải, cách nào nhanh hơn, tìm bước sai.
import { vi } from '../../content/vi-content'
import { autoBuild, blankCount, calcCount, givenNumbers, isBlank } from '../build'
import { expr, fmt } from '../format'
import { int, pick, shuffle } from '../rng'
import type { BuildStep, Difficulty, Method, Question, QuestionType, Rng, Skill, Token } from '../types'
import { addMethods, subMethods } from './addsub'
import { BLANK, build, choiceKeypad, coin, digitsKeypad, numberOptions, tokens, type Generator } from './common'
import { timesMethods } from './muldiv'

const T = vi.thinking
const S = T.strat
const W = T.why
const L = T.line
const X = vi.sol
const XP_BONUS = 5

export type Opt = { text: string; why: string }
export type Good = Opt & { method: Method; build?: BuildStep[] }
/** Một dòng trong lời giải của bạn; `right` chỉ có ở dòng bị sai. */
export type Line = { text: string; right?: string }

export interface Base {
  skill: Skill
  type: QuestionType
  d: Difficulty
  equation: Token[]
  layout?: 'sequence'
  context?: string[]
  figure?: string[]
}

const roundUp = (x: number) => x - (x % 10) + 10
const nearest = (x: number) => Math.round(x / 10) * 10

function finalBlank(steps: BuildStep[]): string | null {
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i]
    if (isBlank(s)) return s.answer
  }
  return null
}

/** Lời giải hoàn chỉnh từ các bước tự xây (điền sẵn đáp án). */
export function filled(steps: BuildStep[]): string[] {
  return steps.map((s) => (isBlank(s) ? `${s.before}${fmt(Number(s.answer))}${s.after ?? ''}` : s.text))
}

/** Một số khác `v` một chút, trong khoảng [lo, hi]. */
export function nudge(rng: Rng, v: number, deltas: number[], lo = 0, hi = 100): number | null {
  const c = shuffle(rng, deltas)
    .map((dl) => v + dl)
    .filter((x) => x >= lo && x <= hi && x !== v)
  return c.length ? c[0] : null
}

// ---------- Khung chung cho 4 kiểu bài ----------

export function strategyQ(rng: Rng, b: Base, good: Good, wrong: Opt[], answer: number, hint = T.hints.strategy): Question | null {
  const steps = good.build ?? autoBuild(good.method, givenNumbers(b.equation))
  if (blankCount(steps) < 1 || finalBlank(steps) !== String(answer)) return null
  const picked = shuffle(rng, wrong).slice(0, 3)
  const opts = shuffle(rng, [good, ...picked])
  if (picked.length < 3 || new Set(opts.map((o) => o.text)).size !== 4) return null
  return build({
    skill: b.skill,
    type: b.type,
    difficulty: b.d,
    equation: b.equation,
    layout: b.layout,
    context: b.context,
    figure: b.figure,
    answerKind: 'choice',
    answer: String(opts.indexOf(good)),
    options: opts.map((o) => o.text),
    keypad: choiceKeypad,
    hint,
    methods: [T.sol.strategyWhy(good.text, good.why, picked), good.method],
    build: steps,
    xpBonus: XP_BONUS,
  })
}

export function buildQ(rng: Rng, b: Base, method: Method, alts: Method[], answer: number, steps?: BuildStep[]): Question | null {
  const bs = steps ?? autoBuild(method, givenNumbers(b.equation))
  if (blankCount(bs) < 2 || finalBlank(bs) !== String(answer)) return null
  return build({
    skill: b.skill,
    type: b.type,
    difficulty: b.d,
    equation: b.equation,
    layout: b.layout,
    context: b.context,
    figure: b.figure,
    answerKind: 'number',
    answer: String(answer),
    options: numberOptions(rng, answer),
    keypad: digitsKeypad(answer),
    hint: T.hints.build(method.title),
    methods: [method, ...alts.filter((m) => m.title !== method.title)].slice(0, 3),
    build: bs,
    xpBonus: XP_BONUS,
  })
}

export function betterQ(rng: Rng, b: Base, slow: Method, fast: Method, slowCount: number): Question | null {
  const fastCount = calcCount(fast, givenNumbers(b.equation))
  if (fastCount < 1 || slowCount <= fastCount + 1) return null
  const fastFirst = coin(rng)
  const [fastLabel, slowLabel] = fastFirst ? [T.ways[0], T.ways[1]] : [T.ways[1], T.ways[0]]
  return build({
    skill: b.skill,
    type: b.type,
    difficulty: b.d,
    equation: b.equation,
    layout: b.layout,
    context: b.context,
    figure: b.figure,
    answerKind: 'choice',
    answer: fastFirst ? '0' : '1',
    options: [...T.ways],
    keypad: choiceKeypad,
    hint: T.hints.better,
    methods: [T.sol.betterWhy(slowLabel, slowCount, fastLabel, fastCount), fast],
    panels: fastFirst ? [fast, slow] : [slow, fast],
    xpBonus: XP_BONUS,
  })
}

export function bugQ(rng: Rng, b: Base, lines: Line[], correct: Method): Question | null {
  const options = lines.map((l) => l.text)
  const bad = lines.findIndex((l) => l.right !== undefined)
  if (bad < 0 || new Set(options).size !== options.length) return null
  return build({
    skill: b.skill,
    type: b.type,
    difficulty: b.d,
    equation: b.equation,
    layout: b.layout,
    context: b.context,
    figure: b.figure,
    instruction: T.bugIntro(pick(rng, T.friends)),
    answerKind: 'choice',
    answer: String(bad),
    options,
    keypad: choiceKeypad,
    hint: T.hints.bug,
    methods: [T.sol.bugCheck(lines.map((l) => (l.right !== undefined ? T.sol.bugWrong(l.text, l.right) : `${l.text} ✓`))), T.sol.correct(correct)],
    xpBonus: XP_BONUS,
  })
}

// ---------- Số liệu cho Làng Số Học ----------

/** x + y qua 10, x là số 6–9. */
function smallAdd(rng: Rng): [number, number] {
  const x = int(rng, 6, 9)
  return [x, int(rng, 11 - x, 9)]
}

/** x + y hai chữ số, cả hai có hàng đơn vị khác 0, tổng ≤ 100. */
function twoDigitAdd(rng: Rng): [number, number] | null {
  const x = int(rng, 21, 78)
  const y = int(rng, 12, 99 - x)
  if (x % 10 === 0 || y % 10 === 0 || y < 12) return null
  return [x, y]
}

/** a − b, b hai chữ số có hàng đơn vị ≥ 6. */
function bigSub(rng: Rng): [number, number] | null {
  const b = int(rng, 1, 7) * 10 + int(rng, 6, 9)
  const a = int(rng, b + 3, 99)
  if (a - roundUp(b) < 1) return null
  return [a, b]
}

const village = (type: QuestionType, d: Difficulty, equation: Token[]): Base => ({ skill: 'addsub', type, d, equation })

// ---------- Làng Số Học: Chọn bước đầu tiên ----------
export const strategyVillage: Generator = (rng, d) => {
  const type = 'strategy_village'
  if (d === 1) {
    const [x, y] = smallAdd(rng)
    const good: Good =
      x === 9 && coin(rng)
        ? { text: S.roundUp(x, 10), why: W.roundNice, method: X.roundAddAdjust(x, y) }
        : { text: S.makeTen(y, x), why: W.makeTen, method: X.makeTen(x, y) }
    const p = int(rng, 1, y - 1)
    const q = y - p + pick(rng, [1, -1])
    const wrong: Opt[] = [
      { text: S.wrongOp(x, '−', y), why: W.notAdd },
      { text: S.wrongOp(x, '×', y), why: W.notAdd },
      { text: S.roundUp(x, 20), why: W.farRound(x, 10) },
    ]
    if (q >= 1) wrong.push({ text: S.splitTens(y, p, q), why: W.wrongSplit(y, p, q) })
    return strategyQ(rng, village(type, d, tokens(x, '+', y, '=', BLANK)), good, wrong, x + y)
  }
  if (d === 2) {
    const xy = twoDigitAdd(rng)
    if (!xy) return null
    const [x, y] = xy
    const x0 = x % 10
    const y1 = y - (y % 10)
    const r = roundUp(x)
    const useRound = x0 >= 7 && r + y <= 100 && coin(rng)
    const good: Good = useRound
      ? { text: S.roundUp(x, r), why: W.roundNice, method: X.roundAddAdjust(x, y) }
      : { text: S.splitTens(y, y1, y % 10), why: W.tensFirst, method: X.tensFirst(x, y) }
    const wrong: Opt[] = [
      { text: S.wrongOp(x, '−', y), why: W.notAdd },
      { text: S.mixDigits((x - x0) / 10, y % 10), why: W.mixDigits((x - x0) / 10, y % 10) },
      { text: S.dropOnes(y), why: W.dropOnes },
      { text: S.roundUp(x, nearest(x) + 20), why: W.farRound(x, nearest(x)) },
    ]
    if (useRound) {
      const p = y1 + pick(rng, [10, -10])
      if (p > 0) wrong.push({ text: S.splitTens(y, p, y % 10), why: W.wrongSplit(y, p, y % 10) })
    }
    return strategyQ(rng, village(type, d, tokens(x, '+', y, '=', BLANK)), good, wrong, x + y)
  }
  const ab = bigSub(rng)
  if (!ab) return null
  const [a, b] = ab
  const r = roundUp(b)
  const k = r - b
  const kind = pick(rng, ['round', 'both', 'split'] as const)
  if (kind === 'both' && a + k > 100) return null
  const good: Good =
    kind === 'round'
      ? { text: S.roundUp(b, r), why: W.roundNice, method: X.roundSubAdjust(a, b) }
      : kind === 'both'
        ? { text: S.addBoth(k), why: W.addBoth, method: X.addBoth(a, b) }
        : { text: S.splitTens(b, b - (b % 10), b % 10), why: W.tensFirst, method: X.tensFirstSub(a, b) }
  const wrong: Opt[] = [
    { text: S.wrongOp(b, '−', a), why: W.smallMinusBig(b, a) },
    { text: S.wrongOp(a, '+', b), why: W.notSub },
    { text: S.addOneSide(k, b, a), why: W.oneSide },
    { text: S.roundUp(b, r + 10), why: W.farRound(b, r) },
    { text: S.dropOnes(b), why: W.dropOnes },
  ]
  return strategyQ(rng, village(type, d, tokens(a, '−', b, '=', BLANK)), good, wrong, a - b)
}

// ---------- Làng Số Học: Tự xây lời giải ----------
export const buildVillage: Generator = (rng, d) => {
  const type = 'build_village'
  if (d === 1) {
    const [x, y] = smallAdd(rng)
    return buildQ(rng, village(type, d, tokens(x, '+', y, '=', BLANK)), X.makeTen(x, y), x === y ? [X.doubles(x)] : addMethods(x, y), x + y)
  }
  if (d === 2) {
    const xy = twoDigitAdd(rng)
    if (!xy) return null
    const [x, y] = xy
    const r = roundUp(x)
    const main = x % 10 >= 7 && r + y <= 100 ? pick(rng, [X.roundAddAdjust(x, y), X.transfer(x, y)]) : X.tensFirst(x, y)
    return buildQ(rng, village(type, d, tokens(x, '+', y, '=', BLANK)), main, addMethods(x, y), x + y)
  }
  const ab = bigSub(rng)
  if (!ab) return null
  const [a, b] = ab
  const main = coin(rng) ? X.roundSubAdjust(a, b) : X.tensFirstSub(a, b)
  return buildQ(rng, village(type, d, tokens(a, '−', b, '=', BLANK)), main, subMethods(a, b), a - b)
}

// ---------- Làng Số Học: Cách nào nhanh hơn? ----------
export const betterVillage: Generator = (rng, d) => {
  const type = 'better_village'
  if (d === 1) {
    const [x, y] = smallAdd(rng)
    if (y < 4) return null
    return betterQ(rng, village(type, d, tokens(x, '+', y, '=', '?')), T.sol.countOnes(x, y), X.makeTen(x, y), y)
  }
  if (d === 2) {
    const xy = twoDigitAdd(rng)
    if (!xy) return null
    const [x, y] = xy
    const count = Math.floor(y / 10) + (y % 10)
    if (count < 5 || count > 13) return null
    const fast = x % 10 >= 7 && roundUp(x) + y <= 100 ? X.roundAddAdjust(x, y) : X.tensFirst(x, y)
    return betterQ(rng, village(type, d, tokens(x, '+', y, '=', '?')), T.sol.countTensOnes(x, y), fast, count)
  }
  const a = int(rng, 40, 99)
  const b = int(rng, 13, a - 5)
  const count = Math.floor(b / 10) + (b % 10)
  if (b % 10 === 0 || count < 5 || count > 13) return null
  const fast = b % 10 >= 6 && a >= roundUp(b) ? X.roundSubAdjust(a, b) : X.tensFirstSub(a, b)
  return betterQ(rng, village(type, d, tokens(a, '−', b, '=', '?')), T.sol.countBackTensOnes(a, b), fast, count)
}

// ---------- Làng Số Học: Tìm bước sai ----------
function bugMakeTen(rng: Rng, x: number, y: number): Line[] | null {
  const n = 10 - x
  const r = y - n
  const err = int(rng, 1, 3)
  const r2 = err === 1 ? nudge(rng, r, [1, -1], 1, 9) : r
  const ten = err === 2 ? nudge(rng, 10, [1, -1]) : 10
  if (r2 === null || ten === null) return null
  const sum = ten + r2
  const last = err === 3 ? nudge(rng, sum, [1, -1]) : sum
  if (last === null) return null
  return [
    { text: L.need(x, n, 10) },
    { text: L.split(y, n, r2), right: err === 1 ? `${fmt(n)} và ${fmt(r)}` : undefined },
    { text: L.calc('', x, '+', n, ten), right: err === 2 ? '10' : undefined },
    { text: L.calc('', ten, '+', r2, last), right: err === 3 ? fmt(sum) : undefined },
  ]
}

function bugTens(rng: Rng, a: number, b: number, add: boolean): Line[] | null {
  const b1 = b - (b % 10)
  const b0 = b % 10
  const err = int(rng, 1, 3)
  const op = add ? '+' : '−'
  const b0x = err === 1 ? nudge(rng, b0, [1, -1, 2], 1, 9) : b0
  const s = add ? a + b1 : a - b1
  const sx = err === 2 ? nudge(rng, s, [10, -10]) : s
  if (b0x === null || sx === null) return null
  const fin = add ? sx + b0x : sx - b0x
  const last = err === 3 ? nudge(rng, fin, [1, -1, 10, -10]) : fin
  if (last === null || fin < 0) return null
  return [
    { text: L.split(b, b1, b0x), right: err === 1 ? `${fmt(b1)} và ${fmt(b0)}` : undefined },
    { text: L.calc(add ? L.tensFirst : L.subTensFirst, a, op, b1, sx), right: err === 2 ? fmt(s) : undefined },
    { text: L.calc(add ? L.onesNext : L.subOnesNext, sx, op, b0x, last), right: err === 3 ? fmt(fin) : undefined },
  ]
}

function bugRound(rng: Rng, a: number, b: number, add: boolean): Line[] | null {
  // Cộng: làm tròn a; trừ: làm tròn b.
  const x = add ? a : b
  const r = roundUp(x)
  const k = r - x
  const err = int(rng, 1, 3)
  const first = add ? r + b : a - r
  const fx = err === 1 ? nudge(rng, first, [10, -10]) : first
  const kx = err === 2 ? nudge(rng, k, [1, 2], 1, 9) : k
  if (fx === null || kx === null) return null
  const fin = add ? fx - kx : fx + kx
  const last = err === 3 ? nudge(rng, fin, [1, -1]) : fin
  if (last === null) return null
  return [
    { text: L.near(x, r) },
    { text: add ? L.calc('', r, '+', b, fx) : L.calc('', a, '−', r, fx), right: err === 1 ? fmt(first) : undefined },
    { text: add ? L.extraAdd(kx, x, r) : L.extraSub(kx, x, r), right: err === 2 ? fmt(k) : undefined },
    { text: add ? L.calc(L.takeBack(kx), fx, '−', kx, last) : L.calc(L.giveBack(kx), fx, '+', kx, last), right: err === 3 ? fmt(fin) : undefined },
  ]
}

export const bugVillage: Generator = (rng, d) => {
  const type = 'bug_village'
  if (d === 1) {
    const [x, y] = smallAdd(rng)
    const lines = bugMakeTen(rng, x, y)
    return lines && bugQ(rng, village(type, d, tokens(x, '+', y, '=', '?')), lines, X.makeTen(x, y))
  }
  if (d === 2) {
    if (coin(rng)) {
      const xy = twoDigitAdd(rng)
      if (!xy) return null
      const [x, y] = xy
      const lines = bugTens(rng, x, y, true)
      return lines && bugQ(rng, village(type, d, tokens(x, '+', y, '=', '?')), lines, X.tensFirst(x, y))
    }
    const a = int(rng, 35, 99)
    const b = int(rng, 12, a - 3)
    if (b % 10 === 0) return null
    const lines = bugTens(rng, a, b, false)
    return lines && bugQ(rng, village(type, d, tokens(a, '−', b, '=', '?')), lines, X.tensFirstSub(a, b))
  }
  if (coin(rng)) {
    const xy = twoDigitAdd(rng)
    if (!xy) return null
    const [x, y] = xy
    if (x % 10 < 7 || roundUp(x) + y > 100) return null
    const lines = bugRound(rng, x, y, true)
    return lines && bugQ(rng, village(type, d, tokens(x, '+', y, '=', '?')), lines, X.roundAddAdjust(x, y))
  }
  const ab = bigSub(rng)
  if (!ab) return null
  const [a, b] = ab
  const lines = bugRound(rng, a, b, false)
  return lines && bugQ(rng, village(type, d, tokens(a, '−', b, '=', '?')), lines, X.roundSubAdjust(a, b))
}

// ---------- Rừng Phép Nhân ----------
const forest = (type: QuestionType, d: Difficulty, equation: Token[]): Base => ({ skill: 'muldiv', type, d, equation })

/** a × b với b là 6–9 (bảng nhân khó nhớ), a theo độ khó. */
function hardTimes(rng: Rng, d: Difficulty): [number, number] {
  const a = d === 1 ? int(rng, 2, 5) : d === 2 ? int(rng, 3, 7) : int(rng, 6, 9)
  return [a, int(rng, 6, 9)]
}

/** Cách nhanh cho a × b (b = 6–9). */
function fastTimes(rng: Rng, a: number, b: number): Good {
  const goods: Good[] = [{ text: S.timesSplit(b), why: W.timesSplit, method: X.timesSplit(a, b) }]
  if (b >= 8) goods.push({ text: S.timesTen(a, b), why: W.timesTen, method: X.timesTen(a, b) })
  if (b % 2 === 0) goods.push({ text: S.timesDouble(a, b), why: W.timesDouble, method: X.timesDouble(a, b) })
  return pick(rng, goods)
}

export const strategyForest: Generator = (rng, d) => {
  const type = 'strategy_forest'
  if (d < 3) {
    const [a, b] = hardTimes(rng, d)
    const good = fastTimes(rng, a, b)
    const wrong: Opt[] = [
      { text: S.wrongOp(a, '+', b), why: W.notMul },
      { text: S.badSplit(b, b - 4), why: W.badSplit(b, b - 4) },
      { text: S.fiveThenAdd(a, b - 5), why: W.fiveThenAdd(a, b - 5) },
      { text: S.tenThenSub(a, 10 - b), why: W.tenThenSub(a, 10 - b) },
    ]
    return strategyQ(rng, forest(type, d, tokens(a, '×', b, '=', BLANK)), good, wrong, a * b)
  }
  const a = int(rng, 3, 9)
  const b = int(rng, 3, 9)
  const c = a * b
  const good: Good = {
    text: S.divideThink(a, c),
    why: W.divideThink,
    method: X.divideTimes(c, a, b),
    build: [{ text: T.step.think(a, c) }, { before: `${fmt(a)} × `, answer: String(b), after: ` = ${fmt(c)}` }, { text: `${T.step.so}${expr(c, '÷', a, '=', b)}` }],
  }
  const wrong: Opt[] = [
    { text: S.divideHalf(c), why: W.half(a) },
    { text: S.divideBackwards(c, a), why: W.backwards(c, a) },
    { text: S.wrongOp(c, '×', a), why: W.notDiv },
    { text: S.wrongOp(c, '−', a), why: W.notDiv },
  ]
  return strategyQ(rng, forest(type, d, tokens(c, '÷', a, '=', BLANK)), good, wrong, b)
}

export const buildForest: Generator = (rng, d) => {
  const [a, b] = d === 1 ? [int(rng, 2, 5), int(rng, 6, 7)] : hardTimes(rng, d)
  const main = d === 1 ? X.timesSplit(a, b) : fastTimes(rng, a, b).method
  return buildQ(rng, forest('build_forest', d, tokens(a, '×', b, '=', BLANK)), main, timesMethods(a, b), a * b)
}

export const betterForest: Generator = (rng, d) => {
  const type = 'better_forest'
  if (d < 3) {
    const [a, b] = hardTimes(rng, d)
    const fast = b >= 8 ? X.timesTen(a, b) : b === 6 ? X.timesDouble(a, b) : X.timesSplit(a, b)
    return betterQ(rng, forest(type, d, tokens(a, '×', b, '=', '?')), T.sol.repeatAdd(a, b), fast, b - 1)
  }
  const a = int(rng, 3, 9)
  const b = int(rng, 5, 9)
  const c = a * b
  return betterQ(rng, forest(type, d, tokens(c, '÷', a, '=', '?')), T.sol.repeatSub(c, a), T.sol.thinkTimes(c, a, b), b)
}

function bugSplitFive(rng: Rng, a: number, b: number): Line[] | null {
  const k = b - 5
  const err = int(rng, 1, 4)
  const five = a * 5
  const fx = err === 1 ? nudge(rng, five, [a, -a, 1, -1], 1) : five
  const kx = err === 2 ? k + 1 : k
  if (fx === null || kx > 4) return null
  const p = a * kx
  const px = err === 3 ? nudge(rng, p, [1, -1, a], 1) : p
  if (px === null) return null
  const fin = fx + px
  const last = err === 4 ? nudge(rng, fin, [1, -1, 10, -10]) : fin
  if (last === null) return null
  return [
    { text: L.calc(L.five, a, '×', 5, fx), right: err === 1 ? fmt(five) : undefined },
    { text: L.splitFive(b, kx, a), right: err === 2 ? `${fmt(b)} = 5 + ${fmt(k)}` : undefined },
    { text: L.calc('', a, '×', kx, px), right: err === 3 ? fmt(p) : undefined },
    { text: L.calc(L.sum, fx, '+', px, last), right: err === 4 ? fmt(fin) : undefined },
  ]
}

function bugTimesTen(rng: Rng, a: number, b: number): Line[] | null {
  const k = 10 - b
  const err = int(rng, 1, 3)
  const ten = a * 10
  const tx = err === 1 ? nudge(rng, ten, [10, -10], 1) : ten
  const v = a * k
  const vx = err === 2 ? nudge(rng, v, [1, -1, 2], 1) : v
  if (tx === null || vx === null) return null
  const fin = tx - vx
  const last = err === 3 ? nudge(rng, fin, [1, -1, 10]) : fin
  if (last === null) return null
  return [
    { text: L.calc(L.ten, a, '×', 10, tx), right: err === 1 ? fmt(ten) : undefined },
    { text: L.lessTimes(a, b, k) },
    { text: L.timesOf(k, a, vx), right: err === 2 ? fmt(v) : undefined },
    { text: L.calc('', tx, '−', vx, last), right: err === 3 ? fmt(fin) : undefined },
  ]
}

export const bugForest: Generator = (rng, d) => {
  const [a, b] = hardTimes(rng, d)
  const ten = b >= 8 && coin(rng)
  const lines = ten ? bugTimesTen(rng, a, b) : bugSplitFive(rng, a, b)
  return lines && bugQ(rng, forest('bug_forest', d, tokens(a, '×', b, '=', '?')), lines, ten ? X.timesTen(a, b) : X.timesSplit(a, b))
}

// ---------- Lâu Đài Logic ----------
type Kind = 'add' | 'sub' | 'double' | 'grow' | 'repeat' | 'jumps'

/** Các đặc điểm chắc chắn SAI với từng loại dãy (dùng làm phương án nhiễu). */
const NOT_FOR: Record<Kind, Kind[]> = {
  add: ['sub', 'double', 'grow', 'repeat'],
  sub: ['add', 'double', 'grow', 'repeat'],
  double: ['add', 'sub', 'repeat', 'jumps'],
  grow: ['add', 'sub', 'repeat', 'double'],
  repeat: ['add', 'sub', 'double', 'grow'],
  jumps: ['add', 'sub', 'double', 'repeat'],
}

interface Seq {
  shown: number[]
  ans: number
  steps: BuildStep[]
  /** Các dòng của lời giải (để làm bài tìm bước sai). */
  claims?: { kind: 'step' | 'double'; a: number; b: number; k: number }[]
  last?: { a: number; op: '+' | '−' | '×'; k: number }
}

const inRange = (ns: number[]) => ns.every((n) => n >= 0 && n <= 100)
const blank = (before: string, answer: number, after?: string): BuildStep => ({ before, answer: String(answer), ...(after ? { after } : {}) })

function castleSeq(rng: Rng, d: Difficulty, kind: Kind): Seq | null {
  const K = T.step
  switch (kind) {
    case 'add':
    case 'sub': {
      const k = d === 1 ? int(rng, 2, 5) : d === 2 ? int(rng, 3, 9) : int(rng, 6, 12)
      const add = kind === 'add'
      const start = add ? int(rng, 1, 30) : int(rng, 50, 100)
      const all = Array.from({ length: 5 }, (_, i) => start + (add ? k * i : -k * i))
      if (!inRange(all)) return null
      const [t0, t1, t2, t3, t4] = all
      const op = add ? '+' : '−'
      return {
        shown: all.slice(0, 4),
        ans: t4,
        steps: [blank(K.fromTo(t0, t1, add), k), blank(K.fromTo(t1, t2, add), k), blank(`${K.next}${expr(t3, op, k, '=')} `, t4)],
        claims: [0, 1, 2].map((i) => ({ kind: 'step' as const, a: all[i], b: all[i + 1], k })),
        last: { a: t3, op, k },
      }
    }
    case 'double': {
      const start = d === 1 ? int(rng, 1, 3) : int(rng, 2, 6)
      const all = Array.from({ length: 5 }, (_, i) => start * 2 ** i)
      if (!inRange(all)) return null
      const [t0, t1, t2, t3, t4] = all
      return {
        shown: all.slice(0, 4),
        ans: t4,
        steps: [blank(`${expr(t0, '×', 2, '=')} `, t1), blank(`${expr(t1, '×', 2, '=')} `, t2), blank(`${K.next}${expr(t3, '×', 2, '=')} `, t4)],
        claims: [0, 1, 2].map((i) => ({ kind: 'double' as const, a: all[i], b: all[i + 1], k: 2 })),
        last: { a: t3, op: '×', k: 2 },
      }
    }
    case 'grow': {
      const s = int(rng, 1, 3)
      const g = d === 3 ? int(rng, 1, 2) : 1
      const start = int(rng, 1, 12)
      const all = [start]
      for (let i = 0; i < 4; i++) all.push(all[i] + s + g * i)
      if (!inRange(all)) return null
      const diffs = [s, s + g, s + 2 * g, s + 3 * g]
      return {
        shown: all.slice(0, 4),
        ans: all[4],
        steps: [
          blank(K.fromTo(all[0], all[1], true), diffs[0]),
          blank(K.fromTo(all[1], all[2], true), diffs[1]),
          blank(K.fromTo(all[2], all[3], true), diffs[2]),
          { text: K.growMore(g) },
          blank(K.nextJump, diffs[3]),
          blank(`${K.next}${expr(all[3], '+', diffs[3], '=')} `, all[4]),
        ],
        claims: [0, 1, 2].map((i) => ({ kind: 'step' as const, a: all[i], b: all[i + 1], k: diffs[i] })),
        last: { a: all[3], op: '+', k: diffs[3] },
      }
    }
    case 'repeat': {
      const p = d === 1 ? 2 : 3
      const vals = shuffle(rng, Array.from({ length: 20 }, (_, i) => i + 1)).slice(0, p)
      const len = p * 2 + int(rng, 0, p - 1)
      const all = Array.from({ length: len + 1 }, (_, i) => vals[i % p])
      const pos = len % p
      return {
        shown: all.slice(0, len),
        ans: all[len],
        steps: [blank(K.groupSize, p), blank(K.groupPick(pos + 1), all[len])],
      }
    }
    case 'jumps': {
      const s1 = int(rng, 1, 5)
      const s2 = int(rng, s1 + 2, 10)
      const [j1, j2] = coin(rng) ? [s1, s2] : [s2, s1]
      const start = int(rng, 1, 20)
      const all = [start]
      for (let i = 0; i < 5; i++) all.push(all[i] + (i % 2 === 0 ? j1 : j2))
      if (!inRange(all)) return null
      // 5 số hiện ra, bước tiếp theo là j1 (bước thứ 5).
      return {
        shown: all.slice(0, 5),
        ans: all[5],
        steps: [
          blank(K.fromTo(all[0], all[1], true), j1),
          blank(K.fromTo(all[1], all[2], true), j2),
          { text: K.jumpsAlt },
          blank(K.nextJump, j1),
          blank(`${K.next}${expr(all[4], '+', j1, '=')} `, all[5]),
        ],
      }
    }
  }
}

const seqKinds: Record<Difficulty, Kind[]> = {
  1: ['add', 'sub', 'double', 'repeat'],
  2: ['add', 'sub', 'double', 'repeat', 'jumps', 'grow'],
  3: ['grow', 'jumps', 'double', 'repeat', 'sub'],
}

const seqTokens = (shown: number[], end: string): Token[] => [...shown.map(fmt), end]
const castle = (type: QuestionType, d: Difficulty, equation: Token[], context?: string[]): Base => ({
  skill: 'pattern',
  type,
  d,
  equation,
  layout: 'sequence',
  context,
})

export const strategyCastle: Generator = (rng, d) => {
  const kind = pick(rng, seqKinds[d])
  const s = castleSeq(rng, d, kind)
  if (!s) return null
  const good: Good = { text: T.obs[kind], why: T.obsWhy.good, method: T.sol.stepByStep(filled(s.steps)), build: s.steps }
  const wrong = NOT_FOR[kind].map((k) => ({ text: T.obs[k], why: T.obsWhy.bad }))
  return strategyQ(rng, castle('strategy_castle', d, seqTokens(s.shown, BLANK)), good, wrong, s.ans, T.hints.strategyCastle)
}

export const buildCastle: Generator = (rng, d) => {
  const s = castleSeq(rng, d, pick(rng, seqKinds[d]))
  if (!s) return null
  const method = T.sol.stepByStep(filled(s.steps))
  return buildQ(rng, castle('build_castle', d, seqTokens(s.shown, BLANK)), method, [], s.ans, s.steps)
}

export const betterCastle: Generator = (rng, d) => {
  const k = d === 1 ? int(rng, 2, 3) : d === 2 ? int(rng, 3, 5) : int(rng, 4, 6)
  const n = d === 1 ? int(rng, 10, 12) : int(rng, 12, Math.min(20, Math.floor(100 / k)))
  if (k * n > 100 || n < 10) return null
  const shown = [k, 2 * k, 3 * k, 4 * k]
  return betterQ(rng, castle('better_castle', d, seqTokens(shown, '…'), [T.findCell(n)]), T.sol.writeOn(k, n), T.sol.useTimes(k, n), n - 4)
}

export const bugCastle: Generator = (rng, d) => {
  const kinds: Kind[] = d === 1 ? ['add', 'sub', 'double'] : d === 2 ? ['add', 'sub', 'double', 'grow'] : ['grow', 'double', 'sub']
  const s = castleSeq(rng, d, pick(rng, kinds))
  if (!s || !s.claims || !s.last) return null
  const err = int(rng, 0, s.claims.length) // == length: dòng cuối sai
  const lines: Line[] = s.claims.map((c, i) => {
    if (c.kind === 'double') {
      const b = i === err ? nudge(rng, c.b, [1, -1, 2], 1) ?? c.b + 1 : c.b
      return { text: L.doubled(c.a, b), right: i === err ? fmt(c.b) : undefined }
    }
    const k = i === err ? nudge(rng, c.k, [1, -1], 1) ?? c.k + 1 : c.k
    return { text: L.step(c.a, c.b, c.b > c.a, k), right: i === err ? fmt(c.k) : undefined }
  })
  const { a, op, k } = s.last
  const fin = op === '+' ? a + k : op === '−' ? a - k : a * k
  const last = err === s.claims.length ? nudge(rng, fin, [1, -1, 2], 0, 200) : fin
  if (last === null) return null
  lines.push({ text: L.calc(L.next, a, op, k, last), right: err === s.claims.length ? fmt(fin) : undefined })
  return bugQ(rng, castle('bug_castle', d, seqTokens(s.shown, '?')), lines, T.sol.stepByStep(filled(s.steps)))
}
