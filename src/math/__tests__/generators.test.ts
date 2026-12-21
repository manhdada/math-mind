import { describe, expect, it } from 'vitest'
import { BLANK, checkAnswer, fmt, generateQuestion, QUESTION_TYPES, THINKING_TYPES, TYPE_SKILL, type Difficulty, type Question } from '../index'
import { createRng } from '../rng'
import { holds, mathPart } from './evaluate'

const DIFFS: Difficulty[] = [1, 2, 3]
// Bài quy luật và bài tư duy giải toán được kiểm tra riêng (pattern.test.ts, thinking.test.ts).
const ARITH_TYPES = QUESTION_TYPES.filter((t) => TYPE_SKILL[t] !== 'pattern' && TYPE_SKILL[t] !== 'geometry' && !THINKING_TYPES.includes(t))
const N = 400

function sample(type: (typeof QUESTION_TYPES)[number], d: Difficulty, seed: number, n = N): Question[] {
  const rng = createRng(seed)
  return Array.from({ length: n }, () => generateQuestion(type, d, rng))
}

function filled(q: Question, answer: string): string {
  return q.equation.map((t) => (t === BLANK ? answer : t)).join(' ')
}

describe('Bộ sinh câu hỏi', () => {
  it('có tối thiểu 10 dạng bài, thuộc 4 nhóm kỹ năng', () => {
    expect(QUESTION_TYPES.length).toBeGreaterThanOrEqual(10)
    expect(new Set(Object.values(TYPE_SKILL))).toEqual(new Set(['addsub', 'muldiv', 'pattern', 'geometry']))
  })

  // Dạng bài quy luật được kiểm tra riêng trong pattern.test.ts.
  for (const type of ARITH_TYPES) {
    for (const d of DIFFS) {
      describe(`${type} — mức ${d}`, () => {
        const qs = sample(type, d, 1000 + d * 17 + type.length)

        it('đáp án đúng về mặt toán học', () => {
          for (const q of qs) {
            if (q.answerKind === 'choice') {
              const truth = q.options.map((o) => holds(o))
              const wrong = truth.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0)
              expect(wrong, q.options.join(' | ')).toEqual([Number(q.answer)])
            } else {
              expect(q.equation.filter((t) => t === BLANK)).toHaveLength(1)
              expect(holds(filled(q, q.answer)), filled(q, q.answer)).toBe(true)
            }
          }
        })

        it('chỉ có một đáp án đúng trong các phương án', () => {
          for (const q of qs) {
            if (q.answerKind === 'choice') continue
            const ok = q.options.filter((o) => holds(filled(q, o)))
            expect(ok, `${q.equation.join(' ')} → ${q.options}`).toEqual([q.answer])
          }
        })

        it('phương án không trùng và luôn chứa đáp án', () => {
          for (const q of qs) {
            expect(new Set(q.options).size).toBe(q.options.length)
            expect(q.options.length).toBeGreaterThanOrEqual(2)
            if (q.answerKind === 'choice') expect(Number(q.answer)).toBeLessThan(q.options.length)
            else expect(q.options).toContain(q.answer)
          }
        })

        it('đáp án là số tự nhiên (không âm, không thập phân)', () => {
          for (const q of qs) {
            if (q.answerKind !== 'number') continue
            expect(q.answer).toMatch(/^\d+$/)
            for (const o of q.options) expect(Number(o)).toBeGreaterThanOrEqual(0)
          }
        })

        it('dữ kiện đã cho là đúng', () => {
          for (const q of qs) for (const c of q.context ?? []) expect(holds(c.replace(/^[^:]*:/, '')), c).toBe(true)
        })

        it('có gợi ý, có lời giải và ít nhất 2 cách giải', () => {
          for (const q of qs) {
            expect(q.hint.length).toBeGreaterThan(0)
            expect(q.methods.length).toBeGreaterThanOrEqual(2)
            for (const mt of q.methods) {
              expect(mt.title.length).toBeGreaterThan(0)
              expect(mt.steps.length).toBeGreaterThan(0)
            }
          }
        })

        it('mọi bước tính trong lời giải đều đúng', () => {
          for (const q of qs) {
            for (const mt of q.methods) {
              for (const step of mt.steps) {
                const part = mathPart(step)
                if (part) expect(holds(part), `${q.key} :: ${mt.title} :: ${step}`).toBe(true)
              }
            }
          }
        })

        it('lời giải chính nhắc tới đáp án', () => {
          for (const q of qs) {
            if (q.answerKind !== 'number') continue
            const text = q.methods[0].steps.join(' ')
            expect(text, q.key).toContain(fmt(Number(q.answer)))
          }
        })

        it('checkAnswer chấp nhận đáp án và từ chối phương án sai', () => {
          for (const q of qs) {
            expect(checkAnswer(q, q.answer)).toBe(true)
            for (const o of q.options) if (o !== q.answer) expect(checkAnswer(q, o)).toBe(false)
          }
        })

        it('phạm vi số phù hợp', () => {
          for (const q of qs) {
            const nums = [...q.equation, ...q.options, ...(q.context ?? [])]
              .join(' ')
              .match(/\d[\d.]*/g)
              ?.map((t) => Number(t.replace(/\./g, ''))) ?? []
            const limit = type === 'add_sub_20' ? 20 : 100
            for (const n of nums) expect(n, q.key).toBeLessThanOrEqual(limit + 20)
          }
        })
      })
    }
  }

  it('tạo được ít nhất 300 biến thể hợp lệ', () => {
    const keys = new Set<string>()
    for (const type of QUESTION_TYPES) for (const d of DIFFS) for (const q of sample(type, d, 7 + d, 300)) keys.add(q.key)
    expect(keys.size).toBeGreaterThanOrEqual(300)
    // Mỗi dạng bài phải đủ phong phú
    for (const type of QUESTION_TYPES) {
      const k = new Set<string>()
      for (const d of DIFFS) for (const q of sample(type, d, 99 + d, 300)) k.add(q.key)
      expect(k.size, type).toBeGreaterThanOrEqual(30)
    }
  })

  it('hạn chế lặp lại khi truyền danh sách tránh', () => {
    const rng = createRng(5)
    const avoid = new Set<string>()
    for (let i = 0; i < 8; i++) {
      const q = generateQuestion('times_table', 2, rng, avoid)
      expect(avoid.has(q.key)).toBe(false)
      avoid.add(q.key)
    }
  })

  it('định dạng số theo chuẩn Việt Nam', () => {
    expect(fmt(1200)).toBe('1.200')
    expect(fmt(1234567)).toBe('1.234.567')
    expect(fmt(85)).toBe('85')
  })
})
