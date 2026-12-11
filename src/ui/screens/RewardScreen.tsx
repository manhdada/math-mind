import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { randomLine, vi } from '../../content/vi-content'
import { getBadge } from '../../game/badges'
import type { LevelOutcome } from '../../game/rewards'
import { getStage, nextStage, stageTitle } from '../../game/zones'
import { Confetti } from '../components/Confetti'
import { Mascot } from '../components/Mascot'
import { Speech } from '../components/Speech'
import { Star } from '../components/Stars'
import type { Go } from '../nav'

export function RewardScreen({ outcome, rest, go }: { outcome: LevelOutcome; rest: boolean; go: Go }) {
  const stage = getStage(outcome.stageId)
  const nxt = nextStage(stage)
  const encouragement = useMemo(() => randomLine(vi.reward.encouragement), [])
  const labels = [vi.reward.star1, vi.reward.star2, vi.reward.star3]

  return (
    <div className="screen screen-center reward">
      <Confetti count={outcome.stars * 20 + 10} />
      <motion.h1 className="reward-title" initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }}>
        {outcome.isBoss ? vi.reward.bossTitle : vi.reward.title}
      </motion.h1>
      <p className="reward-sub">{outcome.isBoss ? vi.boss.defeated(stageTitle(stage)) : stageTitle(stage)}</p>

      <div className="reward-stars">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`reward-star ${i === 1 ? 'reward-star-mid' : ''}`}>
            <Star filled={outcome.starFlags[i]} size={i === 1 ? 84 : 66} animate delay={0.3 + i * 0.35} />
          </div>
        ))}
      </div>
      <ul className="star-criteria">
        {labels.map((l, i) => (
          <li key={l} className={outcome.starFlags[i] ? 'ok' : ''}>
            {outcome.starFlags[i] ? '★' : '☆'} {l}
          </li>
        ))}
      </ul>

      <motion.div className="card reward-card" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.2 }}>
        <div className="reward-xp">{vi.reward.xpGained(outcome.xp.total)}</div>
        <div className="reward-line">{vi.reward.correctCount(outcome.correctFirst, outcome.total)}</div>
        {outcome.isBoss && (
          <div className="reward-line">{outcome.xp.timeBonus > 0 ? vi.reward.timeBonus(outcome.xp.timeBonus) : vi.reward.timeBonusMissed}</div>
        )}
        {outcome.levelAfter > outcome.levelBefore && (
          <motion.div className="level-up" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>
            🎉 {vi.reward.levelUp(outcome.levelAfter)}
          </motion.div>
        )}
        {outcome.newBadges.map((id, i) => {
          const b = getBadge(id)
          return (
            <motion.div key={id} className="new-badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.6 + i * 0.3, type: 'spring' }}>
              <span className="badge-medal" style={{ background: b.color }}>
                🏅
              </span>
              <div>
                <small>{vi.reward.newBadge}</small>
                <b>{b.name}</b>
                <span>{b.desc}</span>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      <div className="reward-mascot">
        <Mascot mood="cheer" size={80} pulse={1} />
        <Speech text={rest ? vi.mascot.rest : encouragement} tone={rest ? 'hint' : 'good'} />
      </div>

      <div className="reward-actions">
        {nxt && (
          <motion.button whileTap={{ scale: 0.95 }} className="btn btn-primary btn-xl" onClick={() => go({ name: 'play', stageId: nxt.id, run: Date.now() })}>
            {vi.common.next} ›
          </motion.button>
        )}
        <div className="row">
          <motion.button whileTap={{ scale: 0.95 }} className="btn btn-secondary btn-lg" onClick={() => go({ name: 'play', stageId: stage.id, run: Date.now() })}>
            🔄 {vi.common.replay}
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} className="btn btn-secondary btn-lg" onClick={() => go({ name: 'zone', zone: stage.zone })}>
            🗺 {vi.common.map}
          </motion.button>
        </div>
      </div>
    </div>
  )
}
