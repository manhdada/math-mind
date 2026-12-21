// Kiểm thử độc lập cho bài tư duy giải toán: mọi bước trẻ tự điền đều đúng,
// đúng một phương án đúng, bước sai trong lời giải của bạn là duy nhất.
import { describe, expect, it } from 'vitest'
import { BLANK, fmt, generateQuestion, THINKING_TYPES, type Difficulty, type Question } from '../index'
import { createRng } from '../rng'
import { holds, mathPart } from './evaluate'

const DIFFS: Difficulty[] = [1, 2, 3]
const N = 300
const num = (s: string) => Number(s.replace(/\./g, ''))
const strip = (s: string) => s.replace(/\[\[|\]\]/g, '')

function sample(type: Question['type'], d: Difficulty, seed: number): Question[] {
  const rng = createRng(seed)
  return Array.from({ length: N }, () => generateQuestion(type, d, rng))
}

/** Các số đã cho trong dãy (bài Lâu Đài Logic). */
const shownSeq = (q: Question) => q.equation.filter((t) => /^\d[\d.]*$/.test(t)).map(num)

/**
 * Kiểm tra một câu khẳng định trong lời giải. Trả về true/false, hoặc null nếu không nhận ra
 * (câu dẫn không chứa phép tính).
 */
function claim(line: string, q: Question): boolean | null {
  const s = strip(line).replace(/\s*[✓✗].*$/, '')
  let r: RegExpExecArray | null
  if ((r = /^(\d+) cần thêm (\d+) nữa là tròn (\d+)$/.exec(s))) return num(r[1]) + num(r[2]) === num(r[3])
  if ((r = /^Tách (\d+) thành (\d+) và (\d+)$/.exec(s))) return num(r[1]) === num(r[2]) + num(r[3])
  if ((r = /\(vì (.+)\)$/.exec(s))) return holds(r[1])
  if ((r = /^(\d+) = 5 \+ (\d+), nên cần thêm (\d+) × (\d+)$/.exec(s))) return num(r[1]) === 5 + num(r[2]) && r[2] === r[4]
  if ((r = /^(\d+) lần (\d+) là (\d+)$/.exec(s))) return num(r[1]) * num(r[2]) === num(r[3])
  if ((r = /^(\d+) × (\d+) ít hơn (\d+) × 10 đúng (\d+) lần (\d+)$/.exec(s))) return 10 - num(r[2]) === num(r[4])
  if ((r = /^(\d+) gấp đôi là (\d+)$/.exec(s))) return num(r[1]) * 2 === num(r[2])
  if ((r = /^Từ (\d+) đến (\d+): (thêm|bớt) (\d+)$/.exec(s))) {
    const dl = num(r[2]) - num(r[1])
    return r[3] === 'thêm' ? dl === num(r[4]) : -dl === num(r[4])
  }
  if ((r = /^(\d+) gần với (\d+), thử/.exec(s))) return Math.abs(num(r[1]) - num(r[2])) <= 4
  if ((r = /^Nhóm lặp lại có mấy số\? (\d+)$/.exec(s))) {
    const p = num(r[1])
    const seq = shownSeq(q)
    return seq.every((x, i) => i < p || x === seq[i - p]) && !seq.every((x, i) => i < p - 1 || x === seq[i - p + 1])
  }
  if ((r = /^Ô trống là số thứ (\d+) trong nhóm, đó là số (\d+)$/.exec(s))) return shownSeq(q)[num(r[1]) - 1] === num(r[2])
  if ((r = /^Bước nhảy tiếp theo: thêm (\d+)$/.exec(s))) {
    const seq = shownSeq(q)
    const last = seq[seq.length - 1]
    return Number(finalAnswer(q)) - last === num(r[1])
  }
  const m = mathPart(s)
  if (m) return holds(m)
  return null
}

function finalAnswer(q: Question): string {
  const blanks = (q.build ?? []).filter((b) => 'answer' in b) as { answer: string }[]
  return blanks[blanks.length - 1].answer
}

/** Đặc điểm dãy, kiểm tra độc lập. */
function obsHolds(text: string, seq: number[]): boolean {
  const diffs = seq.slice(1).map((x, i) => x - seq[i])
  switch (text) {
    case 'Mỗi lần thêm cùng một số':
      return diffs.every((x) => x === diffs[0]) && diffs[0] > 0
    case 'Mỗi lần bớt cùng một số':
      return diffs.every((x) => x === diffs[0]) && diffs[0] < 0
    case 'Mỗi số gấp đôi số đứng trước':
      return seq.every((x, i) => i === 0 || x === seq[i - 1] * 2)
    case 'Bước nhảy dài dần thêm':
      return diffs.every((x, i) => i === 0 || x > diffs[i - 1])
    case 'Một nhóm số lặp đi lặp lại':
      return [2, 3, 4].some((p) => seq.length >= 2 * p && seq.every((x, i) => i < p || x === seq[i - p]))
    case 'Hai bước nhảy thay phiên nhau':
      return diffs[0] !== diffs[1] && diffs.every((x, i) => i < 2 || x === diffs[i - 2])
  }
  throw new Error(`Không biết đặc điểm: ${text}`)
}

