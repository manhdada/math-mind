import { describe, expect, it } from 'vitest'
import { awardBadges } from '../badges'
import { levelInfo } from '../levels'
import { applyLevelResult, isStageUnlocked, touchStreak, type LevelResult } from '../rewards'
import { createSave } from '../save'
import { getZone, ZONES } from '../zones'
import { pickNext, updateTypeStats, type AnswerRecord } from '../../progress/adaptive'
import { createRng } from '../../math/rng'
import { THINKING_TYPES, TYPE_SKILL } from '../../math'
import { loadSave, migrate, writeSave, type KeyValueStore } from '../../storage/storage'

const ans = (outcome: 0 | 1 | 2, type: AnswerRecord['type'] = 'add_sub_20'): AnswerRecord => ({ type, difficulty: 1, outcome, timeMs: 5000, xp: 10 })
const result = (stageId: string, outcomes: (0 | 1 | 2)[], altViews = 0, extra: Partial<LevelResult> = {}): LevelResult => ({
  stageId,
  answers: outcomes.map((o) => ans(o)),
  altViews,
  ...extra,
})

describe('Thế giới trò chơi', () => {
  it('có 2 khu vực mở, 2 khóa, 1 sắp ra mắt', () => {
    expect(ZONES.filter((z) => z.status === 'open').map((z) => z.id)).toEqual(['village', 'forest', 'castle', 'kingdom'])
    expect(ZONES.filter((z) => z.status === 'locked')).toHaveLength(1)
    expect(ZONES.filter((z) => z.status === 'soon')).toHaveLength(1)
  })
  it('mỗi khu vực mở có 10 màn thường và Boss sau màn 5 và 10', () => {
    for (const id of ['village', 'forest'] as const) {
      const st = getZone(id).stages
      expect(st.filter((s) => s.kind === 'normal')).toHaveLength(10)
      expect(st[5].kind).toBe('boss')
      expect(st[11].kind).toBe('boss')
      for (const s of st) if (s.kind === 'normal') expect(s.questions).toBeGreaterThanOrEqual(5)
      for (const s of st) if (s.kind === 'normal') expect(s.questions).toBeLessThanOrEqual(8)
    }
  })
})

describe('Sao, XP và mở khóa', () => {
  it('1 sao khi hoàn thành, 2 sao khi đúng ≥80%, 3 sao khi xem cách khác', () => {
    const s = createSave('Bé')
    expect(applyLevelResult(s, result('village-1', [1, 0, 0, 1, 1])).outcome.stars).toBe(1)
    expect(applyLevelResult(s, result('village-1', [1, 1, 1, 1, 2])).outcome.stars).toBe(2)
    expect(applyLevelResult(s, result('village-1', [1, 1, 1, 1, 1], 1)).outcome.stars).toBe(3)
  })
  it('giữ số sao cao nhất và mở màn tiếp theo', () => {
    let s = createSave('Bé')
    expect(isStageUnlocked(s, 'village-2')).toBe(false)
    s = applyLevelResult(s, result('village-1', [1, 1, 1, 1, 1], 1)).save
    s = applyLevelResult(s, result('village-1', [0, 0, 0, 0, 0])).save
    expect(s.stages['village-1'].stars).toBe(3)
    expect(isStageUnlocked(s, 'village-2')).toBe(true)
  })
  it('Boss: thưởng tốc độ chỉ khi trong thời gian', () => {
    const s = createSave('Bé')
    const fast = applyLevelResult(s, result('village-boss1', [1, 1], 0, { withinTime: true })).outcome
    const slow = applyLevelResult(s, result('village-boss1', [1, 1], 0, { withinTime: false })).outcome
    expect(fast.xp.timeBonus).toBe(30)
    expect(slow.xp.timeBonus).toBe(0)
    expect(fast.newBadges).toContain('boss_hunter')
  })
  it('cấp độ tăng theo XP', () => {
    expect(levelInfo(0).level).toBe(1)
    expect(levelInfo(100).level).toBe(2)
    expect(levelInfo(299).level).toBe(2)
    expect(levelInfo(300).level).toBe(3)
  })
})

