// Bộ máy trò chơi: tính sao, XP, cập nhật tiến độ sau mỗi màn.
import { TYPE_SKILL } from '../math'
import { updateTypeStats, type AnswerRecord } from '../progress/adaptive'
import { awardBadges } from './badges'
import { levelInfo } from './levels'
import { localDate, type SaveData } from './save'
import { getStage, getZone, type ZoneId } from './zones'

export const COMPLETION_XP = { normal: 20, boss: 50 }
export const TIME_BONUS_XP = 30
export const STAR2_ACCURACY = 0.8

/** XP cho một câu: đúng lần đầu đủ điểm, lần hai nửa điểm, chưa đúng vẫn được 2 XP. */
export function answerXp(baseXp: number, outcome: 0 | 1 | 2): number {
  return outcome === 1 ? baseXp : outcome === 2 ? Math.ceil(baseXp / 2) : 2
}

export interface LevelResult {
  stageId: string
  answers: AnswerRecord[]
  /** Số câu trẻ đã mở "Thử cách khác". */
  altViews: number
  /** Boss: hạ Boss trong thời gian thưởng. */
  withinTime?: boolean
}

export interface LevelOutcome {
  stageId: string
  stars: number
  /** [hoàn thành, độ chính xác, thử thách tư duy] */
  starFlags: [boolean, boolean, boolean]
  previousStars: number
  correctFirst: number
  total: number
  xp: { answers: number; completion: number; timeBonus: number; total: number }
  levelBefore: number
  levelAfter: number
  newBadges: string[]
  isBoss: boolean
  withinTime?: boolean
}

export function computeStars(r: LevelResult): [boolean, boolean, boolean] {
  const total = r.answers.length
  const first = r.answers.filter((a) => a.outcome === 1).length
  return [true, total > 0 && first / total >= STAR2_ACCURACY, r.altViews > 0]
}

function yesterday(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return localDate(new Date(y, m - 1, d - 1))
}

/** Cập nhật chuỗi ngày luyện tập. Nghỉ thì bắt đầu lại, không phạt. */
export function touchStreak(save: SaveData, now = new Date()): void {
  const today = localDate(now)
  const s = save.streak
  if (s.lastDate === today) return
  s.current = s.lastDate === yesterday(today) ? s.current + 1 : 1
  s.best = Math.max(s.best, s.current)
  s.lastDate = today
}

/** Áp dụng kết quả một màn vào dữ liệu người chơi (trả về bản sao mới). */
export function applyLevelResult(prev: SaveData, r: LevelResult, now = new Date()): { save: SaveData; outcome: LevelOutcome } {
  const save: SaveData = structuredClone(prev)
  const stage = getStage(r.stageId)
  const isBoss = stage.kind === 'boss'
  const flags = computeStars(r)
  const stars = flags.filter(Boolean).length
  const record = save.stages[stage.id] ?? { stars: 0, completed: false, plays: 0, bestAccuracy: 0 }
  const previousStars = record.stars

  const answersXp = r.answers.reduce((s, a) => s + a.xp, 0)
  const completion = record.completed ? Math.round(COMPLETION_XP[stage.kind] / 2) : COMPLETION_XP[stage.kind]
  const timeBonus = isBoss && r.withinTime ? TIME_BONUS_XP : 0
  const xpTotal = answersXp + completion + timeBonus
  const levelBefore = levelInfo(save.xp).level

  // Thống kê theo dạng bài và bộ đếm huy hiệu
  for (const a of r.answers) {
    save.typeStats[a.type] = updateTypeStats(save.typeStats[a.type], a)
    save.counters.questionsAnswered += 1
    if (TYPE_SKILL[a.type] === 'addsub') save.counters.addsubStreak = a.outcome === 1 ? save.counters.addsubStreak + 1 : 0
  }
  const correctFirst = r.answers.filter((a) => a.outcome === 1).length
  const perfect = r.answers.length > 0 && correctFirst === r.answers.length
  save.counters.perfectLevels = perfect ? save.counters.perfectLevels + 1 : 0
  save.counters.altViews += r.altViews
  if (isBoss) save.counters.bossesDefeated += 1

  const accuracy = r.answers.length ? correctFirst / r.answers.length : 0
  save.stages[stage.id] = {
    stars: Math.max(record.stars, stars),
    completed: true,
    plays: record.plays + 1,
    bestAccuracy: Math.max(record.bestAccuracy, accuracy),
  }
  save.xp += xpTotal
  touchStreak(save, now)
  save.history = [
    { date: now.toISOString(), stageId: stage.id, stars, correct: correctFirst, total: r.answers.length, xp: xpTotal },
    ...save.history,
  ].slice(0, 30)

  const newBadges = awardBadges(save, now)

  return {
    save,
    outcome: {
      stageId: stage.id,
      stars,
      starFlags: flags,
      previousStars,
      correctFirst,
      total: r.answers.length,
      xp: { answers: answersXp, completion, timeBonus, total: xpTotal },
      levelBefore,
      levelAfter: levelInfo(save.xp).level,
      newBadges,
      isBoss,
      withinTime: r.withinTime,
    },
  }
}

/** Màn có được mở không: màn đầu luôn mở, các màn sau cần hoàn thành màn trước. */
export function isStageUnlocked(save: SaveData, stageId: string): boolean {
  const stage = getStage(stageId)
  if (stage.order === 0) return true
  const prevId = getZone(stage.zone).stages[stage.order - 1].id
  return !!save.stages[prevId]?.completed
}

export function zoneStars(save: SaveData, zone: ZoneId): [number, number] {
  const stages = getZone(zone).stages
  return [stages.reduce((s, st) => s + (save.stages[st.id]?.stars ?? 0), 0), stages.length * 3]
}

export function totalStars(save: SaveData): number {
  return Object.values(save.stages).reduce((s, r) => s + r.stars, 0)
}
