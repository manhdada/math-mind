import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { sfx } from '../../audio/sfx'
import { randomLine, vi } from '../../content/vi-content'
import { answerXp, type LevelOutcome } from '../../game/rewards'
import { getStage, getZone, stageTitle } from '../../game/zones'
import { checkAnswer, fmt, generateQuestion, type Question } from '../../math'
import { createRng, randomSeed } from '../../math/rng'
import { pickNext, type AnswerRecord } from '../../progress/adaptive'
import { useGame, usePlayer } from '../../state/GameContext'
import { Boss } from '../components/Boss'
import { Equation } from '../components/Equation'
import { Mascot, type Mood } from '../components/Mascot'
import { MathKeypad } from '../components/MathKeypad'
import { Modal } from '../components/Modal'
import { ProgressBar } from '../components/ProgressBar'
import { Speech } from '../components/Speech'
import { StepText, TokenText } from '../components/StepText'
import { isShapeToken } from '../../math/shapes'

interface Props {
  stageId: string
  onExit: () => void
  onFinish: (o: LevelOutcome) => void
}

type Status = 'idle' | 'correct' | 'wrong' | 'revealed'
type Tone = 'normal' | 'good' | 'bad' | 'hint'

/** Số câu tối đa trong trận Boss (phòng khi trẻ trả lời sai nhiều). */
const BOSS_MAX_FACTOR = 3