describe('Huy hiệu và chuỗi ngày', () => {
  it('Nhà tính nhẩm sau 10 bài cộng trừ đúng liên tiếp', () => {
    let s = createSave('Bé')
    s = applyLevelResult(s, result('village-1', [1, 1, 1, 1, 1])).save
    expect(s.badges.mental_math).toBeUndefined()
    s = applyLevelResult(s, result('village-2', [1, 1, 1, 1, 1])).save
    expect(s.badges.mental_math).toBeDefined()
  })
  it('Tư duy linh hoạt sau 10 lần xem cách khác', () => {
    const s = createSave('Bé')
    s.counters.altViews = 10
    expect(awardBadges(s)).toContain('flexible_mind')
  })
  it('chuỗi ngày tăng khi chơi ngày liên tiếp, bắt đầu lại khi nghỉ', () => {
    const s = createSave('Bé')
    touchStreak(s, new Date(2026, 11, 1))
    touchStreak(s, new Date(2026, 11, 1))
    touchStreak(s, new Date(2026, 11, 2))
    touchStreak(s, new Date(2026, 11, 3))
    expect(s.streak.current).toBe(3)
    expect(awardBadges(s)).toContain('streak_3')
    touchStreak(s, new Date(2026, 11, 6))
    expect(s.streak.current).toBe(1)
    expect(s.streak.best).toBe(3)
  })
})

describe('Điều chỉnh độ khó', () => {
  it('đúng liên tiếp làm tăng điểm thành thạo, sai làm giảm', () => {
    let st = updateTypeStats(undefined, ans(1))
    expect(st.rating).toBeGreaterThan(50)
    st = updateTypeStats(st, ans(0))
    st = updateTypeStats(st, ans(0))
    expect(st.rating).toBeLessThan(50)
  })
  it('câu đúng liên tiếp → khó hơn, sai → dễ hơn', () => {
    const s = createSave('Bé')
    const stage = getZone('village').stages[2] // độ khó 2
    const rng = createRng(1)
    expect(pickNext(stage, 2, [ans(1), ans(1)], s, rng).difficulty).toBe(3)
    expect(pickNext(stage, 2, [ans(0), ans(0)], s, rng).difficulty).toBe(1)
  })
  it('trẻ thành thạo dạng bài thì bắt đầu ở mức khó hơn', () => {
    const s = createSave('Bé')
    s.typeStats.add_sub_20 = { attempts: 20, firstTry: 19, correct: 20, rating: 90, totalTimeMs: 0 }
    const stage = getZone('village').stages[2]
    expect(pickNext(stage, 2, [], s, createRng(1)).difficulty).toBe(3)
  })
  it('chèn câu ôn tập dạng yếu ở gần cuối màn', () => {
    const s = createSave('Bé')
    s.typeStats.make_target = { attempts: 10, firstTry: 2, correct: 5, rating: 20, totalTimeMs: 0 }
    const stage = getZone('village').stages[0]
    const p = pickNext(stage, stage.questions - 2, [], s, createRng(1))
    expect(p).toMatchObject({ type: 'make_target', review: true })
  })
  it('xen kẽ bài tư duy giải toán vào màn thường, không có trong trận Boss', () => {
    const s = createSave('Bé')
    for (const zone of ['village', 'forest', 'castle', 'kingdom'] as const) {
      for (const stage of getZone(zone).stages) {
        const picks = Array.from({ length: stage.questions }, (_, i) => pickNext(stage, i, [], s, createRng(i)))
        const thinking = picks.filter((p) => THINKING_TYPES.includes(p.type))
        if (stage.kind === 'boss') {
          expect(thinking).toHaveLength(0)
        } else {
          expect(thinking.length / stage.questions).toBeGreaterThanOrEqual(0.28)
          expect(thinking.length / stage.questions).toBeLessThanOrEqual(0.45)
          expect(stage.types).toContain(picks[0].type)
          for (const p of thinking) expect(TYPE_SKILL[p.type]).toBe(TYPE_SKILL[stage.types[0]])
        }
      }
    }
  })
})

describe('Lưu tiến độ', () => {
  it('ghi và đọc lại dữ liệu', () => {
    const mem = new Map<string, string>()
    const store: KeyValueStore = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) }
    const s = applyLevelResult(createSave('Bé'), result('village-1', [1, 1, 1, 1, 1])).save
    writeSave(s, store)
    expect(loadSave(store)).toEqual(s)
  })
  it('bỏ qua dữ liệu hỏng và bổ sung trường thiếu', () => {
    expect(migrate('rác')).toBeNull()
    const m = migrate({ name: 'Cũ', xp: 50 })!
    expect(m.counters.altViews).toBe(0)
    expect(m.xp).toBe(50)
  })
})
