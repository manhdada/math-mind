import type { LevelOutcome } from '../game/rewards'
import type { ZoneId } from '../game/zones'

export type Screen =
  | { name: 'onboarding' }
  | { name: 'home' }
  | { name: 'map' }
  | { name: 'zone'; zone: ZoneId }
  | { name: 'play'; stageId: string; run: number }
  | { name: 'reward'; outcome: LevelOutcome; rest: boolean }
  | { name: 'progress' }

export type Go = (s: Screen) => void
