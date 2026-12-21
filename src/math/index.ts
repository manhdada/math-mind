// Bộ máy toán học: đăng ký dạng bài, sinh câu hỏi, kiểm tra đáp án.
import { vi } from '../content/vi-content'
import { addSub100, addSub20, chainAdd, compareWays, makeTarget, missingNumber, roundAdjust } from './generators/addsub'
import type { Generator } from './generators/common'
import {
  angleType,
  area,
  betterKingdom,
  bugKingdom,
  buildKingdom,
  countShapes,
  countSides,
  oddShape,
  perimeter,
  shapeName,
  solidShape,
  strategyKingdom,
  symmetry,
} from './generators/geometry'
import { deriveNearby, divisionTable, inverseOp, missingFactor, spotWrong, timesTable } from './generators/muldiv'
import { alternating, growShrink, missingInSeq, nextInSeq, oddOneOut, shapePattern } from './generators/pattern'
import {
  betterCastle,
  betterForest,
  betterVillage,
  bugCastle,
  bugForest,
  bugVillage,
  buildCastle,
  buildForest,
  buildVillage,
  strategyCastle,
  strategyForest,
  strategyVillage,
} from './generators/thinking'
import { normalizeSymbol } from './format'
import type { Difficulty, Question, QuestionType, Rng, Skill } from './types'

export * from './types'
export { fmt } from './format'

export const GENERATORS: Record<QuestionType, Generator> = {
  add_sub_20: addSub20,
  add_sub_100: addSub100,
  make_target: makeTarget,
  chain_add: chainAdd,
  round_adjust: roundAdjust,
  missing_number: missingNumber,
  compare_ways: compareWays,
  times_table: timesTable,
  division_table: divisionTable,
  missing_factor: missingFactor,
  inverse_op: inverseOp,
  spot_wrong: spotWrong,
  derive_nearby: deriveNearby,
  next_in_seq: nextInSeq,
  missing_in_seq: missingInSeq,
  grow_shrink: growShrink,
  alternating,
  shape_pattern: shapePattern,
  odd_one_out: oddOneOut,
  strategy_village: strategyVillage,
  build_village: buildVillage,
  better_village: betterVillage,
  bug_village: bugVillage,
  strategy_forest: strategyForest,
  build_forest: buildForest,
  better_forest: betterForest,
  bug_forest: bugForest,
  strategy_castle: strategyCastle,
  build_castle: buildCastle,
  better_castle: betterCastle,
  bug_castle: bugCastle,
  shape_name: shapeName,
  count_sides: countSides,
  angle_type: angleType,
  perimeter,
  symmetry,
  solid_shape: solidShape,
  area,
  odd_shape: oddShape,
  count_shapes: countShapes,
  strategy_kingdom: strategyKingdom,
  build_kingdom: buildKingdom,
  better_kingdom: betterKingdom,
  bug_kingdom: bugKingdom,
}

export const QUESTION_TYPES = Object.keys(GENERATORS) as QuestionType[]

export const TYPE_SKILL: Record<QuestionType, Skill> = {
  add_sub_20: 'addsub',
  add_sub_100: 'addsub',
  make_target: 'addsub',
  chain_add: 'addsub',
  round_adjust: 'addsub',
  missing_number: 'addsub',
  compare_ways: 'addsub',
  times_table: 'muldiv',
  division_table: 'muldiv',
  missing_factor: 'muldiv',
  inverse_op: 'muldiv',
  spot_wrong: 'muldiv',
  derive_nearby: 'muldiv',
  next_in_seq: 'pattern',
  missing_in_seq: 'pattern',
  grow_shrink: 'pattern',
  alternating: 'pattern',
  shape_pattern: 'pattern',
  odd_one_out: 'pattern',
  strategy_village: 'addsub',
  build_village: 'addsub',
  better_village: 'addsub',
  bug_village: 'addsub',
  strategy_forest: 'muldiv',
  build_forest: 'muldiv',
  better_forest: 'muldiv',
  bug_forest: 'muldiv',
  strategy_castle: 'pattern',
  build_castle: 'pattern',
  better_castle: 'pattern',
  bug_castle: 'pattern',
  shape_name: 'geometry',
  count_sides: 'geometry',
  angle_type: 'geometry',
  perimeter: 'geometry',
  symmetry: 'geometry',
  solid_shape: 'geometry',
  area: 'geometry',
  odd_shape: 'geometry',
  count_shapes: 'geometry',
  strategy_kingdom: 'geometry',
  build_kingdom: 'geometry',
  better_kingdom: 'geometry',
  bug_kingdom: 'geometry',
}

/** Các dạng bài tư duy giải toán (xen kẽ trong màn chơi thường). */
export const THINKING_TYPES: QuestionType[] = [
  'strategy_village',
  'build_village',
  'better_village',
  'bug_village',
  'strategy_forest',
  'build_forest',
  'better_forest',
  'bug_forest',
  'strategy_castle',
  'build_castle',
  'better_castle',
  'bug_castle',
  'strategy_kingdom',
  'build_kingdom',
  'better_kingdom',
  'bug_kingdom',
]

export function typeName(type: QuestionType): string {
  return vi.types[type].name
}

/**
 * Sinh một câu hỏi. `avoid` chứa chữ ký các câu đã ra trong phiên để hạn chế lặp lại.
 */
export function generateQuestion(type: QuestionType, difficulty: Difficulty, rng: Rng, avoid?: Set<string>): Question {
  const gen = GENERATORS[type]
  let fallback: Question | null = null
  for (let i = 0; i < 60; i++) {
    const q = gen(rng, difficulty)
    if (!q) continue
    if (!avoid || !avoid.has(q.key)) return q
    fallback ??= q
  }
  if (fallback) return fallback
  throw new Error(`Không sinh được câu hỏi cho dạng ${type}`)
}

/** Chuẩn hóa câu trả lời của trẻ để so sánh với đáp án. */
export function normalizeAnswer(q: Question, input: string): string {
  const raw = input.trim()
  if (q.answerKind === 'number') {
    if (!/^\d+$/.test(raw)) return raw
    return String(parseInt(raw, 10))
  }
  if (q.answerKind === 'operator' || q.answerKind === 'compare') {
    return normalizeSymbol(raw) ?? raw
  }
  return raw
}

export function checkAnswer(q: Question, input: string): boolean {
  return normalizeAnswer(q, input) === q.answer
}
