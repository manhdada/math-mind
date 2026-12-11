import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { sfx } from '../../audio/sfx'
import { normalizeSymbol } from '../../math/format'
import type { KeypadConfig } from '../../math/types'

interface Props {
  config: KeypadConfig
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  disabled?: boolean
  /** Lắng nghe bàn phím vật lý (PC). */
  listenKeyboard?: boolean
  /** Bàn phím gọn (2 hàng số) để tự làm trong phần giải thích. */
  compact?: boolean
}

type KeyDef = { label: string; kind: 'digit' | 'symbol' | 'back' | 'clear'; aria?: string }

/**
 * Bàn phím toán học tùy chỉnh — không dùng bàn phím hệ thống.
 * Hiển thị đúng các phím cần cho dạng bài hiện tại.
 */
export function MathKeypad({ config, value, onChange, onSubmit, disabled = false, listenKeyboard = true, compact = false }: Props) {
  const symbols: string[] = [...config.operators, ...(config.comparisons ? ['<', '=', '>'] : [])]
  const symbolOnly = !config.digits

  // Dùng ref để listener bàn phím luôn thấy giá trị mới nhất.
  const latest = useRef({ value, disabled, config, onChange, onSubmit })
  latest.current = { value, disabled, config, onChange, onSubmit }

  const press = (k: KeyDef) => {
    const { value: v, disabled: dis, config: cfg, onChange: change } = latest.current
    if (dis) return
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(8)
    if (k.kind === 'back' || k.kind === 'clear') sfx.erase()
    else sfx.tap()
    switch (k.kind) {
      case 'digit':
        if (v.length >= cfg.maxLength) return
        change(v === '0' ? k.label : v + k.label)
        break
      case 'symbol':
        change(cfg.digits ? (v.length < cfg.maxLength ? v + k.label : v) : k.label)
        break
      case 'back':
        change(v.slice(0, -1))
        break
      case 'clear':
        change('')
        break
    }
  }

  useEffect(() => {
    if (!listenKeyboard) return
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const { disabled: dis, config: cfg, onSubmit: submit, value: v } = latest.current
      if (dis) return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (v) submit()
        return
      }
      if (e.key === 'Backspace') {
        e.preventDefault()
        press({ label: '←', kind: 'back' })
        return
      }
      if (e.key === 'Delete' || e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        press({ label: 'C', kind: 'clear' })
        return
      }
      if (cfg.digits && /^[0-9]$/.test(e.key)) {
        press({ label: e.key, kind: 'digit' })
        return
      }
      const sym = normalizeSymbol(e.key)
      const allowed = [...cfg.operators, ...(cfg.comparisons ? ['<', '=', '>'] : [])]
      if (sym && allowed.includes(sym as never)) {
        e.preventDefault()
        press({ label: sym, kind: 'symbol' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listenKeyboard])

  const renderKey = (k: KeyDef, className = '') => (
    <motion.button
      key={k.kind + k.label}
      type="button"
      className={`key key-${k.kind} ${className}`}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 600, damping: 20 }}
      onPointerDown={(e) => e.preventDefault()}
      onClick={() => press(k)}
      disabled={disabled}
      aria-label={k.aria ?? k.label}
    >
      {k.label}
    </motion.button>
  )

  const digitRows = [
    ['7', '8', '9'],
    ['4', '5', '6'],
    ['1', '2', '3'],
  ]

  const submitKey = (
    <motion.button
      type="button"
      className="key key-submit"
      whileTap={{ scale: 0.95 }}
      onPointerDown={(e) => e.preventDefault()}
      onClick={() => !disabled && value && onSubmit()}
      disabled={disabled || !value}
      aria-label="Xác nhận"
    >
      ✓
    </motion.button>
  )

  if (compact) {
    return (
      <div className="keypad keypad-compact" role="group" aria-label="Bàn phím toán học">
        <div className="keypad-grid keypad-grid-5">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => renderKey({ label: d, kind: 'digit' }))}</div>
        <div className="keypad-row keypad-actions">
          {renderKey({ label: '←', kind: 'back', aria: 'Xóa' })}
          {submitKey}
        </div>
      </div>
    )
  }

  return (
    <div className={`keypad ${symbolOnly ? 'keypad-symbols' : ''}`} role="group" aria-label="Bàn phím toán học">
      {symbols.length > 0 && (
        <div className="keypad-row keypad-ops" style={{ gridTemplateColumns: `repeat(${symbols.length}, 1fr)` }}>
          {symbols.map((s) =>
            renderKey({ label: s, kind: 'symbol' }, value === s ? 'key-selected' : ''),
          )}
        </div>
      )}
      {config.digits && (
        <div className="keypad-grid">
          {digitRows.flat().map((d) => renderKey({ label: d, kind: 'digit' }))}
          {renderKey({ label: 'C', kind: 'clear', aria: 'Xóa hết' })}
          {renderKey({ label: '0', kind: 'digit' })}
          {renderKey({ label: '←', kind: 'back', aria: 'Xóa' })}
        </div>
      )}
      {submitKey}
    </div>
  )
}