export function PlayScreen({ stageId, onExit, onFinish }: Props) {
  const save = usePlayer()
  const { completeLevel } = useGame()
  const stage = getStage(stageId)
  const zone = getZone(stage.zone)
  const isBoss = stage.kind === 'boss'

  const rng = useMemo(() => createRng(randomSeed()), [])
  const seen = useRef(new Set<string>())
  // Ảnh chụp dữ liệu lúc vào màn để thuật toán độ khó dùng nhất quán.
  const saveAtStart = useRef(save)

  const makeQuestion = useCallback(
    (index: number, history: AnswerRecord[]): Question => {
      const p = pickNext(stage, index, history, saveAtStart.current, rng)
      const q = generateQuestion(p.type, p.difficulty, rng, seen.current)
      seen.current.add(q.key)
      return q
    },
    [stage, rng],
  )

  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [index, setIndex] = useState(0)
  const [q, setQ] = useState<Question>(() => makeQuestion(0, []))
  const [input, setInput] = useState('')
  const [attempt, setAttempt] = useState<1 | 2>(1)
  const [status, setStatus] = useState<Status>('idle')
  const [phase, setPhase] = useState<'answer' | 'explain' | 'ending'>('answer')
  const [speech, setSpeech] = useState<{ text: string; tone: Tone }>({
    text: isBoss ? vi.boss.intro : randomLine(vi.play.cheer),
    tone: 'normal',
  })
  const [hintLevel, setHintLevel] = useState(0)
  const [choiceMode, setChoiceMode] = useState(false)
  const [shake, setShake] = useState(0)
  const [mood, setMood] = useState<Mood>('idle')
  const [pulse, setPulse] = useState(0)
  const [methodIdx, setMethodIdx] = useState(0)
  const [altViews, setAltViews] = useState(0)
  const [altThisQ, setAltThisQ] = useState(false)
  const [score, setScore] = useState(0)
  const [quitOpen, setQuitOpen] = useState(false)
  const startedAt = useRef(Date.now())

  // Boss
  const [hp, setHp] = useState(stage.questions)
  const [hits, setHits] = useState(0)
  const [timeLeft, setTimeLeft] = useState(stage.timeLimit ?? 0)
  const [defeated, setDefeated] = useState(false)
  const timeUpShown = useRef(false)

  useEffect(() => {
    if (!isBoss || phase !== 'answer' || quitOpen) return
    const t = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [isBoss, phase, quitOpen])

  useEffect(() => {
    if (isBoss) sfx.bossAppear()
  }, [isBoss])

  useEffect(() => {
    if (isBoss && phase === 'answer' && timeLeft > 0 && timeLeft <= 10) sfx.tick()
  }, [isBoss, phase, timeLeft])

  useEffect(() => {
    if (isBoss && timeLeft === 0 && !timeUpShown.current && phase === 'answer') {
      timeUpShown.current = true
      setSpeech({ text: vi.boss.timeUp, tone: 'hint' })
    }
  }, [isBoss, timeLeft, phase])

  const record = (outcome: 0 | 1 | 2): AnswerRecord[] => {
    const a: AnswerRecord = { type: q.type, difficulty: q.difficulty, outcome, timeMs: Date.now() - startedAt.current, xp: answerXp(q.xp, outcome) }
    const next = [...answers, a]
    setAnswers(next)
    setScore((s) => s + a.xp)
    return next
  }

  const submit = (value: string) => {
    if (phase !== 'answer' || !value) return
    if (checkAnswer(q, value)) {
      record(attempt === 1 ? 1 : 2)
      setInput(value)
      setStatus('correct')
      setMood('happy')
      setPulse((p) => p + 1)
      setSpeech({ text: isBoss ? randomLine(vi.boss.hit) : randomLine(vi.feedback.correct), tone: 'good' })
      if (isBoss) sfx.bossHit()
      sfx.correct()
      if (isBoss) {
        setHp((h) => Math.max(0, h - 1))
        setHits((h) => h + 1)
      }
      setPhase('explain')
    } else if (attempt === 1) {
      if (isBoss) sfx.bossMiss()
      else sfx.wrong()
      setAttempt(2)
      setInput('')
      setStatus('wrong')
      setShake((s) => s + 1)
      setMood('sad')
      setPulse((p) => p + 1)
      // Sai lần đầu: tự động đưa gợi ý.
      setHintLevel(1)
      setSpeech({ text: `${isBoss ? randomLine(vi.boss.miss) : randomLine(vi.feedback.wrong)} ${q.hint}`, tone: 'hint' })
    } else {
      record(0)
      sfx.wrong()
      setStatus('revealed')
      setMood('think')
      setSpeech({ text: vi.feedback.revealed, tone: 'normal' })
      setPhase('explain')
    }
  }

  const showHint = () => {
    if (phase !== 'answer') return
    sfx.hint()
    if (hintLevel === 0) {
      setHintLevel(1)
      setSpeech({ text: q.hint, tone: 'hint' })
    } else if (q.answerKind === 'number' && !choiceMode) {
      setHintLevel(2)
      setChoiceMode(true)
      setSpeech({ text: vi.play.choiceFallback, tone: 'hint' })
    } else {
      setSpeech({ text: q.hint, tone: 'hint' })
    }
  }

  const tryAnother = () => {
    sfx.whoosh()
    setMethodIdx((i) => (i + 1) % q.methods.length)
    if (!altThisQ) {
      setAltThisQ(true)
      setAltViews((n) => n + 1)
    }
  }

  const finished = isBoss ? hp <= 0 || answers.length >= stage.questions * BOSS_MAX_FACTOR : index + 1 >= stage.questions

  const next = () => {
    if (phase !== 'explain') return
    if (finished) {
      setPhase('ending')
      if (isBoss) {
        setDefeated(true)
        sfx.bossDown()
      }
      const outcome = completeLevel({ stageId, answers, altViews, withinTime: isBoss ? timeLeft > 0 : undefined })
      setTimeout(() => onFinish(outcome), isBoss ? 1100 : 250)
      return
    }
    const ni = index + 1
    const nq = makeQuestion(ni, answers)
    setIndex(ni)
    setQ(nq)
    setInput('')
    setAttempt(1)
    setStatus('idle')
    setHintLevel(0)
    setChoiceMode(false)
    setMethodIdx(0)
    setAltThisQ(false)
    setMood('idle')
    setSpeech({ text: randomLine(vi.play.cheer), tone: 'normal' })
    setPhase('answer')
    startedAt.current = Date.now()
  }

  // Phím Enter để sang câu tiếp khi đang xem giải thích.
  const nextRef = useRef(next)
  nextRef.current = next
  useEffect(() => {
    if (phase !== 'explain') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        nextRef.current()
      }
    }
    // Trì hoãn để phím Enter vừa dùng để trả lời không kích hoạt luôn.
    const t = setTimeout(() => window.addEventListener('keydown', onKey), 300)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [phase])

  const total = stage.questions
  const method = q.methods[methodIdx]
  const isChoiceQ = q.answerKind === 'choice'
  const showOptions = isChoiceQ || choiceMode
  const answerText = isChoiceQ ? q.options[Number(q.answer)] : q.answer
  const shapeOptions = q.options.every(isShapeToken)
  // Phương án ngắn (số, hình) xếp lưới 2 cột; phương án dài (phép tính, câu chữ) xếp một cột.
  const shortOptions = q.options.every((o) => isShapeToken(o) || /^[\d.]+$/.test(o))
  const mm = Math.floor(timeLeft / 60)
  const ss = String(timeLeft % 60).padStart(2, '0')

  return (
    <div className={`screen play ${isBoss ? 'play-boss' : ''}`} style={isBoss ? undefined : { background: `linear-gradient(180deg, ${zone.colors[0]}, #fffdf7 55%)` }}>
      <header className="play-top">
        <button className="icon-btn" onClick={() => setQuitOpen(true)} aria-label={vi.play.quit}>
          ✕
        </button>
        <div className="play-progress">
          {isBoss ? (
            <>
              <div className="boss-name">
                {stageTitle(stage)} · {vi.boss.hp} {hp}/{stage.questions}
              </div>
              <ProgressBar value={hp} max={stage.questions} color="linear-gradient(90deg,#ff6b6b,#ee5253)" height={16} />
            </>
          ) : (
            <>
              <div className="q-count">{vi.play.questionOf(Math.min(index + 1, total), total)}</div>
              <ProgressBar value={index + (phase === 'answer' ? 0 : 1)} max={total} color={zone.colors[1]} height={16} />
            </>
          )}
        </div>
        <div className="play-score">
          {isBoss ? (
            <span className={`timer ${timeLeft === 0 ? 'timer-out' : timeLeft < 20 ? 'timer-low' : ''}`}>
              ⏱ {mm}:{ss}
            </span>
          ) : (
            <span className="score">⭐ {fmt(score)}</span>
          )}
        </div>
      </header>

      <div className="play-stage">
        {isBoss && (
          <div className="boss-area">
            <Boss bossId={stage.bossId!} hit={hits} defeated={defeated} size={110} />
          </div>
        )}
        <div className="companion">
          <Mascot mood={mood} pulse={pulse} size={isBoss ? 58 : 72} />
          <Speech text={speech.text} tone={speech.tone} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={q.id}
          className="question-card"
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        >
          <div className="question-head">
            <span className="instruction">{q.instruction}</span>
            {phase === 'answer' && (
              <motion.button whileTap={{ scale: 0.9 }} className="hint-btn" onClick={showHint}>
                💡 {vi.play.hint}
              </motion.button>
            )}
          </div>
          {q.context?.map((c) => (
            <div key={c} className="context-chip">
              {c}
            </div>
          ))}
          {q.equation.length > 0 && (
            <Equation
              tokens={q.equation}
              layout={q.layout}
              value={isChoiceQ ? (status === 'correct' ? answerText : '') : input}
              status={status}
              reveal={answerText}
              shake={shake}
            />
          )}
          {showOptions && (
            <div className={`options ${!isChoiceQ || shortOptions ? 'options-grid' : 'options-list'} ${shapeOptions ? 'options-shapes' : ''}`}>
              {q.options.map((o, i) => {
                const value = isChoiceQ ? String(i) : o
                const isAnswer = value === q.answer
                const cls =
                  phase !== 'answer' && isAnswer ? 'option-correct' : phase === 'answer' && status === 'wrong' && input === value ? 'option-wrong' : ''
                return (
                  <motion.button
                    key={o}
                    className={`option ${cls}`}
                    whileTap={{ scale: 0.94 }}
                    disabled={phase !== 'answer'}
                    onClick={() => {
                      setInput(value)
                      submit(value)
                    }}
                  >
                    <TokenText text={o} size={44} />
                  </motion.button>
                )
              })}
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      <div className="play-bottom">
        <AnimatePresence mode="wait">
          {phase === 'answer' && !showOptions && (
            <motion.div key="kp" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
              <MathKeypad config={q.keypad} value={input} onChange={(v) => { setInput(v); if (status === 'wrong') setStatus('idle') }} onSubmit={() => submit(input)} />
            </motion.div>
          )}
          {phase !== 'answer' && (
            <motion.div
              key="explain"
              className={`explain-sheet ${status === 'correct' ? 'explain-good' : 'explain-reveal'}`}
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <div className="explain-result">
                {status === 'correct' ? (
                  <b>✓ {speech.text}</b>
                ) : (
                  <b>
                    {vi.feedback.correctAnswerIs}: <TokenText text={answerText} size={30} />
                  </b>
                )}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={methodIdx} className="method" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
                  <div className="method-title">
                    {vi.explain.title}: {method.title}
                    {q.methods.length > 1 && <span className="method-count">{vi.explain.method(methodIdx + 1, q.methods.length)}</span>}
                  </div>
                  <div className="method-steps">
                    {method.steps.map((s, i) => (
                      <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 * i }}>
                        <StepText text={s} />
                      </motion.p>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="explain-actions">
                {q.methods.length > 1 && (
                  <motion.button whileTap={{ scale: 0.95 }} className="btn btn-alt btn-lg" onClick={tryAnother} disabled={phase === 'ending'}>
                    🔄 {vi.explain.tryAnother}
                  </motion.button>
                )}
                <motion.button whileTap={{ scale: 0.95 }} className="btn btn-primary btn-lg" onClick={next} disabled={phase === 'ending'}>
                  {finished ? vi.explain.finish : vi.explain.nextQuestion} ›
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Modal open={quitOpen} onClose={() => setQuitOpen(false)}>
        <div className="modal-body">
          <Mascot mood="think" size={80} />
          <p>{vi.play.quitConfirm}</p>
          <div className="modal-actions">
            <button className="btn btn-secondary btn-lg" onClick={onExit}>
              {vi.play.quitYes}
            </button>
            <button className="btn btn-primary btn-lg" onClick={() => setQuitOpen(false)}>
              {vi.play.quitNo}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
