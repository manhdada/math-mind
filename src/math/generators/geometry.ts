// Nhóm 4 — Hình học và không gian (Vương Quốc Hình). 9 dạng bài + 4 bài tư duy.
import { ANGLE_INDEX, ANGLE_NAMES, LABEL_NAMES, SOLID_NAMES, SOLID_THINGS, type AngleKind, type OddFeature, type SolidCount } from '../../content/vi-geometry'
import { vi } from '../../content/vi-content'
import { fmt } from '../format'
import {
  CONCAVE,
  cellsToken,
  congruentByRotation,
  geo,
  LABELS,
  mirror,
  PIECES,
  polyOk,
  rotations,
  sameCells,
  SHAPE_FACTS,
  SOLIDS,
  SYM_LINES,
  TRUE_LABELS,
  type Cells,
  type Label,
  type ShapeName,
  type SolidName,
} from '../geometry'
import { chance, int, pick, shuffle } from '../rng'
import { COLORS } from '../shapes'
import type { BuildStep, Difficulty, Method, QuestionType, Rng, Token } from '../types'
import { BLANK, build, choiceKeypad, numeric, type Generator } from './common'
import { betterQ, bugQ, buildQ, filled, nudge, strategyQ, type Base, type Good, type Line } from './thinking'

const G = vi.geometry
const S = G.sol
const H = G.hints
const A = G.ask
const W = G.word
const skill = 'geometry' as const

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const colors = (rng: Rng, n: number) => shuffle(rng, COLORS).slice(0, n)
const shapeTok = (name: ShapeName, variant: number, color: string) => geo('s', name, variant, color)
const len = (n: number, u: string) => `${fmt(n)} ${u}`
const unit = (rng: Rng, d: Difficulty) => (d === 3 && chance(rng, 0.3) ? 'm' : 'cm')

/** Tên gọi chính của từng hình. */
const PRIMARY: Partial<Record<ShapeName, Label>> = {
  triangle: 'tri',
  equiTri: 'tri',
  rtriangle: 'tri',
  square: 'square',
  rect: 'rect',
  rhombus: 'rhombus',
  parallelogram: 'para',
  trapezoid: 'trap',
  rtrap: 'trap',
  quad: 'quad',
  pentagon: 'penta',
  house: 'penta',
  hexagon: 'hexa',
  circle: 'circle',
}

function choice(base: { type: QuestionType; d: Difficulty; instruction?: string; figure?: string[]; context?: string[] }, options: string[], answer: number, hint: string, methods: Method[]) {
  return build({
    skill,
    type: base.type,
    difficulty: base.d,
    instruction: base.instruction,
    figure: base.figure,
    context: base.context,
    equation: [],
    answerKind: 'choice',
    answer: String(answer),
    options,
    keypad: choiceKeypad,
    hint,
    methods,
  })
}

/** Chọn ngẫu nhiên phương án sai, trộn với đáp án; trả về phương án và vị trí đáp án. */
function mix<T>(rng: Rng, good: T, wrong: T[]): { items: T[]; answer: number } {
  const items = shuffle(rng, [good, ...wrong])
  return { items, answer: items.indexOf(good) }
}

// ---------- 1. Nhận biết hình ----------
const NAME_POOL: Record<Difficulty, ShapeName[]> = {
  1: ['triangle', 'square', 'rect', 'circle'],
  2: ['triangle', 'rtriangle', 'equiTri', 'square', 'rect', 'quad', 'pentagon', 'house', 'hexagon', 'circle'],
  3: ['rhombus', 'parallelogram', 'trapezoid', 'rtrap', 'rhombus', 'parallelogram', 'trapezoid', 'square', 'rect', 'quad'],
}
const LABEL_POOL: Record<Difficulty, Label[]> = {
  1: ['tri', 'square', 'rect', 'circle', 'quad', 'penta'],
  2: ['tri', 'square', 'rect', 'circle', 'quad', 'penta', 'hexa'],
  3: [...LABELS],
}
/** Hình dùng làm phương án sai khi hỏi "Hình nào là …?". */
const FIG_POOL: Record<Difficulty, ShapeName[]> = {
  1: ['triangle', 'square', 'rect', 'circle', 'pentagon'],
  2: ['triangle', 'square', 'rect', 'circle', 'quad', 'pentagon', 'hexagon'],
  3: ['triangle', 'square', 'rect', 'circle', 'quad', 'pentagon', 'hexagon', 'rhombus', 'parallelogram', 'trapezoid'],
}

export const shapeName: Generator = (rng, d) => {
  const name = pick(rng, NAME_POOL[d])
  const label = PRIMARY[name]!
  const truth = TRUE_LABELS[name]!
  const variant = int(rng, 0, 2)
  if (chance(rng, 0.5)) {
    // Nhìn hình, chọn tên.
    const wrong = shuffle(rng, LABEL_POOL[d].filter((l) => !truth.includes(l))).slice(0, 3)
    if (wrong.length < 3) return null
    const { items, answer } = mix(rng, label, wrong)
    return choice(
      { type: 'shape_name', d, figure: [shapeTok(name, variant, pick(rng, COLORS))] },
      items.map((l) => LABEL_NAMES[l]),
      answer,
      H.shapeName,
      [S.nameLook(name, label), S.nameEliminate(label, wrong)],
    )
  }
  // Nghe tên, chọn hình.
  const others = shuffle(rng, FIG_POOL[d].filter((n) => !TRUE_LABELS[n]!.includes(label)))
  const wrongNames: ShapeName[] = []
  for (const n of others) if (wrongNames.length < 3 && !wrongNames.some((w) => PRIMARY[w] === PRIMARY[n])) wrongNames.push(n)
  if (wrongNames.length < 3) return null
  const cs = colors(rng, 4)
  const goodTok = shapeTok(name, variant, cs[0])
  const wrong = wrongNames.map((n, i) => ({ fig: shapeTok(n, int(rng, 0, 2), cs[i + 1]), label: PRIMARY[n]! }))
  const { items, answer } = mix(rng, goodTok, wrong.map((w) => w.fig))
  return choice({ type: 'shape_name', d, instruction: A.whichShape(LABEL_NAMES[label]) }, items, answer, H.whichShape, [
    S.whichLook(label, goodTok),
    S.whichEliminate(label, wrong, goodTok),
  ])
}

