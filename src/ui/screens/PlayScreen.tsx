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
import { GeoFigure } from '../components/GeoFigure'
import { StepText, TokenText } from '../components/StepText'
import { BuildSteps, WayPanels, type StepMark } from '../components/BuildSteps'
import { isGeoToken } from '../../math/geometry'
import { isShapeToken } from '../../math/shapes'
import { autoBuild, blankCount, givenNumbers, isBlank, lastAnswer, nextBlank } from '../../math/build'
import type { BuildStep, KeypadConfig } from '../../math/types'

interface Props {
  stageId: string
  onExit: () => void
  onFinish: (o: LevelOutcome) => void
}

type Status = 'idle' | 'correct' | 'wrong' | 'revealed'
type Tone = 'normal' | 'good' | 'bad' | 'hint'

/** Số câu tối đa trong trận Boss (phòng khi trẻ trả lời sai nhiều). */
const BOSS_MAX_FACTOR = 3

const T = vi.thinking

/** Bàn phím số khi trẻ tự điền từng bước. */
const STEP_KEYPAD: KeypadConfig = { digits: true, operators: [], comparisons: false, maxLength: 4 }

/** Câu điền số có lời giải tự xây thì bắt đầu ngay ở ô trống đầu tiên. */
const startStep = (q: Question) => (q.build && q.answerKind === 'number' ? nextBlank(q.build, 0) : -1)

/** Gộp kết quả chọn cách làm và kết quả tự làm thành một kết quả. */
function combine(a: 0 | 1 | 2, b: 0 | 1 | 2): 0 | 1 | 2 {
  if (a === 1 && b === 1) return 1
  if (a === 0 && b === 0) return 0
  return 2
}

