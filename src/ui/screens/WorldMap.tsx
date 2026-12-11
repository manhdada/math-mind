import { motion } from 'framer-motion'
import { useState } from 'react'
import { vi } from '../../content/vi-content'
import { zoneStars } from '../../game/rewards'
import { ZONES, type Zone } from '../../game/zones'
import { usePlayer } from '../../state/GameContext'
import { Mascot } from '../components/Mascot'
import { Modal } from '../components/Modal'
import { Speech } from '../components/Speech'
import { Star } from '../components/Stars'
import { TopBar } from '../components/TopBar'
import { ZoneIcon } from '../components/ZoneIcon'
import type { Go } from '../nav'

export function WorldMap({ go }: { go: Go }) {
  const save = usePlayer()
  const [message, setMessage] = useState<{ zone: Zone; text: string } | null>(null)

  const open = (z: Zone) => {
    if (z.status === 'open') go({ name: 'zone', zone: z.id })
    else setMessage({ zone: z, text: z.status === 'locked' ? vi.map.lockedMessage : vi.map.comingSoonMessage })
  }

  return (
    <div className="screen map">
      <TopBar onBack={() => go({ name: 'home' })} title={vi.map.title} />
      <div className="map-guide">
        <Mascot size={64} />
        <Speech text={vi.mascot.mapHint} />
      </div>
      <div className="map-path">
        <svg className="map-trail" viewBox="0 0 100 500" preserveAspectRatio="none" aria-hidden>
          <path d="M50 0 C 10 60, 90 120, 50 180 S 10 300, 50 360 S 90 460, 50 500" stroke="#fff" strokeWidth="3" strokeDasharray="2 6" fill="none" strokeLinecap="round" />
        </svg>
        {ZONES.map((z, i) => {
          const [got, total] = z.status === 'open' ? zoneStars(save, z.id) : [0, 0]
          return (
            <motion.button
              key={z.id}
              className={`zone-card zone-${z.status} ${i % 2 ? 'zone-right' : 'zone-left'}`}
              style={{ background: `linear-gradient(135deg, ${z.colors[0]}, ${z.colors[1]})` }}
              initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
              animate={{ opacity: z.status === 'soon' ? 0.55 : 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => open(z)}
            >
              <ZoneIcon id={z.id} size={64} />
              <div className="zone-text">
                <b>{z.name}</b>
                <small>{z.desc}</small>
                {z.status === 'open' && (
                  <span className="zone-stars">
                    <Star filled size={18} /> {vi.map.starsOf(got, total)}
                  </span>
                )}
                {z.status === 'locked' && <span className="zone-tag">🔒 {vi.map.locked}</span>}
                {z.status === 'soon' && <span className="zone-tag">⏳ {vi.map.comingSoon}</span>}
              </div>
            </motion.button>
          )
        })}
      </div>
      <Modal open={!!message} onClose={() => setMessage(null)}>
        {message && (
          <div className="modal-body">
            <ZoneIcon id={message.zone.id} size={80} />
            <h2>{message.zone.name}</h2>
            <p>{message.text}</p>
            <button className="btn btn-primary btn-lg" onClick={() => setMessage(null)}>
              {vi.common.ok}
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}
