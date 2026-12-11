// Bộ máy tiến độ: theo dõi thành thạo từng dạng bài và điều chỉnh độ khó.
// Thuật toán đơn giản dựa trên tỷ lệ đúng, số lần thử và thời gian — không dùng AI.
import { QUESTION_TYPES, TYPE_SKILL } from '../math'
import type { Difficulty, QuestionType, Rng, Skill } from '../math/types'
import type { SaveData, TypeStats } from '../game/save'
import type { Stage } from '../game/zones'

export const START_RATING = 50

/** Kết quả một câu hỏi trong màn chơi. */
export interface AnswerRecord {
  type: QuestionType
  difficulty: Difficulty
  /** 1 = đúng ngay lần đầu, 2 = đúng lần thứ hai, 0 = chưa đúng (đã xem đáp án). */
  outcome: 0 | 1 | 2
  timeMs: number
  xp: number
}

/** Thời gian "nhanh" cho mỗi câu (ms) — được cộng thêm điểm thành thạo. */
const FAST_MS = 8000

export function updateTypeStats(prev: TypeStats | undefined, a: AnswerRecord): TypeStats {
  const s: TypeStats = prev ? { ...prev } : { attempts: 0, firstTry: 0, correct: 0, rating: START_RATING, totalTimeMs: 0 }
  s.attempts += 1
  s.totalTimeMs += a.timeMs
  // Câu khó hơn đúng thì được nhiều điểm hơn, câu dễ sai thì bị trừ nhiều hơn.
  if (a.outcome === 1) {
    s.firstTry += 1
    s.correct += 1
    s.rating += 4 + a.difficulty * 2 + (a.timeMs < FAST_MS ? 2 : 0)
  } else if (a.outcome === 2) {
    s.correct += 1
    s.rating -= 2
  } else {
    s.rating -= 10 - a.difficulty * 2
  }
  s.rating = Math.max(0, Math.min(100, s.rating))
  return s
}

export function rating(save: SaveData, type: QuestionType): number {
  return save.typeStats[type]?.rating ?? START_RATING
}

/** Mức thành thạo 0–3 (Mới bắt đầu → Thành thạo). */
export function masteryLevel(r: number): 0 | 1 | 2 | 3 {
  if (r < 40) return 0
  if (r < 60) return 1
  if (r < 80) return 2
  return 3
}

export function skillRating(save: SaveData, skill: Skill): number | null {
  const rs = QUESTION_TYPES.filter((t) => TYPE_SKILL[t] === skill && save.typeStats[t]).map((t) => rating(save, t))
  if (rs.length === 0) return null
  return rs.reduce((a, b) => a + b, 0) / rs.length
}

/** Dạng bài yếu nhất đã luyện (để gợi ý ôn tập). */
export function weakestType(save: SaveData, candidates: QuestionType[] = QUESTION_TYPES): QuestionType | null {
  let best: QuestionType | null = null
  let min = Infinity
  for (const t of candidates) {
    const s = save.typeStats[t]
    if (!s || s.attempts < 3) continue
    if (s.rating < min) {
      min = s.rating
      best = t
    }
  }
  return min < 50 ? best : null
}

function clampD(n: number, lo: number, hi: number): Difficulty {
  return Math.max(lo, Math.min(hi, n)) as Difficulty
}

/** Độ lệch độ khó theo thành thạo của trẻ với dạng bài. */
export function skillOffset(save: SaveData, type: QuestionType): number {
  const s = save.typeStats[type]
  if (!s || s.attempts < 4) return 0
  if (s.rating >= 75) return 1
  if (s.rating <= 35) return -1
  return 0
}

/** Câu này có phải bài tư duy giải toán không (chỉ trong màn thường). */
export function isThinkingSlot(stage: Stage, index: number): boolean {
  return stage.kind === 'normal' && !!stage.thinking?.length && (index % 5 === 1 || index % 5 === 3)
}

export interface Pick {
  type: QuestionType
  difficulty: Difficulty
  review: boolean
}

/**
 * Chọn dạng bài và độ khó cho câu tiếp theo trong màn.
 * - Tăng dần độ khó trong màn.
 * - Đúng liên tiếp → khó hơn; sai nhiều → dễ hơn.
 * - Màn nhiều dạng: dạng yếu xuất hiện thường xuyên hơn.
 * - Màn thường: chèn một câu ôn tập dạng yếu (nếu có) ở gần cuối.
 * - Màn thường: xen kẽ bài tư duy giải toán (khoảng 40% số câu).
 */
export function pickNext(stage: Stage, index: number, history: AnswerRecord[], save: SaveData, rng: Rng, total = stage.questions): Pick {
  // Câu ôn tập
  if (stage.kind === 'normal' && stage.types.length === 1 && index === total - 2) {
    const practiced = Object.keys(save.typeStats) as QuestionType[]
    const sameSkill = practiced.filter((t) => TYPE_SKILL[t] === TYPE_SKILL[stage.types[0]] && t !== stage.types[0])
    const weak = weakestType(save, sameSkill)
    if (weak) {
      return { type: weak, difficulty: clampD(stage.difficulty - 1 + skillOffset(save, weak), 1, 3), review: true }
    }
  }

  // Bài tư duy giải toán: khoảng 2 trong 5 câu (câu thứ 2 và thứ 4 của mỗi nhóm 5 câu).
  if (isThinkingSlot(stage, index)) {
    const slot = Math.floor(index / 5) * 2 + (index % 5 === 1 ? 0 : 1)
    const list = stage.thinking!
    const type = list[(stage.order * 2 + slot) % list.length]
    const base = stage.difficulty
    let d = base + skillOffset(save, type)
    const last = history[history.length - 1]
    if (last && last.outcome === 0) d -= 1
    return { type, difficulty: clampD(d, Math.max(1, base - 1), Math.min(3, base + 1)), review: false }
  }

  let type: QuestionType
  if (stage.types.length === 1) {
    type = stage.types[0]
  } else {
    // Trọng số: dạng yếu được chọn nhiều hơn; tránh lặp lại dạng vừa ra.
    const last = history[history.length - 1]?.type
    const weights = stage.types.map((t) => {
      const w = 1 + (100 - rating(save, t)) / 50
      return t === last ? w * 0.4 : w
    })
    const sum = weights.reduce((a, b) => a + b, 0)
    let r = rng() * sum
    type = stage.types[stage.types.length - 1]
    for (let i = 0; i < stage.types.length; i++) {
      r -= weights[i]
      if (r <= 0) {
        type = stage.types[i]
        break
      }
    }
  }

  const base = stage.difficulty
  let d = base + skillOffset(save, type)
  // Đường cong trong màn: câu đầu dễ hơn, phần cuối khó hơn.
  if (index === 0 && stage.kind === 'normal') d -= 1
  if (index >= Math.ceil(total * 0.6)) d += 1
  // Phản ứng theo kết quả gần nhất trong màn.
  const recent = history.slice(-2)
  if (recent.length === 2 && recent.every((a) => a.outcome === 1)) d += 1
  if (recent.length === 2 && recent.every((a) => a.outcome !== 1)) d -= 1
  if (recent.length >= 1 && recent[recent.length - 1].outcome === 0) d -= 1
  return { type, difficulty: clampD(d, Math.max(1, base - 1), Math.min(3, base + 1)), review: false }
}

