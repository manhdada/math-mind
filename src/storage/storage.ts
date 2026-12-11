// Bộ nhớ dữ liệu: lưu tiến độ trên thiết bị (localStorage), có kiểm tra phiên bản.
import { createSave, SAVE_VERSION, type SaveData } from '../game/save'

const KEY = 'mathmind.save'

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function defaultStore(): KeyValueStore | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

/** Bổ sung trường thiếu khi đọc dữ liệu cũ, để app không lỗi sau khi cập nhật. */
export function migrate(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Partial<SaveData>
  if (typeof r.name !== 'string') return null
  const base = createSave(r.name)
  return {
    ...base,
    ...r,
    version: SAVE_VERSION,
    counters: { ...base.counters, ...(r.counters ?? {}) },
    streak: { ...base.streak, ...(r.streak ?? {}) },
    stages: r.stages ?? {},
    typeStats: r.typeStats ?? {},
    badges: r.badges ?? {},
    history: Array.isArray(r.history) ? r.history : [],
    xp: typeof r.xp === 'number' ? r.xp : 0,
  }
}

export function loadSave(store: KeyValueStore | null = defaultStore()): SaveData | null {
  if (!store) return null
  try {
    const text = store.getItem(KEY)
    return text ? migrate(JSON.parse(text)) : null
  } catch {
    return null
  }
}

export function writeSave(data: SaveData, store: KeyValueStore | null = defaultStore()): boolean {
  if (!store) return false
  try {
    store.setItem(KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function clearSave(store: KeyValueStore | null = defaultStore()): void {
  store?.removeItem(KEY)
}
