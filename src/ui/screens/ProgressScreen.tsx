import { motion } from 'framer-motion'
import { useState } from 'react'
import { vi } from '../../content/vi-content'
import { BADGES } from '../../game/badges'
import { levelInfo } from '../../game/levels'
import { totalStars } from '../../game/rewards'
import { getStage, stageTitle, ZONES } from '../../game/zones'
import { QUESTION_TYPES, TYPE_SKILL, typeName } from '../../math'
import type { Skill } from '../../math/types'
import { masteryLevel, skillRating, weakestType } from '../../progress/adaptive'
import { useGame, usePlayer } from '../../state/GameContext'
import { Modal } from '../components/Modal'
import { ProgressBar } from '../components/ProgressBar'
import { StarRow } from '../components/Stars'
import { TopBar } from '../components/TopBar'
import type { Go } from '../nav'

const MASTERY_COLORS = ['#ff9f43', '#feca57', '#48dbfb', '#1dd1a1']

export function ProgressScreen({ go }: { go: Go }) {
  const save = usePlayer()
  const { resetAll } = useGame()
  const [confirm, setConfirm] = useState(false)
  const info = levelInfo(save.xp)
  const openZones = ZONES.filter((z) => z.status === 'open')
  const allStages = openZones.flatMap((z) => z.stages)
  const done = allStages.filter((s) => save.stages[s.id]?.completed).length
  const weak = weakestType(save)

  return (
    <div className="screen progress">
      <TopBar onBack={() => go({ name: 'home' })} title={vi.progress.title} />

      <section className="card summary">
        <div className="summary-grid">
          <div>
            <b>{vi.home.levelLabel(info.level)}</b>
            <small>
              {save.xp} {vi.common.xp}
            </small>
          </div>
          <div>
            <b>⭐ {totalStars(save)}</b>
            <small>{vi.common.stars}</small>
          </div>
          <div>
            <b>🔥 {save.streak.current}</b>
            <small>{vi.progress.bestStreak(save.streak.best)}</small>
          </div>
        </div>
        <div className="summary-line">{vi.progress.levelsDone(done, allStages.length)}</div>
        <ProgressBar value={done} max={allStages.length} />
        {weak && <p className="focus-tip">💡 {vi.progress.focusTip(typeName(weak))}</p>}
      </section>

      <h2 className="section-title">{vi.progress.skillsTitle}</h2>
      {(['addsub', 'muldiv', 'pattern', 'geometry'] as Skill[]).map((skill) => {
        const r = skillRating(save, skill)
        const zone = openZones.find((z) => z.stages[0].types.some((t) => TYPE_SKILL[t] === skill))!
        const zDone = zone.stages.filter((s) => save.stages[s.id]?.completed).length
        return (
          <section key={skill} className="card skill-card">
            <div className="skill-head">
              <b>{vi.skills[skill]}</b>
              <span className="pill">{vi.progress.levelsDone(zDone, zone.stages.length)}</span>
            </div>
            <ProgressBar value={r ?? 0} max={100} color={r === null ? '#dfe4ea' : MASTERY_COLORS[masteryLevel(r)]} />
            <small className="muted">{r === null ? vi.progress.notYet : vi.progress.mastery[masteryLevel(r)]}</small>
            <ul className="type-list">
              {QUESTION_TYPES.filter((t) => TYPE_SKILL[t] === skill).map((t) => {
                const st = save.typeStats[t]
                const acc = st ? Math.round((st.firstTry / st.attempts) * 100) : 0
                return (
                  <li key={t}>
                    <span className="type-name">{typeName(t)}</span>
                    {st ? (
                      <span className="type-stat">
                        <span className="mastery-dot" style={{ background: MASTERY_COLORS[masteryLevel(st.rating)] }} />
                        {vi.progress.accuracy(acc)} · {vi.progress.practiced(st.attempts)}
                      </span>
                    ) : (
                      <span className="type-stat muted">{vi.progress.notYet}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}

      <h2 className="section-title">{vi.progress.badgesTitle}</h2>
      <div className="badge-grid">
        {BADGES.map((b, i) => {
          const earned = !!save.badges[b.id]
          const [p, goal] = b.progress(save)
          return (
            <motion.div key={b.id} className={`badge ${earned ? 'badge-earned' : ''}`} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.05 }}>
              <span className="badge-medal" style={{ background: earned ? b.color : '#dfe4ea' }}>
                {earned ? '🏅' : '🔒'}
              </span>
              <b>{b.name}</b>
              <small>{b.desc}</small>
              {!earned && <ProgressBar value={p} max={goal} height={8} color={b.color} />}
            </motion.div>
          )
        })}
      </div>

      <h2 className="section-title">{vi.progress.historyTitle}</h2>
      <section className="card">
        {save.history.length === 0 ? (
          <p className="muted">{vi.progress.noHistory}</p>
        ) : (
          <ul className="history">
            {save.history.slice(0, 10).map((h) => {
              const st = getStage(h.stageId)
              const z = ZONES.find((zz) => zz.id === st.zone)!
              return (
                <li key={h.date}>
                  <span>
                    <b>{stageTitle(st)}</b>
                    <small>
                      {z.name} · {new Date(h.date).toLocaleDateString('vi-VN')}
                    </small>
                  </span>
                  <span className="history-right">
                    <StarRow count={h.stars} size={14} />
                    <small>
                      {h.correct}/{h.total} · +{h.xp} XP
                    </small>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <button className="btn btn-danger-link" onClick={() => setConfirm(true)}>
        {vi.progress.reset}
      </button>
      <Modal open={confirm} onClose={() => setConfirm(false)}>
        <div className="modal-body">
          <p>{vi.progress.resetConfirm}</p>
          <div className="modal-actions">
            <button className="btn btn-secondary btn-lg" onClick={() => setConfirm(false)}>
              {vi.common.back}
            </button>
            <button
              className="btn btn-danger btn-lg"
              onClick={() => {
                resetAll()
                go({ name: 'onboarding' })
              }}
            >
              {vi.progress.reset}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
