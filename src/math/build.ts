// Biến một lời giải (Method) thành các bước để trẻ tự điền kết quả.
import type { BuildStep, Method } from './types'

const STEP_RE = /^(.*=\s*)(?:\[\[)?(\d[\d.]*)(?:\]\])?\s*$/
const PURE_RE = /^[\d.\s+−×÷()]+=\s*[\d.]+$/

const toNum = (s: string) => Number(s.replace(/\./g, ''))

/** "8 cần thêm [[2]] nữa là tròn 10": trẻ tự tìm số còn thiếu. */
const NEED_RE = /^(.*cần thêm )\[\[(\d[\d.]*)\]\]( nữa là tròn .*)$/
/** "Tách 5 thành [[2]] và [[3]]": trẻ tự tìm phần còn lại (khi phần đầu không phải số tròn chục). */
const SPLIT_RE = /^(Tách [\d.]+ thành \[\[(\d[\d.]*)\]\] và )\[\[(\d[\d.]*)\]\]$/

/** Phần phép tính thuần sau lời dẫn: "Cộng chục trước: 26 + [[20]] = 46" → "26 + 20 = 46". */
function plainMath(step: string): string {
  let s = step.replace(/\[\[|\]\]/g, '')
  s = s.slice(s.lastIndexOf(':') + 1)
  return s.replace(/^[^\d(]*/, '').trim()
}

/**
 * Mỗi bước có dạng "… a + b = c" (phép tính thuần ở cuối) thành ô trống cần điền c.
 * Bỏ qua: dữ kiện đã cho ("Biết …"), kết quả là số có sẵn trong đề (`given`),
 * và câu "Vậy …" nhắc lại kết quả vừa tính.
 */
export function autoBuild(method: Method, given: number[] = [], thinkingBlanks = true): BuildStep[] {
  const found = new Set<number>()
  return method.steps.map((step): BuildStep => {
    if (step.includes('✗') || step.includes('✓') || step.startsWith('Biết ')) return { text: step }
    const need = thinkingBlanks ? NEED_RE.exec(step) : null
    if (need) return { before: need[1], answer: String(toNum(need[2])), after: need[3] }
    const split = thinkingBlanks ? SPLIT_RE.exec(step) : null
    if (split && toNum(split[2]) % 10 !== 0) return { before: split[1], answer: String(toNum(split[3])) }
    const r = STEP_RE.exec(step)
    if (!r || !PURE_RE.test(plainMath(step))) return { text: step }
    const v = toNum(r[2])
    if (given.includes(v)) return { text: step }
    if (step.startsWith('Vậy') && found.has(v)) return { text: step }
    found.add(v)
    return { before: r[1], answer: String(v) }
  })
}

export const isBlank = (s: BuildStep): s is { before: string; answer: string; after?: string } => 'answer' in s

export function blankCount(steps: BuildStep[]): number {
  return steps.filter(isBlank).length
}

/** Các số xuất hiện trong biểu thức đề bài. */
export function givenNumbers(tokens: string[]): number[] {
  return tokens.filter((t) => /^\d[\d.]*$/.test(t)).map(toNum)
}

/** Số phép tính phải làm theo một cách giải. */
export function calcCount(method: Method, given: number[] = []): number {
  return blankCount(autoBuild(method, given, false))
}

/** Vị trí ô trống đầu tiên từ `from` trở đi, -1 nếu không còn. */
export function nextBlank(steps: BuildStep[], from = 0): number {
  for (let i = from; i < steps.length; i++) if (isBlank(steps[i])) return i
  return -1
}

/** Đáp án của ô trống cuối cùng (kết quả của cả lời giải). */
export function lastAnswer(steps: BuildStep[]): string | null {
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i]
    if (isBlank(s)) return s.answer
  }
  return null
}
