// Bộ tính toán độc lập dùng cho kiểm thử: không phụ thuộc vào bộ sinh câu hỏi.

function tokenize(s: string): string[] {
  const out: string[] = []
  const re = /(\d[\d.]*)|([+−×÷()<>=≠])/g
  let mt: RegExpExecArray | null
  while ((mt = re.exec(s))) out.push(mt[0])
  return out
}

function parseNumber(t: string): number {
  return Number(t.replace(/\./g, ''))
}

/** Tính giá trị biểu thức với + − × ÷ và dấu ngoặc. */
export function evalExpr(tokens: string[]): number {
  let pos = 0
  const peek = () => tokens[pos]
  const factor = (): number => {
    const t = tokens[pos++]
    if (t === '(') {
      const v = sum()
      if (tokens[pos++] !== ')') throw new Error('Thiếu ngoặc')
      return v
    }
    if (t === undefined || !/^\d/.test(t)) throw new Error(`Không hợp lệ: ${t} trong ${tokens.join(' ')}`)
    return parseNumber(t)
  }
  const term = (): number => {
    let v = factor()
    while (peek() === '×' || peek() === '÷') {
      const op = tokens[pos++]
      const r = factor()
      v = op === '×' ? v * r : v / r
    }
    return v
  }
  const sum = (): number => {
    let v = term()
    while (peek() === '+' || peek() === '−') {
      const op = tokens[pos++]
      const r = term()
      v = op === '+' ? v + r : v - r
    }
    return v
  }
  const v = sum()
  if (pos !== tokens.length) throw new Error(`Thừa ký hiệu: ${tokens.join(' ')}`)
  return v
}

/** Kiểm tra một mệnh đề như "7 + 8 = 15", "8 + 7 > 9 + 5", "a = b = c". */
export function holds(statement: string): boolean {
  const toks = tokenize(statement)
  const parts: string[][] = [[]]
  const rels: string[] = []
  for (const t of toks) {
    if (t === '=' || t === '<' || t === '>' || t === '≠') {
      rels.push(t)
      parts.push([])
    } else {
      parts[parts.length - 1].push(t)
    }
  }
  if (rels.length === 0) throw new Error(`Không có quan hệ: ${statement}`)
  const vals = parts.map(evalExpr)
  return rels.every((r, i) => {
    const l = vals[i]
    const rv = vals[i + 1]
    if (r === '=') return Math.abs(l - rv) < 1e-9
    if (r === '<') return l < rv
    if (r === '>') return l > rv
    return l !== rv
  })
}

/** Một bước giải có phải là mệnh đề toán thuần (để kiểm tra tự động)? */
export function isPureStatement(step: string): boolean {
  return /^[\d.\s+−×÷()=<>≠]+$/.test(step) && /[=<>≠]/.test(step)
}

/**
 * Lấy phần phép tính trong một bước giải có lời dẫn, ví dụ
 * "Cộng chục trước: 26 + [[20]] = 46" → "26 + 20 = 46". Bỏ qua bước báo sai (✗).
 */
export function mathPart(step: string): string | null {
  if (step.includes('✗')) return null
  let s = step.replace(/\[\[|\]\]/g, '').split('✓')[0]
  s = s.slice(s.lastIndexOf(':') + 1)
  s = s.replace(/^[^\d(]*/, '').trim()
  return isPureStatement(s) ? s : null
}