// ---------- 2. Đếm cạnh, góc, đỉnh ----------
function polySeed(rng: Rng, n: number): number | null {
  for (let i = 0; i < 40; i++) {
    const seed = int(rng, 1, 99999)
    if (polyOk(n, seed)) return seed
  }
  return null
}

export const countSides: Generator = (rng, d) => {
  const pair = d >= 2 && chance(rng, d === 2 ? 0.25 : 0.35)
  if (pair) {
    const [a, b] = [int(rng, 3, d === 2 ? 6 : 8), int(rng, 3, d === 2 ? 6 : 8)]
    const [s1, s2] = [polySeed(rng, a), polySeed(rng, b)]
    if (!s1 || !s2) return null
    const [c1, c2] = colors(rng, 2)
    return numeric(
      rng,
      { skill, type: 'count_sides', difficulty: d, instruction: A.pairSides, figure: [geo('p', a, s1, c1), geo('p', b, s2, c2)], equation: [BLANK, W.side], hint: H.pair, methods: [S.pairAdd(a, b), S.pairOn(a, b)] },
      a + b,
    )
  }
  const concave = d === 3 && chance(rng, 0.6)
  let fig: string
  let n: number
  if (concave) {
    const id = pick(rng, Object.keys(CONCAVE))
    n = CONCAVE[id].length
    fig = geo('c', id, pick(rng, COLORS))
  } else {
    n = d === 1 ? int(rng, 3, 6) : d === 2 ? int(rng, 5, 8) : int(rng, 7, 9)
    const seed = polySeed(rng, n)
    if (!seed) return null
    fig = geo('p', n, seed, pick(rng, COLORS))
  }
  const what = d === 1 ? pick(rng, ['side', 'side', 'angle'] as const) : pick(rng, ['side', 'angle', 'vertex'] as const)
  const ask = what === 'side' ? A.sides : what === 'angle' ? A.angles : A.vertices
  const word = what === 'side' ? W.side : what === 'angle' ? W.angle : W.vertex
  return numeric(
    rng,
    { skill, type: 'count_sides', difficulty: d, instruction: ask, figure: [fig], equation: [BLANK, word], hint: H.count, methods: [S.countRound(n, what, concave), S.countSame(n, what)] },
    n,
  )
}

// ---------- 3. Góc vuông, góc nhọn, góc tù ----------
function angleDeg(rng: Rng, k: AngleKind): number {
  if (k === 'right') return 90
  if (k === 'acute') return int(rng, 6, 13) * 5
  if (k === 'obtuse') return int(rng, 23, 32) * 5
  return 180
}

const RIGHT_SHAPES: ShapeName[] = ['rect', 'square', 'rtriangle', 'rtrap', 'house', 'parallelogram', 'rhombus', 'trapezoid', 'triangle', 'pentagon']

export const angleType: Generator = (rng, d) => {
  if (d === 3 && chance(rng, 0.5)) {
    const name = pick(rng, RIGHT_SHAPES)
    const f = SHAPE_FACTS[name]
    return numeric(
      rng,
      {
        skill,
        type: 'angle_type',
        difficulty: d,
        instruction: A.rightCount,
        figure: [shapeTok(name, int(rng, 0, 2), pick(rng, COLORS))],
        equation: [BLANK, W.rightAngle],
        hint: H.rightCount,
        methods: [S.rightCheck(f.sides, f.right), S.rightKnow(name, f.right)],
      },
      f.right,
    )
  }
  const kinds: AngleKind[] = d === 1 ? ['right', 'right', 'acute', 'obtuse'] : d === 2 ? ['right', 'acute', 'obtuse'] : ['right', 'acute', 'obtuse', 'straight']
  const k = pick(rng, kinds)
  const rot = d === 1 ? pick(rng, [0, 0, 90, 180, 270]) : int(rng, 0, 23) * 15
  const figure = [geo('a', angleDeg(rng, k), rot)]
  if (d === 1) {
    const yes = k === 'right'
    return choice({ type: 'angle_type', d, instruction: A.isRight, figure }, [W.yes, W.no], yes ? 0 : 1, H.angle, [S.isRight(k, yes), S.anglePaper(k)])
  }
  const options = ANGLE_NAMES.slice(0, d === 2 ? 3 : 4)
  return choice({ type: 'angle_type', d, figure }, [...options], ANGLE_INDEX[k], H.angle, [S.angleSquare(k), S.anglePaper(k)])
}

// ---------- 4. Chu vi ----------
function triSides(rng: Rng, lo: number, hi: number): [number, number, number] | null {
  const a = int(rng, lo, hi)
  const b = int(rng, lo, hi)
  const c = int(rng, lo, hi)
  const [x, y, z] = [a, b, c].sort((p, q) => p - q)
  if (x + y <= z + Math.max(1, Math.round(z / 6))) return null
  return [a, b, c]
}

const triTok = (a: number, b: number, c: number, u: string) => geo('t', a, b, c, len(a, u), len(b, u), len(c, u))
const rectTok = (w: number, h: number, bottom: string, left: string, top = '', right = '') => geo('r', w, h, bottom, left, top, right)
const sqTok = (a: number, label: string) => geo('r', a, a, label, '', '', '')

