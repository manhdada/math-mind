// Hệ thống huy hiệu.
import { vi } from '../content/vi-content'
import type { SaveData } from './save'
import { getZone } from './zones'

export interface BadgeDef {
  id: string
  name: string
  desc: string
  /** Màu nền huy hiệu. */
  color: string
  earned: (s: SaveData) => boolean
  /** Tiến độ hiện tại [đã đạt, mục tiêu] để hiển thị. */
  progress: (s: SaveData) => [number, number]
}

const def = (id: string, color: string, earned: BadgeDef['earned'], progress: BadgeDef['progress']): BadgeDef => ({
  id,
  ...vi.badges[id],
  color,
  earned,
  progress,
})

const completedCount = (s: SaveData) => Object.values(s.stages).filter((r) => r.completed).length
const forest3Stars = (s: SaveData) => getZone('forest').stages.filter((st) => (s.stages[st.id]?.stars ?? 0) >= 3).length
const castle3Stars = (s: SaveData) => getZone('castle').stages.filter((st) => (s.stages[st.id]?.stars ?? 0) >= 3).length
const kingdom3Stars = (s: SaveData) => getZone('kingdom').stages.filter((st) => (s.stages[st.id]?.stars ?? 0) >= 3).length

export const BADGES: BadgeDef[] = [
  def('first_steps', '#feca57', (s) => completedCount(s) >= 1, (s) => [Math.min(1, completedCount(s)), 1]),
  def('mental_math', '#ff9f43', (s) => s.counters.addsubStreak >= 10, (s) => [Math.min(10, s.counters.addsubStreak), 10]),
  def(
    'table_master',
    '#20bf6b',
    (s) => forest3Stars(s) === getZone('forest').stages.length,
    (s) => [forest3Stars(s), getZone('forest').stages.length],
  ),
  def('flexible_mind', '#a55eea', (s) => s.counters.altViews >= 10, (s) => [Math.min(10, s.counters.altViews), 10]),
  def('accuracy_warrior', '#eb3b5a', (s) => s.counters.perfectLevels >= 5, (s) => [Math.min(5, s.counters.perfectLevels), 5]),
  def('boss_hunter', '#4b7bec', (s) => s.counters.bossesDefeated >= 1, (s) => [Math.min(1, s.counters.bossesDefeated), 1]),
  def('streak_3', '#0fb9b1', (s) => s.streak.current >= 3, (s) => [Math.min(3, s.streak.current), 3]),
  def(
    'logic_detective',
    '#8854d0',
    (s) => castle3Stars(s) === getZone('castle').stages.length,
    (s) => [castle3Stars(s), getZone('castle').stages.length],
  ),
  def(
    'shape_master',
    '#e84393',
    (s) => kingdom3Stars(s) === getZone('kingdom').stages.length,
    (s) => [kingdom3Stars(s), getZone('kingdom').stages.length],
  ),
]

/** Trao các huy hiệu mới đạt được; trả về danh sách id huy hiệu mới. */
export function awardBadges(save: SaveData, now = new Date()): string[] {
  const fresh: string[] = []
  for (const b of BADGES) {
    if (!save.badges[b.id] && b.earned(save)) {
      save.badges[b.id] = now.toISOString()
      fresh.push(b.id)
    }
  }
  return fresh
}

export function getBadge(id: string): BadgeDef {
  return BADGES.find((b) => b.id === id)!
}
