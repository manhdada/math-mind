// Âm thanh hiệu ứng tự tạo bằng Web Audio API: không dùng file âm thanh nào,
// nên không có vấn đề bản quyền, nhẹ và chạy được khi offline.

const KEY = 'mathmind.sound'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let enabled = readEnabled()
const listeners = new Set<(on: boolean) => void>()

function readEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function isSoundOn(): boolean {
  return enabled
}

export function setSoundOn(on: boolean): void {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // bỏ qua khi không lưu được
  }
  listeners.forEach((l) => l(on))
  if (on) sfx.tap()
}

export function onSoundChange(l: (on: boolean) => void): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}

function audio(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.5
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    return ctx
  } catch {
    return null
  }
}

interface ToneOpts {
  freq: number
  /** Tần số cuối (trượt âm). */
  to?: number
  start?: number
  dur?: number
  type?: OscillatorType
  vol?: number
  attack?: number
}

function tone(c: AudioContext, { freq, to, start = 0, dur = 0.15, type = 'sine', vol = 0.3, attack = 0.01 }: ToneOpts) {
  const t0 = c.currentTime + start
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g)
  g.connect(master!)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

function noise(c: AudioContext, start = 0, dur = 0.2, vol = 0.25, from = 3000, to = 300) {
  const t0 = c.currentTime + start
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(from, t0)
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(vol, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(filter)
  filter.connect(g)
  g.connect(master!)
  src.start(t0)
  src.stop(t0 + dur)
}

// Tần số các nốt (Hz)
const N = { C4: 262, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, C6: 1047, E6: 1319, G6: 1568 }

function play(fn: (c: AudioContext) => void) {
  const c = audio()
  if (!c) return
  try {
    fn(c)
  } catch {
    // âm thanh chỉ là phụ, không được làm hỏng trò chơi
  }
}

export const sfx = {
  /** Bấm phím số: tiếng "póc" ngắn. */
  tap: () => play((c) => tone(c, { freq: 620, to: 420, dur: 0.07, type: 'triangle', vol: 0.25 })),
  /** Bấm nút điều hướng. */
  click: () => play((c) => tone(c, { freq: 880, to: 660, dur: 0.06, type: 'square', vol: 0.08 })),
  /** Xóa. */
  /** Điền đúng một bước trong lời giải. */
  step: () => play((c) => tone(c, { freq: N.A5, to: N.E6, dur: 0.14, type: 'triangle', vol: 0.22 })),
  erase: () => play((c) => tone(c, { freq: 400, to: 250, dur: 0.08, type: 'triangle', vol: 0.2 })),
  /** Trả lời đúng: hai nốt "ting ting" đi lên. */
  correct: () =>
    play((c) => {
      tone(c, { freq: N.E5, dur: 0.12, type: 'triangle', vol: 0.3 })
      tone(c, { freq: N.A5, start: 0.09, dur: 0.12, type: 'triangle', vol: 0.3 })
      tone(c, { freq: N.E6, start: 0.18, dur: 0.25, type: 'sine', vol: 0.25 })
    }),
  /** Trả lời sai: tiếng "boing" nhẹ nhàng, không gây sợ. */
  wrong: () =>
    play((c) => {
      tone(c, { freq: 300, to: 180, dur: 0.25, type: 'sine', vol: 0.3 })
      tone(c, { freq: 240, to: 150, start: 0.12, dur: 0.25, type: 'sine', vol: 0.2 })
    }),
  /** Gợi ý: tiếng chuông lấp lánh. */
  hint: () =>
    play((c) => {
      ;[N.C6, N.E6, N.G6].forEach((f, i) => tone(c, { freq: f, start: i * 0.06, dur: 0.18, vol: 0.15 }))
    }),
  /** Mở cách giải khác: tiếng "vút". */
  whoosh: () => play((c) => noise(c, 0, 0.25, 0.2, 600, 3000)),
  /** Một ngôi sao xuất hiện; số thứ tự làm cao dần. */
  star: (i = 0) =>
    play((c) => {
      const base = [N.C5, N.E5, N.G5][i % 3]
      tone(c, { freq: base * 2, dur: 0.2, type: 'triangle', vol: 0.25 })
      tone(c, { freq: base * 3, start: 0.05, dur: 0.3, vol: 0.12 })
    }),
  /** Đánh trúng Boss: "bụp" + tiếng va chạm. */
  bossHit: () =>
    play((c) => {
      noise(c, 0, 0.18, 0.4, 2000, 200)
      tone(c, { freq: 180, to: 60, dur: 0.22, type: 'square', vol: 0.18 })
    }),
  /** Boss né đòn. */
  bossMiss: () => play((c) => tone(c, { freq: 500, to: 900, dur: 0.18, type: 'sawtooth', vol: 0.07 })),
  /** Boss bị hạ: tiếng nổ trượt xuống. */
  bossDown: () =>
    play((c) => {
      noise(c, 0, 0.6, 0.35, 1500, 100)
      tone(c, { freq: 400, to: 50, dur: 0.7, type: 'sawtooth', vol: 0.12 })
    }),
  /** Kèn chiến thắng: "tè-tè-tè-tèèè". */
  fanfare: () =>
    play((c) => {
      const notes: [number, number, number][] = [
        [N.G4, 0, 0.12],
        [N.C5, 0.13, 0.12],
        [N.E5, 0.26, 0.12],
        [N.G5, 0.39, 0.22],
        [N.E5, 0.62, 0.12],
        [N.G5, 0.75, 0.55],
      ]
      for (const [f, s, d] of notes) {
        tone(c, { freq: f, start: s, dur: d + 0.05, type: 'square', vol: 0.1 })
        tone(c, { freq: f * 2, start: s, dur: d + 0.05, type: 'triangle', vol: 0.08 })
      }
      // hòa âm nền cho nốt cuối
      tone(c, { freq: N.C4, start: 0.75, dur: 0.6, type: 'triangle', vol: 0.12 })
      tone(c, { freq: N.E4, start: 0.75, dur: 0.6, type: 'triangle', vol: 0.1 })
    }),
  /** Lên cấp: arpeggio đi lên. */
  levelUp: () =>
    play((c) => {
      ;[N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => tone(c, { freq: f, start: i * 0.07, dur: 0.16, type: 'triangle', vol: 0.2 }))
    }),
  /** Nhận huy hiệu: tiếng chuông "ting" vang. */
  badge: () =>
    play((c) => {
      tone(c, { freq: N.A5, dur: 0.6, vol: 0.2 })
      tone(c, { freq: N.A5 * 2.76, dur: 0.4, vol: 0.06 })
      tone(c, { freq: N.D5 * 2, start: 0.12, dur: 0.6, vol: 0.15 })
    }),
  /** Boss xuất hiện: tiếng trống trầm. */
  bossAppear: () =>
    play((c) => {
      ;[0, 0.18, 0.36].forEach((s) => tone(c, { freq: 110, to: 70, start: s, dur: 0.16, type: 'square', vol: 0.15 }))
      tone(c, { freq: 165, start: 0.54, dur: 0.4, type: 'sawtooth', vol: 0.08 })
    }),
  /** Đồng hồ Boss sắp hết: tiếng tích. */
  tick: () => play((c) => tone(c, { freq: 1200, dur: 0.03, type: 'square', vol: 0.05 })),
}