describe('Bài tư duy giải toán', () => {
  for (const type of THINKING_TYPES) {
    for (const d of DIFFS) {
      describe(`${type} — mức ${d}`, () => {
        const qs = sample(type, d, 3000 + d * 31 + type.length)
        const kind = type.split('_')[0]
        const isCastle = type.endsWith('castle')
        // Vương Quốc Hình: đáp án được kiểm tra với hình vẽ trong geometry.test.ts.
        const isKingdom = type.endsWith('kingdom')

        it('có hướng dẫn, gợi ý, ít nhất 2 lời giải và thưởng thêm điểm', () => {
          for (const q of qs) {
            expect(q.instruction.length).toBeGreaterThan(0)
            expect(q.hint.length).toBeGreaterThan(0)
            if (kind !== 'build' || !isCastle) expect(q.methods.length).toBeGreaterThanOrEqual(kind === 'build' && !isCastle ? 2 : 1)
            expect(q.xp).toBeGreaterThan(10)
          }
        })

        it('phương án không trùng, đáp án hợp lệ', () => {
          for (const q of qs) {
            expect(new Set(q.options).size, q.options.join('|')).toBe(q.options.length)
            if (q.answerKind === 'choice') expect(Number(q.answer)).toBeLessThan(q.options.length)
            else expect(q.options).toContain(q.answer)
          }
        })

        it('mọi bước tính trong lời giải đều đúng', () => {
          for (const q of qs)
            for (const mt of [...q.methods, ...(q.panels ?? [])])
              for (const step of mt.steps) {
                const part = mathPart(step)
                if (part) expect(holds(part), `${q.key} :: ${step}`).toBe(true)
              }
        })

        if (kind === 'strategy' || kind === 'build') {
          it('mỗi ô trẻ tự điền đều đúng, ô cuối là đáp án của đề', () => {
            for (const q of qs) {
              const steps = q.build!
              const blanks = steps.filter((s) => 'answer' in s)
              expect(blanks.length).toBeGreaterThanOrEqual(kind === 'build' ? 2 : 1)
              for (const s of blanks) {
                const line = `${s.before}${fmt(Number(s.answer))}${s.after ?? ''}`
                expect(claim(line, q), `${q.key} :: ${line}`).toBe(true)
              }
              const fin = finalAnswer(q)
              if (kind === 'build') expect(fin).toBe(q.answer)
              if (!isCastle && !isKingdom) expect(holds(q.equation.map((t) => (t === BLANK ? fin : t)).join(' ')), q.key).toBe(true)
            }
          })
        }

        if (kind === 'strategy') {
          it('đúng một cách làm đúng, lời giải nói rõ vì sao từng cách đúng hay sai', () => {
            for (const q of qs) {
              const why = q.methods[0].steps
              expect(why).toHaveLength(4)
              q.options.forEach((o, i) => {
                const line = why.find((w) => w.startsWith(`"${o}"`))!
                expect(line, o).toBeDefined()
                expect(line.endsWith(String(i) === q.answer ? '✓' : '✗'), line).toBe(true)
              })
              if (isCastle) {
                const seq = shownSeq(q)
                const truth = q.options.map((o) => obsHolds(o, seq))
                expect(truth.filter(Boolean), `${seq} :: ${q.options}`).toHaveLength(1)
                expect(truth[Number(q.answer)]).toBe(true)
              }
            }
          })
        }

        if (kind === 'better') {
          it('cách được chọn thật sự ít bước hơn', () => {
            for (const q of qs) {
              expect(q.panels).toHaveLength(2)
              expect(q.options).toEqual(['Cách A', 'Cách B'])
              const count = (m: { steps: string[] }) => {
                const t = m.steps.join(' ')
                const arrows = (t.match(/→/g) ?? []).length
                const list = /Viết tiếp: (.+)$/.exec(m.steps[0])?.[1].split(', ').length ?? 0
                return arrows + list
              }
              const fast = q.panels![Number(q.answer)]
              const slow = q.panels![1 - Number(q.answer)]
              expect(count(fast)).toBe(0)
              expect(count(slow)).toBeGreaterThanOrEqual(4)
              expect(q.methods[0].steps[0]).toContain(`[[${count(slow)}]]`)
              const fastCount = Number(/\[\[(\d+)\]\]/.exec(q.methods[0].steps[1])![1])
              expect(fastCount).toBeLessThan(count(slow) - 1)
              expect(fastCount).toBeLessThanOrEqual(3)
            }
          })
        }

        if (kind === 'bug') {
          it('có đúng một bước sai và đáp án chỉ đúng bước đó', () => {
            for (const q of qs) {
              const truth = q.options.map((o) => claim(o, q))
              truth.forEach((t, i) => expect(t, `${q.key} :: ${q.options[i]}`).not.toBeNull())
              const wrong = truth.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0)
              expect(wrong, q.options.join(' | ')).toEqual([Number(q.answer)])
              // Lời giải đúng cho ra kết quả khác với lời giải của bạn hoặc chỉ sửa một lời nói sai.
              expect(q.methods[0].steps.filter((s) => s.includes('✗'))).toHaveLength(1)
            }
          })
        }

        it('phạm vi số phù hợp', () => {
          for (const q of qs) {
            const nums = [...q.equation, ...q.options, ...(q.context ?? [])].join(' ').match(/\d[\d.]*/g)?.map(num) ?? []
            for (const n of nums) expect(n, q.key).toBeLessThanOrEqual(120)
          }
        })
      })
    }
  }
})