const eqP = (u: string): Token[] => [W.perimeter, '=', BLANK, u]
const eqA = (u: string): Token[] => [W.area, '=', BLANK, `${u}²`]

function renamed(mt: Method, title: string): Method {
  return { title, steps: mt.steps }
}

export const perimeter: Generator = (rng, d) => {
  const u = unit(rng, d)
  const base = { skill, type: 'perimeter' as const, difficulty: d }
  if (d === 1) {
    if (chance(rng, 0.5)) {
      const t = triSides(rng, 2, 9)
      if (!t) return null
      const [a, b, c] = t
      return numeric(rng, { ...base, figure: [triTok(a, b, c, u)], equation: eqP(u), hint: H.perimeter, methods: [S.sumSides([a, b, c], u), renamed(S.sumSides([c, a, b], u), 'Cộng theo thứ tự khác')] }, a + b + c)
    }
    const a = int(rng, 3, 9)
    const b = int(rng, 2, a - 1)
    return numeric(
      rng,
      { ...base, figure: [rectTok(a, b, len(a, u), len(b, u), len(a, u), len(b, u))], equation: eqP(u), hint: H.perimeter, methods: [S.sumSides([a, b, a, b], u), S.rectLW(a, b, u)] },
      2 * (a + b),
    )
  }
  if (d === 2) {
    const kind = pick(rng, ['rect', 'rect', 'square', 'tri'] as const)
    if (kind === 'tri') {
      const t = triSides(rng, 8, 30)
      if (!t) return null
      const [a, b, c] = t
      return numeric(rng, { ...base, figure: [triTok(a, b, c, u)], equation: eqP(u), hint: H.perimeter, methods: [S.sumSides([a, b, c], u), renamed(S.sumSides([b, c, a], u), 'Cộng theo thứ tự khác')] }, a + b + c)
    }
    if (kind === 'square') {
      const a = int(rng, 3, 12)
      return numeric(rng, { ...base, figure: [sqTok(a, len(a, u))], equation: eqP(u), hint: H.squarePerimeter, methods: [S.squareTimes(a, u), renamed(S.sumSides([a, a, a, a], u), 'Cộng 4 cạnh')] }, 4 * a)
    }
    const a = int(rng, 5, 15)
    const b = int(rng, 2, Math.min(10, a - 1))
    return numeric(rng, { ...base, figure: [rectTok(a, b, len(a, u), len(b, u))], equation: eqP(u), hint: H.rectPerimeter, methods: [S.rectLW(a, b, u), S.rectEach(a, b, u)] }, 2 * (a + b))
  }
  const kind = pick(rng, ['rectBack', 'rectBack', 'squareBack', 'equal'] as const)
  if (kind === 'rectBack') {
    const a = int(rng, 6, 18)
    const b = int(rng, 2, a - 2)
    const p = 2 * (a + b)
    return numeric(
      rng,
      { ...base, instruction: A.rectWidth, context: [G.context.perimeterIs(p, u)], figure: [rectTok(a, b, len(a, u), '?')], equation: [W.width, '=', BLANK, u], hint: H.reverse, methods: [S.halfThenMinus(p, a, u), S.minusTwoLengths(p, a, u)] },
      b,
    )
  }
  if (kind === 'squareBack') {
    const a = int(rng, 3, 15)
    return numeric(
      rng,
      { ...base, instruction: A.squareSide, context: [G.context.squarePerimeterIs(4 * a, u)], figure: [sqTok(a, '?')], equation: [W.side1, '=', BLANK, u], hint: H.squareReverse, methods: [S.squareSide(4 * a, u), S.squareThink(4 * a, u)] },
      a,
    )
  }
  const n = int(rng, 5, 8)
  const a = int(rng, 3, Math.min(12, Math.floor(96 / n)))
  return numeric(
    rng,
    { ...base, context: [G.context.equalSides(n, a, u)], figure: [geo('n', n, len(a, u))], equation: eqP(u), hint: H.perimeter, methods: [S.equalTimes(n, a, u), S.repeatAdd(n, a)] },
    n * a,
  )
}

// ---------- 5. Trục đối xứng ----------
const SYM_SHAPES = Object.keys(SYM_LINES) as ShapeName[]
const symTok = (name: ShapeName, line: number, color: string) => geo('y', name, line, color)

function symPick(rng: Rng, axis: boolean, except: ShapeName[] = []): { name: ShapeName; line: number; where: 'v' | 'h' | 'd' | 's' } | null {
  const all = SYM_SHAPES.filter((n) => !except.includes(n)).flatMap((name) => SYM_LINES[name]!.map((l, line) => ({ name, line, where: l.where, axis: l.axis })))
  const ok = all.filter((x) => x.axis === axis)
  return ok.length ? pick(rng, ok) : null
}

export const symmetry: Generator = (rng, d) => {
  if (d === 1) {
    const axis = chance(rng, 0.5)
    const s = symPick(rng, axis)
    if (!s) return null
    return choice({ type: 'symmetry', d, figure: [symTok(s.name, s.line, pick(rng, COLORS))] }, [W.yes, W.no], axis ? 0 : 1, H.symmetry, [S.foldOne(axis, s.where), S.mirrorOne(axis)])
  }
  if (d === 2) {
    const cs = colors(rng, 4)
    const good = symPick(rng, true)
    if (!good) return null
    const used: ShapeName[] = [good.name]
    const wrong: string[] = []
    for (let i = 0; i < 3; i++) {
      const w = symPick(rng, false, used)
      if (!w) return null
      used.push(w.name)
      wrong.push(symTok(w.name, w.line, cs[i + 1]))
    }
    const goodTok = symTok(good.name, good.line, cs[0])
    const { items, answer } = mix(rng, goodTok, wrong)
    return choice({ type: 'symmetry', d, instruction: A.whichAxis }, items, answer, H.symmetry, [
      S.whichAxis(items.map((fig) => ({ fig, axis: fig === goodTok }))),
      S.mirrorOne(true),
    ])
  }
  const name = pick(rng, SYM_SHAPES)
  const k = SHAPE_FACTS[name].axes
  return numeric(
    rng,
    { skill, type: 'symmetry', difficulty: d, instruction: A.axisCount, figure: [symTok(name, -1, pick(rng, COLORS))], equation: [BLANK, W.axis], hint: H.axisCount, methods: [S.axisCount(name, k), S.axisRule(name, k)] },
    k,
  )
}

