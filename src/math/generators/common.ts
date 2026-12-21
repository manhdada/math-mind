import { vi } from '../../content/vi-content'
import { fmt } from '../format'
import { int, shuffle } from '../rng'
import {
  BLANK,
  type AnswerKind,
  type BuildStep,
  type Difficulty,
  type KeypadConfig,
  type Method,
  type Operator,
  type Question,
  type QuestionType,
  type Rng,
  type Skill,
  type Token,
} from '../types'

export const XP_BY_DIFFICULTY: Record<Difficulty, number> = { 1: 10, 2: 12, 3: 15 }

/** Sinh 4 phương án số không trùng, không âm, luôn chứa đáp án. */
export function numberOptions(rng: Rng, answer: number, step = 1): string[] {
  const candidates = new Set<number>([answer])
  const deltas = shuffle(rng, [1, -1, 2, -2, 10, -10, step, -step, step * 2])
  for (const d of deltas) {
    if (candidates.size >= 4) break
    const v = answer + d
    if (v >= 0) candidates.add(v)
  }
  let extra = 1
  while (candidates.size < 4) {
    candidates.add(answer + 2 + extra++)
  }
  return shuffle(rng, [...candidates]).map(String)
}

export function digitsKeypad(answer: number): KeypadConfig {
  return { digits: true, operators: [], comparisons: false, maxLength: Math.max(3, String(answer).length + 1) }
}

export function operatorKeypad(ops: Operator[]): KeypadConfig {
  return { digits: false, operators: ops, comparisons: false, maxLength: 1 }
}

export const compareKeypad: KeypadConfig = { digits: false, operators: [], comparisons: true, maxLength: 1 }

export const choiceKeypad: KeypadConfig = { digits: false, operators: [], comparisons: false, maxLength: 1 }

/** Chuyển các phần tử biểu thức sang Token hiển thị (số định dạng chuẩn VN). */
export function tokens(...parts: (number | string)[]): Token[] {
  return parts.map((p) => (typeof p === 'number' ? fmt(p) : p))
}

export { BLANK }

interface BuildArgs {
  skill: Skill
  type: QuestionType
  difficulty: Difficulty
  instruction?: string
  context?: string[]
  equation: Token[]
  answerKind: AnswerKind
  answer: string
  options: string[]
  keypad: KeypadConfig
  hint: string
  methods: Method[]
  layout?: 'sequence'
  build?: BuildStep[]
  panels?: Method[]
  figure?: string[]
  xpBonus?: number
}

let counter = 0

export function build(args: BuildArgs): Question {
  const key = [args.type, ...(args.figure ?? []), ...(args.context ?? []), args.equation.join(' '), ...(args.answerKind === 'choice' ? args.options : [])].join('|')
  counter = (counter + 1) % 1_000_000
  return {
    id: `${args.type}-${Date.now().toString(36)}-${counter}`,
    key,
    skill: args.skill,
    type: args.type,
    difficulty: args.difficulty,
    instruction: args.instruction ?? vi.types[args.type].instruction,
    context: args.context,
    equation: args.equation,
    answerKind: args.answerKind,
    answer: args.answer,
    options: args.options,
    keypad: args.keypad,
    hint: args.hint,
    methods: args.methods,
    xp: XP_BY_DIFFICULTY[args.difficulty] + (args.xpBonus ?? 0),
    ...(args.layout ? { layout: args.layout } : {}),
    ...(args.build ? { build: args.build } : {}),
    ...(args.panels ? { panels: args.panels } : {}),
    ...(args.figure ? { figure: args.figure } : {}),
  }
}

/** Tạo câu hỏi điền số. */
export function numeric(
  rng: Rng,
  base: Omit<BuildArgs, 'answerKind' | 'answer' | 'options' | 'keypad'>,
  answer: number,
  step = 1,
): Question {
  return build({
    ...base,
    answerKind: 'number',
    answer: String(answer),
    options: numberOptions(rng, answer, step),
    keypad: digitsKeypad(answer),
  })
}

export function m(title: string, ...steps: string[]): Method {
  return { title, steps }
}

/** Chọn phép cộng hoặc phép trừ với xác suất bằng nhau. */
export function coin(rng: Rng): boolean {
  return int(rng, 0, 1) === 1
}

export type Generator = (rng: Rng, difficulty: Difficulty) => Question | null
