// Kiểm thử độc lập cho các dạng bài quy luật (Lâu Đài Logic).
// Bộ giải ở đây tự tìm mọi quy luật phổ biến khớp với dãy, để chắc chắn đáp án là duy nhất.
import { describe, expect, it } from 'vitest'
import { BLANK, checkAnswer, fmt, generateQuestion, QUESTION_TYPES, THINKING_TYPES, TYPE_SKILL, type Difficulty, type Question } from '../index'
import { createRng } from '../rng'
import { holds, mathPart } from './evaluate'

const TYPES = QUESTION_TYPES.filter((t) => TYPE_SKILL[t] === 'pattern' && !THINKING_TYPES.includes(t))
const DIFFS: Difficulty[] = [1, 2, 3]
const N = 400

function sample(type: (typeof TYPES)[number], d: Difficulty, seed: number, n = N): Question[] {
  const rng = createRng(seed)
  return Array.from({ length: n }, () => generateQuestion(type, d, rng))
}

const isArith = (s: number[]) => s.every((x, i) => i < 2 || x - s[i - 1] === s[1] - s[0])

/** Dãy số đầy đủ có khớp với ít nhất một quy luật quen thuộc không? */
function fitsSomeRule(s: number[]): boolean {
  const L = s.length
  if (isArith(s)) return true
  for (const r of [2, 3]) if (s[0] > 0 && s.every((x, i) => i === 0 || x === s[i - 1] * r)) return true
  if (L >= 4) {
    const diffs = s.slice(1).map((x, i) => x - s[i])
    if (isArith(diffs)) return true
  }
  for (let p = 2; p <= 4; p++) if (L >= 2 * p && s.every((x, i) => i < p || x === s[i - p])) return true
  if (L >= 6) {
    const even = s.filter((_, i) => i % 2 === 0)
    const odd = s.filter((_, i) => i % 2 === 1)
    if (isArith(even) && isArith(odd)) return true
  }
  return false
}

/** Mọi giá trị điền vào ô trống mà dãy vẫn theo một quy luật. */
function validFills(q: Question): number[] {
  const b = q.equation.indexOf(BLANK)
  const nums = q.equation.map((t) => (t === BLANK ? NaN : Number(t.replace(/\./g, ''))))
  const out: number[] = []
  for (let v = 0; v <= 300; v++) {
    const s = nums.map((x, i) => (i === b ? v : x))
    if (fitsSomeRule(s)) out.push(v)
  }
  return out
}

function parseRule(text: string): ((x: number) => number) | null {
  if (/gấp đôi/.test(text)) return (x) => x * 2
  const add = text.match(/thêm (\d+)/)
  if (add) return (x) => x + Number(add[1])
  const sub = text.match(/bớt (\d+)/)
  if (sub) return (x) => x - Number(sub[1])
  return null
}

const SHAPE_RE = /^@(circle|square|triangle|star|heart)-(red|blue|green|yellow|purple|orange)$/
const ALL_SHAPES = ['circle', 'square', 'triangle', 'star', 'heart'].flatMap((s) => ['red', 'blue', 'green', 'yellow', 'purple', 'orange'].map((c) => `@${s}-${c}`))

function periodicFits(seq: string[]): boolean {
  for (let p = 1; p <= 4; p++) if (seq.length >= 2 * p && seq.every((x, i) => i < p || x === seq[i - p])) return true
  return false
}

/** Chỉ số những phần tử bị "loại" bởi một đặc điểm mà đúng ba phần tử kia cùng có. */
function oddByFeatures<T>(items: T[], features: ((x: T) => unknown)[]): Set<number> {
  const out = new Set<number>()
  for (const f of features) {
    const vals = items.map(f)
    for (const v of new Set(vals)) {
      const same = vals.map((x) => x === v)
      if (same.filter(Boolean).length === 3) out.add(same.indexOf(false))
    }
  }
  return out
}

function numberFeatures(): ((x: number) => unknown)[] {
  const fs: ((x: number) => unknown)[] = [(x) => x % 2, (x) => String(x).length, (x) => x % 10, (x) => Math.floor(x / 10)]
  // Bội số: chỉ tính khi ba số cùng là bội (đặc điểm "có"), không tính "không phải bội".
  for (let k = 2; k <= 10; k++) fs.push((x) => (x % k === 0 ? `bội ${k}` : Symbol()))
  return fs
}