// ---------- 6. Hình phẳng và hình khối ----------
const solidTok = (s: SolidName, color: string) => geo('d', s, color)

export const solidShape: Generator = (rng, d) => {
  const mode = d === 1 ? 'flat' : d === 2 ? pick(rng, ['name', 'thing', 'flat'] as const) : pick(rng, ['count', 'count', 'thing'] as const)
  if (mode === 'flat') {
    const wantSolid = chance(rng, 0.5)
    const cs = colors(rng, 4)
    if (wantSolid) {
      const s = pick(rng, SOLIDS)
      const flats = shuffle(rng, ['square', 'circle', 'triangle', 'rect'] as ShapeName[]).slice(0, 3)
      const goodTok = solidTok(s, cs[0])
      const wrong = flats.map((f, i) => shapeTok(f, int(rng, 0, 2), cs[i + 1]))
      const { items, answer } = mix(rng, goodTok, wrong)
      return choice({ type: 'solid_shape', d, instruction: A.whichSolid }, items, answer, H.solid, [S.solidVsFlat(goodTok, true), S.solidThings(s, pick(rng, SOLID_THINGS[s]))])
    }
    const solids = shuffle(rng, SOLIDS).slice(0, 3)
    const flat = pick(rng, ['square', 'circle', 'triangle', 'rect'] as ShapeName[])
    const goodTok = shapeTok(flat, int(rng, 0, 2), cs[0])
    const wrong = solids.map((s, i) => solidTok(s, cs[i + 1]))
    const { items, answer } = mix(rng, goodTok, wrong)
    return choice({ type: 'solid_shape', d, instruction: A.whichFlat }, items, answer, H.solid, [
      S.solidVsFlat(goodTok, false),
      S.oddEach(items.map((fig) => ({ fig, text: fig === goodTok ? 'hình phẳng ✓' : 'hình khối ✗' }))),
    ])
  }
  if (mode === 'name') {
    const s = pick(rng, SOLIDS)
    const wrong = shuffle(rng, SOLIDS.filter((x) => x !== s)).slice(0, 3)
    const { items, answer } = mix(rng, s, wrong)
    return choice({ type: 'solid_shape', d, figure: [solidTok(s, pick(rng, COLORS))] }, items.map((x) => SOLID_NAMES[x]), answer, H.solidName, [S.solidLook(s), S.solidEliminate(s, wrong)])
  }
  if (mode === 'thing') {
    const s = pick(rng, SOLIDS)
    const wrongSolids = shuffle(rng, SOLIDS.filter((x) => x !== s)).slice(0, 3)
    const good = pick(rng, SOLID_THINGS[s])
    const wrong = wrongSolids.map((w) => pick(rng, SOLID_THINGS[w]))
    const { items, answer } = mix(rng, good, wrong)
    return choice({ type: 'solid_shape', d, instruction: A.thing(SOLID_NAMES[s]), figure: [solidTok(s, pick(rng, COLORS))] }, items, answer, H.solidName, [
      S.solidThings(s, good),
      S.oddEach(wrong.map((w, i) => ({ fig: w, text: `có dạng ${lowerFirst(SOLID_NAMES[wrongSolids[i]])} ✗` }))),
    ])
  }
  const s = pick(rng, ['cube', 'box'] as SolidName[])
  const what = pick(rng, ['faces', 'vertices', 'edges'] as SolidCount[])
  const ans = what === 'faces' ? 6 : what === 'vertices' ? 8 : 12
  const methods = what === 'faces' ? [S.faces(), S.facesDice()] : what === 'vertices' ? [S.vertices(), S.verticesTimes()] : [S.edges(), S.edgesShared()]
  return numeric(
    rng,
    { skill, type: 'solid_shape', difficulty: d, instruction: A.solidCount(SOLID_NAMES[s], what), figure: [solidTok(s, pick(rng, COLORS))], equation: [BLANK, W.solidWord[what]], hint: H.solidCount, methods },
    ans,
  )
}

// ---------- 7. Diện tích ----------
const lTok = (W0: number, H0: number, cw: number, ch: number, grid: boolean, u: string) => geo('L', W0, H0, cw, ch, grid ? 1 : 0, grid ? 0 : 1, u)

