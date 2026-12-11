import { motion } from 'framer-motion'
import { useState } from 'react'
import { vi } from '../../content/vi-content'
import { isStageUnlocked, zoneStars } from '../../game/rewards'
import { getZone, stageTitle, type ZoneId } from '../../game/zones'
import { usePlayer } from '../../state/GameContext'
import { Mascot } from '../components/Mascot'
import { Speech } from '../components/Speech'
import { Star, StarRow } from '../components/Stars'
import { TopBar } from '../components/TopBar'
import type { Go } from '../nav'

const OFFSETS = [0, 35, 55, 35, 0, -35, -55, -35]

export function ZoneScreen({ zone: zoneId, go }: { zone: ZoneId; go: Go }) {
  const save = usePlayer()
  const zone = getZone(zoneId)
  const [got, total] = zoneStars(save, zoneId)
  const [tip, setTip] = useState(vi.mascot.levelHint)

  return (
    <div className="screen zone" style={{ background: `linear-gradient(180deg, ${zone.colors[0]}, #fff8ec 70%)` }}>
      <TopBar
        onBack={() => go({ name: 'map' })}
        title={zone.name}
        right={
          <span className="pill">
            <Star filled size={18} /> {got}/{total}
          </span>
        }
      />
      <div className="map-guide">
        <Mascot size={60} />
        <Speech text={tip} />
      </div>
      <div className="level-path">
        {zone.stages.map((st, i) => {
          const unlocked = isStageUnlocked(save, st.id)
          const rec = save.stages[st.id]
          const boss = st.kind === 'boss'
          return (
            <motion.div
              key={st.id}
              className="level-node-wrap"
              style={{ position: 'relative', left: OFFSETS[i % OFFSETS.length] }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
            >
              <motion.button
                className={`level-node ${boss ? 'level-boss' : ''} ${unlocked ? '' : 'level-locked'} ${rec?.completed ? 'level-done' : ''}`}
                style={unlocked && !boss ? { background: zone.colors[1] } : undefined}
                whileTap={{ scale: 0.9 }}
                animate={unlocked && !rec?.completed ? { scale: [1, 1.08, 1] } : undefined}
                transition={unlocked && !rec?.completed ? { duration: 1.4, repeat: Infinity } : undefined}
                onClick={() => (unlocked ? go({ name: 'play', stageId: st.id, run: Date.now() }) : setTip(vi.levelSelect.locked))}
                aria-label={stageTitle(st)}
              >
                {unlocked ? (boss ? '👾' : st.label) : '🔒'}
              </motion.button>
              <div className="level-meta">
                <span className="level-name">{boss ? `${vi.levelSelect.boss}: ${stageTitle(st)}` : stageTitle(st)}</span>
                <StarRow count={rec?.stars ?? 0} size={16} />
                <span className={`diff-chip diff-${st.difficulty}`}>
                  {vi.difficulty[st.difficulty]} · {vi.levelSelect.questions(st.questions)}
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