describe('Bộ sinh câu hỏi Lâu Đài Logic', () => {
  it('có đủ 6 dạng bài quy luật', () => {
    expect(TYPES).toEqual(['next_in_seq', 'missing_in_seq', 'grow_shrink', 'alternating', 'shape_pattern', 'odd_one_out'])
  })

  for (const type of TYPES) {
    for (const d of DIFFS) {
      describe(`${type} — mức ${d}`, () => {
        const qs = sample(type, d, 3000 + d * 31 + type.length)

        it('đáp án là duy nhất theo bộ giải độc lập', () => {
          for (const q of qs) {
            if (type === 'next_in_seq' || type === 'missing_in_seq' || type === 'alternating') {
              expect(q.answerKind).toBe('number')
              expect(validFills(q), q.equation.join(' ')).toEqual([Number(q.answer)])
            } else if (type === 'grow_shrink') {
              const t = q.equation.map(Number)
              const ok = q.options.map((o) => {
                const f = parseRule(o)
                expect(f, o).not.toBeNull()
                return t.slice(1).every((x, i) => f!(t[i]) === x)
              })
              expect(ok.map((v, i) => (v ? i : -1)).filter((i) => i >= 0), `${t} ${q.options}`).toEqual([Number(q.answer)])
            } else if (type === 'shape_pattern') {
              const b = q.equation.indexOf(BLANK)
              const fill = (c: string) => q.equation.map((x, i) => (i === b ? c : x))
              for (const x of [...q.equation.filter((t) => t !== BLANK), ...q.options]) expect(x).toMatch(SHAPE_RE)
              expect(ALL_SHAPES.filter((c) => periodicFits(fill(c))), q.equation.join(' ')).toEqual([q.options[Number(q.answer)]])
            } else {
              expect(q.options).toHaveLength(4)
              const shapes = q.options.every((o) => SHAPE_RE.test(o))
              const odd = shapes
                ? oddByFeatures(
                    q.options.map((o) => o.match(SHAPE_RE)!),
                    [(m) => m[1], (m) => m[2]],
                  )
                : oddByFeatures(q.options.map(Number), numberFeatures())
              expect([...odd], q.options.join(' ')).toEqual([Number(q.answer)])
            }
          }
        })

        it('phương án không trùng, chỉ một phương án đúng', () => {
          for (const q of qs) {
            expect(new Set(q.options).size).toBe(q.options.length)
            expect(q.options.length).toBeGreaterThanOrEqual(2)
            if (q.answerKind === 'choice') expect(Number(q.answer)).toBeLessThan(q.options.length)
            else {
              expect(q.options).toContain(q.answer)
              const fills = validFills(q).map(String)
              expect(q.options.filter((o) => fills.includes(o))).toEqual([q.answer])
            }
          }
        })

        it('có gợi ý, ít nhất 2 cách giải, mọi bước tính đều đúng', () => {
          for (const q of qs) {
            expect(q.hint.length).toBeGreaterThan(0)
            expect(q.methods.length).toBeGreaterThanOrEqual(2)
            for (const mt of q.methods) {
              expect(mt.steps.length).toBeGreaterThan(0)
              for (const step of mt.steps) {
                const part = mathPart(step)
                if (part) expect(holds(part), `${q.key} :: ${step}`).toBe(true)
              }
            }
          }
        })

        it('lời giải chính nhắc tới đáp án', () => {
          for (const q of qs) {
            const ans = q.answerKind === 'choice' ? q.options[Number(q.answer)] : fmt(Number(q.answer))
            expect(q.methods[0].steps.join(' '), q.key).toContain(ans)
          }
        })

        it('checkAnswer chấp nhận đáp án và từ chối phương án sai', () => {
          for (const q of qs) {
            expect(checkAnswer(q, q.answer)).toBe(true)
            const wrong = q.answerKind === 'choice' ? q.options.map((_, i) => String(i)).filter((i) => i !== q.answer) : q.options.filter((o) => o !== q.answer)
            for (const w of wrong) expect(checkAnswer(q, w)).toBe(false)
          }
        })

        it('số trong phạm vi 100, không âm', () => {
          for (const q of qs) {
            const nums = [...q.equation, ...q.options].join(' ').match(/\d+/g)?.map(Number) ?? []
            for (const n of nums) expect(n, q.key).toBeLessThanOrEqual(100)
            if (q.answerKind === 'number') expect(q.answer).toMatch(/^\d+$/)
          }
        })
      })
    }
  }

  it('mỗi dạng có ít nhất 30 biến thể', () => {
    for (const type of TYPES) {
      const k = new Set<string>()
      for (const d of DIFFS) for (const q of sample(type, d, 77 + d, 300)) k.add(q.key)
      expect(k.size, type).toBeGreaterThanOrEqual(30)
    }
  })
})