export const area: Generator = (rng, d) => {
  const base = { skill, type: 'area' as const, difficulty: d }
  if (d === 1 || (d === 2 && chance(rng, 0.25))) {
    if (d === 2) {
      const W0 = int(rng, 4, 6)
      const H0 = int(rng, 3, 5)
      const cw = int(rng, 1, W0 - 2)
      const ch = int(rng, 1, H0 - 1)
      return numeric(
        rng,
        { ...base, instruction: A.gridArea, figure: [lTok(W0, H0, cw, ch, true, '')], equation: [BLANK, W.cell], hint: H.areaL, methods: [S.gridL(W0, H0, cw, ch), S.gridLFull(W0, H0, cw, ch)] },
        W0 * H0 - cw * ch,
      )
    }
    const w = int(rng, 2, 5)
    const h = int(rng, 2, 4)
    return numeric(rng, { ...base, instruction: A.gridArea, figure: [geo('g', w, h)], equation: [BLANK, W.cell], hint: H.grid, methods: [S.gridRows(w, h), S.gridTimes(w, h)] }, w * h)
  }
  const u = unit(rng, d)
  if (d === 2) {
    if (chance(rng, 0.35)) {
      const a = int(rng, 2, 9)
      return numeric(rng, { ...base, figure: [sqTok(a, len(a, u))], equation: eqA(u), hint: H.area, methods: [S.squareArea(a, u), S.rectTiles(a, a, u)] }, a * a)
    }
    const a = int(rng, 3, 10)
    const b = int(rng, 2, Math.min(9, a - 1))
    return numeric(rng, { ...base, figure: [rectTok(a, b, len(a, u), len(b, u))], equation: eqA(u), hint: H.area, methods: [S.rectArea(a, b, u), S.rectTiles(a, b, u)] }, a * b)
  }
  if (chance(rng, 0.4)) {
    const a = int(rng, 4, 10)
    const b = int(rng, 2, a - 1)
    const s = a * b
    return numeric(
      rng,
      { ...base, instruction: A.rectWidth, context: [G.context.areaIs(s, u)], figure: [rectTok(a, b, len(a, u), '?')], equation: [W.width, '=', BLANK, u], hint: H.areaReverse, methods: [S.areaReverse(s, a, u), S.areaCheck(s, a, u)] },
      b,
    )
  }
  const l = lShape(rng)
  if (!l) return null
  const [W0, H0, cw, ch] = l
  return numeric(rng, { ...base, figure: [lTok(W0, H0, cw, ch, false, u)], equation: eqA(u), hint: H.areaL, methods: [S.lSplit(W0, H0, cw, ch, u), S.lBig(W0, H0, cw, ch, u)] }, W0 * H0 - cw * ch)
}

/** Hình chữ L: chữ nhật W × H bị khuyết góc trên phải cw × ch. */
function lShape(rng: Rng): [number, number, number, number] | null {
  const W0 = int(rng, 6, 12)
  const H0 = int(rng, 5, 10)
  // Góc khuyết đủ lớn (ít nhất khoảng 1/3 mỗi chiều) để hình rõ ràng, nhãn không chồng lên nhau.
  const cw = int(rng, Math.max(2, Math.ceil(W0 * 0.35)), W0 - 2)
  const ch = int(rng, Math.max(2, Math.ceil(H0 * 0.35)), H0 - 2)
  if (W0 * H0 > 108) return null
  return [W0, H0, cw, ch]
}

// ---------- 8. Tìm hình khác biệt ----------
const ODD_FAMILIES: ShapeName[] = ['triangle', 'square', 'rect', 'pentagon', 'hexagon', 'circle']
const ODD_PROPS: ShapeName[] = ['square', 'rect', 'rhombus', 'parallelogram', 'trapezoid', 'rtrap', 'triangle', 'equiTri', 'rtriangle', 'pentagon', 'hexagon', 'house', 'kite']

const FEATURES: Record<OddFeature, (n: ShapeName) => string | number | boolean> = {
  sides: (n) => SHAPE_FACTS[n].sides,
  right: (n) => SHAPE_FACTS[n].right > 0,
  equal: (n) => SHAPE_FACTS[n].equal,
  sym: (n) => SHAPE_FACTS[n].axes > 0,
}

/** Chỉ số những phần tử bị tách riêng bởi một đặc điểm mà đúng ba phần tử kia cùng có. */
export function oddIndexes(names: ShapeName[]): Map<number, OddFeature[]> {
  const out = new Map<number, OddFeature[]>()
  for (const f of Object.keys(FEATURES) as OddFeature[]) {
    const vals = names.map(FEATURES[f])
    for (const v of new Set(vals)) {
      const same = vals.map((x) => x === v)
      if (same.filter(Boolean).length === 3) {
        const i = same.indexOf(false)
        out.set(i, [...(out.get(i) ?? []), f])
      }
    }
  }
  return out
}

function featText(f: OddFeature, n: ShapeName, common: boolean): string {
  const v = FEATURES[f](n)
  switch (f) {
    case 'sides':
      return common ? `đều có ${fmt(v as number)} cạnh` : `có ${fmt(v as number)} cạnh`
    case 'right':
      return v ? (common ? 'đều có góc vuông' : 'có góc vuông') : common ? 'đều không có góc vuông' : 'không có góc vuông'
    case 'equal':
      return v ? (common ? 'đều có các cạnh bằng nhau' : 'có các cạnh bằng nhau') : common ? 'đều có cạnh dài, cạnh ngắn' : 'có cạnh dài, cạnh ngắn'
    case 'sym':
      return v ? (common ? 'đều có trục đối xứng' : 'có trục đối xứng') : common ? 'đều không có trục đối xứng' : 'không có trục đối xứng'
  }
}

export const oddShape: Generator = (rng, d) => {
  if (d === 2) return rotateQ(rng, d)
  const cs = colors(rng, 4)
  let names: ShapeName[]
  let variants: number[]
  if (d === 1) {
    const [common, odd] = shuffle(rng, ODD_FAMILIES.filter((n) => n !== 'rect'))
    names = [common, common, common, odd]
    variants = [0, 1, 2, int(rng, 0, 2)]
  } else {
    names = shuffle(rng, ODD_PROPS).slice(0, 4)
    variants = [0, 0, 0, 0]
  }
  const odd = oddIndexes(names)
  if (odd.size !== 1) return null
  const [oi, feats] = [...odd.entries()][0]
  const feat = feats[0]
  const order = shuffle(rng, [0, 1, 2, 3])
  const toks = order.map((i) => shapeTok(names[i], variants[i], cs[i]))
  const answer = order.indexOf(oi)
  const oddTok = toks[answer]
  const commonName = names[(oi + 1) % 4]
  const each = order.map((i, k) => {
    const f = SHAPE_FACTS[names[i]]
    const txt = d === 1 ? (f.sides ? `${fmt(f.sides)} cạnh` : 'không có cạnh') : `${fmt(f.sides)} cạnh, ${featText('right', names[i], false)}`
    return { fig: toks[k], text: txt }
  })
  const commonText = d === 1 && SHAPE_FACTS[commonName].sides === 0 ? 'đều là hình tròn' : featText(feat, commonName, true)
  const otherText = d === 1 && SHAPE_FACTS[names[oi]].sides === 0 ? 'là hình tròn' : featText(feat, names[oi], false)
  return choice({ type: 'odd_shape', d }, toks, answer, H.odd, [S.oddBy(commonText, otherText, oddTok), S.oddEach(each)])
}

