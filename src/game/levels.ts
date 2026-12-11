// Cấp độ nhân vật theo XP: cấp L cần tổng 50 × L × (L − 1) XP.
export function xpForLevel(level: number): number {
  return 50 * level * (level - 1)
}

export interface LevelInfo {
  level: number
  /** XP đã có trong cấp hiện tại. */
  current: number
  /** XP cần để lên cấp tiếp theo (tính từ đầu cấp hiện tại). */
  needed: number
}

export function levelInfo(xp: number): LevelInfo {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++
  const base = xpForLevel(level)
  return { level, current: xp - base, needed: xpForLevel(level + 1) - base }
}
