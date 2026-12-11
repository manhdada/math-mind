import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { applyLevelResult, type LevelOutcome, type LevelResult } from '../game/rewards'
import { createSave, type SaveData } from '../game/save'
import { clearSave, loadSave, writeSave } from '../storage/storage'

interface GameApi {
  save: SaveData | null
  createPlayer: (name: string) => void
  rename: (name: string) => void
  completeLevel: (r: LevelResult) => LevelOutcome
  resetAll: () => void
}

const Ctx = createContext<GameApi | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData | null>(() => loadSave())

  // Tự động lưu mỗi khi dữ liệu thay đổi.
  useEffect(() => {
    if (save) writeSave(save)
  }, [save])

  const createPlayer = useCallback((name: string) => setSave(createSave(name)), [])
  const rename = useCallback((name: string) => setSave((s) => (s ? { ...s, name } : s)), [])
  const completeLevel = useCallback(
    (r: LevelResult) => {
      if (!save) throw new Error('Chưa có người chơi')
      const { save: next, outcome } = applyLevelResult(save, r)
      setSave(next)
      return outcome
    },
    [save],
  )
  const resetAll = useCallback(() => {
    clearSave()
    setSave(null)
  }, [])

  const api = useMemo(() => ({ save, createPlayer, rename, completeLevel, resetAll }), [save, createPlayer, rename, completeLevel, resetAll])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useGame(): GameApi {
  const v = useContext(Ctx)
  if (!v) throw new Error('useGame phải nằm trong GameProvider')
  return v
}

/** Dùng khi chắc chắn đã có người chơi. */
export function usePlayer(): SaveData {
  const { save } = useGame()
  if (!save) throw new Error('Chưa có người chơi')
  return save
}