function rotateQ(rng: Rng, d: Difficulty) {
  const piece = pick(rng, PIECES)
  const color = pick(rng, COLORS)
  const rots = rotations(piece)
  const model = pick(rng, rots)
  const goodCells = pick(rng, rots.filter((r) => !sameCells(r, model)))
  if (!goodCells) return null
  const wrongCells: Cells[] = [...rotations(mirror(piece))]
  for (const other of shuffle(rng, PIECES)) {
    if (other.length !== piece.length || congruentByRotation(other, piece) || congruentByRotation(other, mirror(piece))) continue
    wrongCells.push(...rotations(other))
  }
  const pickedWrong = shuffle(rng, wrongCells.slice(0, 4)).slice(0, 3)
  if (pickedWrong.length < 3 || pickedWrong.some((w) => congruentByRotation(w, piece))) return null
  const tok = (c: Cells) => geo('o', cellsToken(c), color)
  const goodTok = tok(goodCells)
  const wrongToks = pickedWrong.map(tok)
  if (new Set([goodTok, ...wrongToks]).size !== 4) return null
  const { items, answer } = mix(rng, goodTok, wrongToks)
  return choice({ type: 'odd_shape', d, instruction: A.rotated, figure: [tok(model)] }, items, answer, H.rotate, [S.rotated(goodTok, items.filter((x) => x !== goodTok)), S.rotatedMirror()])
}

// ---------- 9. Đếm hình ẩn ----------
const PART_NAMES = ['Hình nhỏ (1 phần)', 'Ghép 2 phần', 'Ghép 3 phần', 'Ghép 4 phần', 'Ghép 5 phần']

/** Vị trí các đường chia (phần trăm), chia thành `parts` phần không đều nhau, mỗi phần rộng ít nhất 16%. */
function cuts(rng: Rng, parts: number): string {
  for (let i = 0; i < 30; i++) {
    const c = Array.from({ length: parts - 1 }, () => int(rng, 16, 84)).sort((a, b) => a - b)
    const all = [0, ...c, 100]
    if (all.every((x, k) => k === 0 || x - all[k - 1] >= 16)) return c.join('.')
  }
  return Array.from({ length: parts - 1 }, (_, k) => Math.round((100 * (k + 1)) / parts)).join('.')
}

export const countShapes: Generator = (rng, d) => {
  const kinds = d === 1 ? (['fan', 'strip'] as const) : d === 2 ? (['fan', 'strip', 'squares'] as const) : (['fan', 'strip', 'squares', 'rects'] as const)
  const kind = pick(rng, kinds)
  const base = { skill, type: 'count_shapes' as const, difficulty: d, equation: [BLANK, W.shape], hint: H.countShapes }
  if (kind === 'squares') {
    const [cols, rows] = d === 2 ? pick(rng, [[2, 2], [3, 1], [3, 2], [2, 3]] as [number, number][]) : pick(rng, [[3, 3], [3, 2], [4, 2], [2, 4], [4, 3]] as [number, number][])
    const parts: { size: number; n: number }[] = []
    for (let s = 1; s <= Math.min(cols, rows); s++) parts.push({ size: s, n: (cols - s + 1) * (rows - s + 1) })
    const total = parts.reduce((t, p) => t + p.n, 0)
    return numeric(rng, { ...base, instruction: A.squares, figure: [geo('q', cols, rows, pick(rng, COLORS))], methods: [S.countSquares(parts), S.countSquaresRow(cols, rows)] }, total)
  }
  if (kind === 'rects') {
    const [cols, rows] = pick(rng, [[2, 2], [3, 2], [2, 3]] as [number, number][])
    const h = (cols * (cols + 1)) / 2
    const v = (rows * (rows + 1)) / 2
    return numeric(rng, { ...base, instruction: A.rects, figure: [geo('q', cols, rows, pick(rng, COLORS))], methods: [S.countRectSizes(cols, rows), S.countRectTimes(cols, rows, h, v)] }, h * v)
  }
  const parts = d === 1 ? pick(rng, [2, 2, 3]) : d === 2 ? pick(rng, [3, 3, 4]) : pick(rng, [4, 4, 5])
  const total = (parts * (parts + 1)) / 2
  const what = kind === 'fan' ? 'hình tam giác' : 'hình chữ nhật'
  const rows = Array.from({ length: parts }, (_, i) => ({ size: PART_NAMES[i], n: parts - i }))
  const color = pick(rng, COLORS)
  const figure = kind === 'fan' ? geo('f', parts - 1, int(rng, 4, 6) * 10, cuts(rng, parts), color) : geo('k', parts, pick(rng, ['h', 'v']), cuts(rng, parts), color)
  return numeric(
    rng,
    { ...base, instruction: kind === 'fan' ? A.triangles : A.rects, figure: [figure], methods: [S.countBySize(rows, 'hình'), S.countTrick(parts, what, kind === 'fan')] },
    total,
  )
}

