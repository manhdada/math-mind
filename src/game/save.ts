// Cấu trúc dữ liệu tiến độ được lưu trên thiết bị.
import type { QuestionType } from '../math/types'

export const SAVE_VERSION = 1

export interface StageRecord {
  stars: number
  completed: boolean
  plays: number
  /** Tỷ lệ đúng ngay lần đầu tốt nhất (0–1). */
  bestAccuracy: number
}

export interface TypeStats {
  attempts: number
  firstTry: number
  correct: number
  /** Điểm thành thạo 0–100, bắt đầu từ 50. */
  rating: number
  totalTimeMs: number
}

export interface HistoryEntry {
  date: string
  stageId: string
  stars: number
  correct: number
  total: number
  xp: number
}

export interface SaveData {
  version: number
  name: string
  createdAt: string
  xp: number
  stages: Record<string, StageRecord>
  typeStats: Partial<Record<QuestionType, TypeStats>>
  badges: Record<string, string>
  counters: {
    /** Số bài cộng trừ đúng ngay lần đầu liên tiếp. */
    addsubStreak: number
    /** Số lần xem cách giải khác. */
    altViews: number
    /** Số màn liên tiếp không sai câu nào. */
    perfectLevels: number
    bossesDefeated: number
    questionsAnswered: number
  }
  streak: { current: number; best: number; lastDate: string | null }
  history: HistoryEntry[]
}

export function createSave(name: string, now = new Date()): SaveData {
  return {
    version: SAVE_VERSION,
    name,
    createdAt: now.toISOString(),
    xp: 0,
    stages: {},
    typeStats: {},
    badges: {},
    counters: { addsubStreak: 0, altViews: 0, perfectLevels: 0, bossesDefeated: 0, questionsAnswered: 0 },
    streak: { current: 0, best: 0, lastDate: null },
    history: [],
  }
}

/** Ngày theo giờ địa phương dạng YYYY-MM-DD. */
export function localDate(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