/** Trạng thái khi trẻ tự làm "cách khác" trong phần giải thích. */
interface AltBuild {
  method: number
  steps: BuildStep[]
  idx: number
  marks: (StepMark | undefined)[]
  tries: number
}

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

  // Tự xây lời giải từng bước
  const [stepIdx, setStepIdx] = useState(() => startStep(q))
  const [stepMarks, setStepMarks] = useState<(StepMark | undefined)[]>([])
  const [stepTries, setStepTries] = useState(0)
  const [stepWrong, setStepWrong] = useState(false)
  const [stratOutcome, setStratOutcome] = useState<0 | 1 | 2 | null>(null)
  // Thử cách khác: trẻ tự làm
  const [alt, setAlt] = useState<AltBuild | null>(null)
  const [altInput, setAltInput] = useState('')
  const [altWrong, setAltWrong] = useState(false)
  const [altShake, setAltShake] = useState(0)
  /** Lời khen ở đầu phần giải thích (giữ nguyên khi trẻ thử cách khác). */
  const [resultText, setResultText] = useState('')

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

  const succeed = (outcome: 1 | 2, text?: string) => {
    record(outcome)
    setStatus('correct')
    setMood('happy')
    setPulse((p) => p + 1)
    const praise = text ?? (isBoss ? randomLine(vi.boss.hit) : randomLine(vi.feedback.correct))
    setResultText(praise)
    setSpeech({ text: praise, tone: 'good' })
    if (isBoss) sfx.bossHit()
    sfx.correct()
    if (isBoss) {
      setHp((h) => Math.max(0, h - 1))
      setHits((h) => h + 1)
    }
    setPhase('explain')
  }

  const reveal = () => {
    record(0)
    sfx.wrong()
    setStatus('revealed')
    setMood('think')
    setSpeech({ text: vi.feedback.revealed, tone: 'normal' })
    setPhase('explain')
  }

  /** Bài "chọn bước đầu tiên": chọn xong thì tự làm tiếp theo cách đó. */
  const enterBuild = (o: 0 | 1 | 2) => {
    setStratOutcome(o)
    setStepIdx(nextBlank(q.build!, 0))
    setStepMarks([])
    setStepTries(0)
    setStepWrong(false)
    setInput('')
    setStatus('idle')
    setHintLevel(0)
    setMood(o ? 'happy' : 'think')
    setPulse((p) => p + 1)
    setSpeech({ text: o ? T.play.strategyChosen : T.play.strategyShown, tone: o ? 'good' : 'normal' })
    if (o) sfx.correct()
    else sfx.wrong()
  }

  const submit = (value: string) => {
    if (phase !== 'answer' || !value) return
    const strategy = !!q.build && q.answerKind === 'choice'
    if (checkAnswer(q, value)) {
      setInput(value)
      if (strategy) enterBuild(attempt === 1 ? 1 : 2)
      else succeed(attempt === 1 ? 1 : 2)
    } else if (attempt === 1) {
      if (isBoss) sfx.bossMiss()
      else sfx.wrong()
      setAttempt(2)
      setInput(strategy || q.answerKind === 'choice' ? value : '')
      setStatus('wrong')
      setShake((s) => s + 1)
      setMood('sad')
      setPulse((p) => p + 1)
      // Sai lần đầu: tự động đưa gợi ý.
      setHintLevel(1)
      setSpeech({ text: `${isBoss ? randomLine(vi.boss.miss) : randomLine(vi.feedback.wrong)} ${q.hint}`, tone: 'hint' })
    } else if (strategy) {
      enterBuild(0)
    } else {
      reveal()
    }
  }

  const finishBuild = (marks: (StepMark | undefined)[]) => {
    const total = blankCount(q.build!)
    const shown = marks.filter((m) => m === 'shown').length
    const fixed = marks.filter((m) => m === 'fixed').length
    let o: 0 | 1 | 2 = shown === total ? 0 : shown > 0 || fixed > 0 ? 2 : 1
    if (stratOutcome !== null) o = combine(stratOutcome, o)
    setStepIdx(-1)
    setInput('')
    if (o === 0) reveal()
    else succeed(o, T.play.buildDone)
  }

  /** Trẻ điền xong một bước của lời giải tự xây. */
  const submitStep = () => {
    const st = q.build?.[stepIdx]
    if (phase !== 'answer' || !st || !('answer' in st) || !input) return
    const ok = Number(input) === Number(st.answer)
    if (!ok && stepTries === 0) {
      sfx.wrong()
      setStepTries(1)
      setInput('')
      setStepWrong(true)
      setShake((n) => n + 1)
      setMood('sad')
      setPulse((p) => p + 1)
      setSpeech({ text: T.play.stepWrong, tone: 'hint' })
      return
    }
    const marks = [...stepMarks]
    marks[stepIdx] = ok ? (stepTries === 0 ? 'ok' : 'fixed') : 'shown'
    setStepMarks(marks)
    setStepTries(0)
    setStepWrong(false)
    setInput('')
    const nb = nextBlank(q.build!, stepIdx + 1)
    if (nb < 0) {
      finishBuild(marks)
      return
    }
    setStepIdx(nb)
    setPulse((p) => p + 1)
    if (ok) {
      sfx.step()
      setMood('happy')
      setSpeech({ text: randomLine(T.play.stepRight), tone: 'good' })
    } else {
      sfx.hint()
      setMood('think')
      setSpeech({ text: T.play.stepShown(fmt(Number(st.answer))), tone: 'hint' })
    }
  }

  const showHint = () => {
    if (phase !== 'answer') return
    sfx.hint()
    if (stepIdx >= 0) {
      setSpeech({ text: T.hints.buildStep, tone: 'hint' })
      return
    }
    if (hintLevel === 0) {
      setHintLevel(1)
      setSpeech({ text: q.hint, tone: 'hint' })
    } else if (q.answerKind === 'number' && !choiceMode && !q.build) {
      setHintLevel(2)
      setChoiceMode(true)
      setSpeech({ text: vi.play.choiceFallback, tone: 'hint' })
    } else {
      setSpeech({ text: q.hint, tone: 'hint' })
    }
  }

  const tryAnother = () => {
    sfx.whoosh()
    const ni = (methodIdx + 1) % q.methods.length
    setMethodIdx(ni)
    if (!altThisQ) {
      setAltThisQ(true)
      setAltViews((n) => n + 1)
    }
    // Cách khác có phép tính thì trẻ tự làm (trừ bài chọn bước đầu tiên: trẻ vừa tự làm xong).
    const steps = ni > 0 && !q.type.startsWith('strategy_') ? autoBuild(q.methods[ni], givenNumbers(q.equation)) : null
    // Chỉ cho tự làm khi có bước trung gian (không chỉ nhắc lại đáp án đã hiện).
    const known = q.build ? lastAnswer(q.build) : q.answerKind === 'number' ? q.answer : null
    if (steps && steps.some((st) => isBlank(st) && st.answer !== known)) {
      setAlt({ method: ni, steps, idx: nextBlank(steps, 0), marks: [], tries: 0 })
      setAltInput('')
      setAltWrong(false)
    } else {
      setAlt(null)
    }
  }

  const altActive = !!alt && alt.method === methodIdx && alt.idx >= 0

  const submitAlt = () => {
    if (!alt || alt.idx < 0 || !altInput) return
    const st = alt.steps[alt.idx]
    if (!('answer' in st)) return
    const ok = Number(altInput) === Number(st.answer)
    if (!ok && alt.tries === 0) {
      sfx.wrong()
      setAlt({ ...alt, tries: 1 })
      setAltInput('')
      setAltWrong(true)
      setAltShake((n) => n + 1)
      return
    }
    const marks = [...alt.marks]
    marks[alt.idx] = ok ? (alt.tries === 0 ? 'ok' : 'fixed') : 'shown'
    const nb = nextBlank(alt.steps, alt.idx + 1)
    setAlt({ ...alt, idx: nb, marks, tries: 0 })
    setAltInput('')
    setAltWrong(false)
    if (nb < 0) {
      sfx.correct()
      setMood('happy')
      setPulse((p) => p + 1)
      setSpeech({ text: T.play.altDone, tone: 'good' })
    } else if (ok) sfx.step()
    else sfx.hint()
  }

  const skipAlt = () => {
    if (!alt) return
    sfx.whoosh()
    setAlt({ ...alt, idx: -1 })
    setAltInput('')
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
    setAlt(null)
    setAltInput('')
    setStepIdx(startStep(nq))
    setStepMarks([])
    setStepTries(0)
    setStepWrong(false)
    setStratOutcome(null)
    setMood('idle')
    setSpeech({ text: randomLine(vi.play.cheer), tone: 'normal' })
    setPhase('answer')
    startedAt.current = Date.now()
  }

  // Phím Enter để sang câu tiếp khi đang xem giải thích.
  const nextRef = useRef(next)
  nextRef.current = next
  const altActiveRef = useRef(altActive)
  useEffect(() => {
    altActiveRef.current = altActive
  }, [altActive])
  useEffect(() => {
    if (phase !== 'explain') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !altActiveRef.current) {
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
  const isStrategy = !!q.build && isChoiceQ
  const building = phase === 'answer' && stepIdx >= 0
  const showOptions = (isChoiceQ && !(isStrategy && stratOutcome !== null)) || choiceMode
  const answerText = isChoiceQ ? q.options[Number(q.answer)] : q.answer
  // Bài có lời giải tự xây: ô trống của đề hiện kết quả khi trẻ làm xong.
  const finalAnswer = q.build ? lastAnswer(q.build) : null
  const eqValue = finalAnswer !== null ? (phase !== 'answer' ? finalAnswer : '') : isChoiceQ ? (status === 'correct' ? answerText : '') : input
  const eqStatus = finalAnswer !== null && phase === 'answer' ? 'idle' : status
  const shownAnswer = finalAnswer ?? answerText
  const isBug = q.type.startsWith('bug_')
  const isFigure = (o: string) => isShapeToken(o) || isGeoToken(o)
  const textOptions = isChoiceQ && q.options.some((o) => o.length > 12 && !isFigure(o))
  const shapeOptions = q.options.every(isFigure)
  const geoOptions = q.options.every(isGeoToken)
  // Phương án ngắn (số, hình, Có/Không) xếp lưới 2 cột; phương án dài (phép tính, câu chữ) xếp một cột.
  const shortOptions = !!q.panels || q.options.every((o) => isFigure(o) || /^[\d.]+$/.test(o) || (q.skill === 'geometry' && o.length <= 12))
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
          {q.figure && (
            <div className={`figure-row ${q.figure.length > 1 ? 'figure-pair' : ''}`}>
              {q.figure.map((f, i) => (
                <GeoFigure key={i} token={f} size={q.figure!.length > 1 ? 96 : 128} />
              ))}
            </div>
          )}
          {q.equation.length > 0 && (
            <Equation tokens={q.equation} layout={q.layout} value={eqValue} status={eqStatus} reveal={shownAnswer} shake={building ? 0 : shake} />
          )}
          {q.panels && <WayPanels panels={q.panels} labels={T.ways} best={phase !== 'answer' ? Number(q.answer) : undefined} />}
          {isStrategy && stratOutcome !== null && (
            <div className="strategy-chip">
              🧭 {q.skill === 'pattern' ? T.play.chosenObs : T.play.chosenWay}: <b>{answerText}</b>
            </div>
          )}
          {q.build && (!isStrategy || stratOutcome !== null) && (
            <BuildSteps steps={q.build} active={phase === 'answer' ? stepIdx : -1} marks={stepMarks} input={input} wrong={stepWrong} shake={shake} />
          )}
          {showOptions && (
            <div
              className={`options ${!isChoiceQ || shortOptions ? 'options-grid' : 'options-list'} ${shapeOptions ? 'options-shapes' : ''} ${textOptions ? 'options-text' : ''}`}
            >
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
                    <TokenText text={o} size={geoOptions ? 46 : 44} />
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
            <motion.div key={building ? 'kp-step' : 'kp'} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
              <MathKeypad
                config={building ? STEP_KEYPAD : q.keypad}
                value={input}
                onChange={(v) => {
                  setInput(v)
                  if (status === 'wrong') setStatus('idle')
                  if (stepWrong) setStepWrong(false)
                }}
                onSubmit={() => (building ? submitStep() : submit(input))}
              />
            </motion.div>
          )}
          {phase !== 'answer' && (
            <motion.div
              key="explain"
              className={`explain-sheet ${status === 'correct' ? 'explain-good' : 'explain-reveal'} ${altActive ? 'explain-alt' : ''}`}
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <div className="explain-result">
                {status === 'correct' ? (
                  <b>✓ {resultText}</b>
                ) : (
                  <b>
                    {isBug ? T.play.bugAnswer : vi.feedback.correctAnswerIs}: <TokenText text={shownAnswer} size={30} />
                  </b>
                )}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={methodIdx} className="method" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
                  <div className="method-title">
                    {vi.explain.title}: {method.title}
                    {q.methods.length > 1 && <span className="method-count">{vi.explain.method(methodIdx + 1, q.methods.length)}</span>}
                  </div>
                  {alt && alt.method === methodIdx ? (
                    <div className="method-steps">
                      {alt.idx >= 0 && <p className="alt-prompt">✏️ {T.play.altPrompt}</p>}
                      <BuildSteps steps={alt.steps} active={alt.idx} marks={alt.marks} input={altInput} wrong={altWrong} shake={altShake} compact />
                    </div>
                  ) : (
                    <div className="method-steps">
                      {method.steps.map((s, i) => (
                        <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 * i }}>
                          <StepText text={s} />
                        </motion.p>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              {altActive ? (
                <div className="alt-pad">
                  <MathKeypad
                    compact
                    config={STEP_KEYPAD}
                    value={altInput}
                    onChange={(v) => {
                      setAltInput(v)
                      if (altWrong) setAltWrong(false)
                    }}
                    onSubmit={submitAlt}
                  />
                  <button className="btn btn-secondary alt-skip" onClick={skipAlt}>
                    {T.play.altSkip} ›
                  </button>
                </div>
              ) : (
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
              )}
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