// ---------- Bài tư duy: Vương Quốc Hình ----------
const blank = (before: string, answer: number, after?: string): BuildStep => ({ before, answer: String(answer), ...(after ? { after } : {}) })
const K = G.step
const sx = (a: number, op: string, b: number) => `${fmt(a)} ${op} ${fmt(b)} = `
const kingdom = (type: QuestionType, d: Difficulty, equation: Token[], figure: string[], context?: string[]): Base => ({ skill, type, d, equation, figure, context })

interface Plan {
  figure: string[]
  equation: Token[]
  context?: string[]
  steps: BuildStep[]
  answer: number
  /** Các dòng tính toán (để làm bài tìm bước sai): a op b = c, c phụ thuộc dòng trước. */
  calc: { lead: string; a: number | 'prev' | 'prev2'; op: '+' | '−' | '×' | '÷'; b: number | 'prev' | 'prev2' }[]
  alts: Method[]
  good: Omit<Good, 'method' | 'build'>
  wrong: { text: string; why: string }[]
}

function triPlan(rng: Rng, lo: number, hi: number): Plan | null {
  const t = triSides(rng, lo, hi)
  if (!t) return null
  const [a, b, c] = t
  const u = 'cm'
  return {
    figure: [triTok(a, b, c, u)],
    equation: eqP(u),
    steps: [blank(K.sum + sx(a, '+', b), a + b), blank(K.sum + sx(a + b, '+', c), a + b + c)],
    answer: a + b + c,
    calc: [
      { lead: K.sum, a, op: '+', b },
      { lead: K.sum, a: 'prev', op: '+', b: c },
    ],
    alts: [renamed(S.sumSides([c, a, b], u), 'Cộng theo thứ tự khác')],
    good: { text: G.strat.addAll, why: G.why.addAll },
    wrong: [
      { text: G.strat.mulTwo, why: G.why.mulTwo },
      { text: G.strat.twoSides, why: G.why.twoSides },
      { text: G.strat.countSides, why: G.why.countSides },
    ],
  }
}

function rectSumPlan(rng: Rng): Plan {
  const a = int(rng, 3, 9)
  const b = int(rng, 2, a - 1)
  const u = 'cm'
  return {
    figure: [rectTok(a, b, len(a, u), len(b, u), len(a, u), len(b, u))],
    equation: eqP(u),
    steps: [blank(K.sum + sx(a, '+', b), a + b), blank(K.sum + sx(a + b, '+', a), 2 * a + b), blank(K.sum + sx(2 * a + b, '+', b), 2 * (a + b))],
    answer: 2 * (a + b),
    calc: [
      { lead: K.sum, a, op: '+', b },
      { lead: K.sum, a: 'prev', op: '+', b: a },
      { lead: K.sum, a: 'prev', op: '+', b },
    ],
    alts: [S.rectLW(a, b, u)],
    good: { text: G.strat.addAll, why: G.why.addAll },
    wrong: [
      { text: G.strat.mulTwo, why: G.why.mulTwo },
      { text: G.strat.twoSides, why: G.why.twoSides },
      { text: G.strat.countSides, why: G.why.countSides },
    ],
  }
}

function rectLWPlan(rng: Rng, each: boolean): Plan {
  const a = int(rng, 5, 15)
  const b = int(rng, 2, Math.min(10, a - 1))
  const u = 'cm'
  const base = { figure: [rectTok(a, b, len(a, u), len(b, u))], equation: eqP(u), answer: 2 * (a + b) }
  const wrong = [
    { text: G.strat.mulLW, why: G.why.mulLW },
    { text: G.strat.lenTimes4, why: G.why.lenTimes4 },
    { text: G.strat.lenPlus2, why: G.why.lenPlus2 },
  ]
  if (each) {
    return {
      ...base,
      steps: [blank(K.twoL + sx(a, '×', 2), 2 * a), blank(K.twoW + sx(b, '×', 2), 2 * b), blank(K.total + sx(2 * a, '+', 2 * b), 2 * (a + b))],
      calc: [
        { lead: K.twoL, a, op: '×', b: 2 },
        { lead: K.twoW, a: b, op: '×', b: 2 },
        { lead: K.total, a: 'prev2', op: '+', b: 'prev' },
      ],
      alts: [S.rectLW(a, b, u)],
      good: { text: G.strat.addLW, why: G.why.addLW },
      wrong,
    }
  }
  return {
    ...base,
    steps: [blank(K.addLW + sx(a, '+', b), a + b), blank(K.double + sx(a + b, '×', 2), 2 * (a + b))],
    calc: [
      { lead: K.addLW, a, op: '+', b },
      { lead: K.double, a: 'prev', op: '×', b: 2 },
    ],
    alts: [S.rectEach(a, b, u)],
    good: { text: G.strat.addLW, why: G.why.addLW },
    wrong,
  }
}

function lPlan(rng: Rng, split: boolean): Plan | null {
  const l = lShape(rng)
  if (!l) return null
  const [W0, H0, cw, ch] = l
  const u = 'cm'
  const a1 = (W0 - cw) * H0
  const a2 = cw * (H0 - ch)
  const wrong = [
    { text: G.strat.addAllL, why: G.why.addAllL },
    { text: G.strat.longest, why: G.why.longest },
    { text: G.strat.countSides, why: G.why.countSides },
  ]
  const base = { figure: [lTok(W0, H0, cw, ch, false, u)], equation: eqA(u), answer: a1 + a2, wrong }
  if (split) {
    return {
      ...base,
      steps: [blank(K.part1 + sx(W0 - cw, '×', H0), a1), blank(K.part2 + sx(cw, '×', H0 - ch), a2), blank(K.total + sx(a1, '+', a2), a1 + a2)],
      calc: [
        { lead: K.part1, a: W0 - cw, op: '×', b: H0 },
        { lead: K.part2, a: cw, op: '×', b: H0 - ch },
        { lead: K.total, a: 'prev2', op: '+', b: 'prev' },
      ],
      alts: [S.lBig(W0, H0, cw, ch, u)],
      good: { text: G.strat.split, why: G.why.split },
    }
  }
  return {
    ...base,
    steps: [blank(K.big + sx(W0, '×', H0), W0 * H0), blank(K.cut + sx(cw, '×', ch), cw * ch), blank(K.minus + sx(W0 * H0, '−', cw * ch), a1 + a2)],
    calc: [
      { lead: K.big, a: W0, op: '×', b: H0 },
      { lead: K.cut, a: cw, op: '×', b: ch },
      { lead: K.minus, a: 'prev2', op: '−', b: 'prev' },
    ],
    alts: [S.lSplit(W0, H0, cw, ch, u)],
    good: { text: G.strat.bigMinus, why: G.why.bigMinus },
  }
}

function backPlan(rng: Rng): Plan {
  const a = int(rng, 6, 18)
  const b = int(rng, 2, a - 2)
  const p = 2 * (a + b)
  const u = 'cm'
  return {
    figure: [rectTok(a, b, len(a, u), '?')],
    equation: [W.width, '=', BLANK, u],
    context: [G.context.perimeterIs(p, u)],
    steps: [blank(K.half + sx(p, '÷', 2), a + b), blank(K.width + sx(a + b, '−', a), b)],
    answer: b,
    calc: [
      { lead: K.half, a: p, op: '÷', b: 2 },
      { lead: K.width, a: 'prev', op: '−', b: a },
    ],
    alts: [S.minusTwoLengths(p, a, u)],
    good: { text: G.strat.halfP, why: G.why.halfP },
    wrong: [
      { text: G.strat.pMinusL, why: G.why.pMinusL },
      { text: G.strat.pDiv4, why: G.why.pDiv4 },
      { text: G.strat.mulLW, why: G.why.mulLW },
    ],
  }
}

function plan(rng: Rng, d: Difficulty, forBug = false): Plan | null {
  if (d === 1) return forBug || chance(rng, 0.5) ? rectSumPlan(rng) : triPlan(rng, 2, 9)
  if (d === 2) return rectLWPlan(rng, forBug ? true : chance(rng, 0.3))
  return chance(rng, 0.6) ? lPlan(rng, chance(rng, 0.5)) : backPlan(rng)
}

export const strategyKingdom: Generator = (rng, d) => {
  const p = d === 2 ? rectLWPlan(rng, false) : plan(rng, d)
  if (!p) return null
  const good: Good = { ...p.good, method: S.stepByStep(filled(p.steps)), build: p.steps }
  return strategyQ(rng, kingdom('strategy_kingdom', d, p.equation, p.figure, p.context), good, p.wrong, p.answer, H.strategy)
}

export const buildKingdom: Generator = (rng, d) => {
  const p = plan(rng, d)
  if (!p) return null
  return buildQ(rng, kingdom('build_kingdom', d, p.equation, p.figure, p.context), S.stepByStep(filled(p.steps)), p.alts, p.answer, p.steps)
}

export const betterKingdom: Generator = (rng, d) => {
  if (chance(rng, d === 1 ? 0.4 : 0.5)) {
    const w = d === 1 ? int(rng, 2, 3) : d === 2 ? int(rng, 3, 6) : int(rng, 4, 9)
    const h = d === 1 ? 5 : d === 2 ? int(rng, 5, 6) : int(rng, 6, 8)
    const slow: Method = { title: 'Cộng từng hàng', steps: [`Mỗi hàng ${fmt(w)} ô, cộng ${fmt(h)} hàng:`, Array.from({ length: h }, (_, i) => fmt(w * (i + 1))).join(' → ')] }
    return betterQ(rng, kingdom('better_kingdom', d, [BLANK, W.cell], [geo('g', w, h)]), slow, S.gridTimes(w, h), h - 1)
  }
  const n = d === 1 ? int(rng, 5, 6) : d === 2 ? int(rng, 5, 6) : int(rng, 6, 8)
  const a = d === 1 ? int(rng, 2, 5) : d === 2 ? int(rng, 4, 9) : int(rng, 7, Math.min(15, Math.floor(120 / n)))
  const u = 'cm'
  return betterQ(rng, kingdom('better_kingdom', d, eqP(u), [geo('n', n, len(a, u))], [G.context.equalSides(n, a, u)]), S.repeatAdd(n, a), S.equalTimes(n, a, u), n - 1)
}

const apply = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b)

export const bugKingdom: Generator = (rng, d) => {
  const p = plan(rng, d, true)
  if (!p) return null
  const err = int(rng, 0, p.calc.length - 1)
  const results: number[] = []
  const lines: Line[] = []
  p.calc.forEach((c, i) => {
    // Kết quả các dòng trước (dòng sai thì dòng sau dùng luôn kết quả sai, như bạn đã làm).
    const ref = (x: number | 'prev' | 'prev2') => (x === 'prev' ? results[i - 1] : x === 'prev2' ? results[i - 2] : x)
    const a = ref(c.a)
    const b = ref(c.b)
    const right = apply(a, c.op, b)
    const shown = i === err ? nudge(rng, right, c.op === '×' ? [1, -1, 2, 10, -10] : [1, -1, 2, -2], 1, 200) ?? right + 1 : right
    results.push(shown)
    lines.push({ text: `${c.lead}${fmt(a)} ${c.op} ${fmt(b)} = ${fmt(shown)}`, right: i === err ? fmt(right) : undefined })
  })
  return bugQ(rng, kingdom('bug_kingdom', d, p.equation, p.figure, p.context), lines, S.stepByStep(filled(p.steps)))
}

