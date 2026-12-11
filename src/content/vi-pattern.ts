// Nội dung tiếng Việt cho Lâu Đài Logic (nhóm Nhận biết quy luật).
// Nguyên tắc lời giải: mỗi bước làm một việc, giọng dẫn dắt, số đang xét được tô màu bằng [[ ]].
import { fmt } from '../math/format'
import { parseShape, type ShapeColor, type ShapeKind } from '../math/shapes'
import type { Method } from '../math/types'

type N = number
const hl = (n: N) => `[[${fmt(n)}]]`
/** Tô màu một phần tử bất kỳ (số đã định dạng hoặc token hình). */
const hs = (t: string) => `[[${t}]]`
const list = (ns: N[]) => ns.map(fmt).join(', ')
const sign = (d: N) => (d >= 0 ? '+' : '−')
/** "thêm 3" / "bớt 3", số được tô màu. */
const move = (d: N) => (d >= 0 ? `thêm ${hl(d)}` : `bớt ${hl(-d)}`)
/** "thêm 3" / "bớt 3", không tô màu. */
const verb = (d: N) => (d >= 0 ? `thêm ${fmt(d)}` : `bớt ${fmt(-d)}`)
const jump = (d: N) => `${sign(d)}${fmt(Math.abs(d))}`

export const SHAPE_NAMES: Record<ShapeKind, string> = {
  circle: 'hình tròn',
  square: 'hình vuông',
  triangle: 'hình tam giác',
  star: 'ngôi sao',
  heart: 'trái tim',
}

export const COLOR_NAMES: Record<ShapeColor, string> = {
  red: 'đỏ',
  blue: 'xanh dương',
  green: 'xanh lá',
  yellow: 'vàng',
  purple: 'tím',
  orange: 'cam',
}

export function shapeName(token: string): string {
  const s = parseShape(token)
  return s ? `${SHAPE_NAMES[s.shape]} ${COLOR_NAMES[s.color]}` : token
}

export type SeqRule = { kind: 'add'; k: N } | { kind: 'sub'; k: N } | { kind: 'double' }

/** Thuộc tính dùng cho bài tìm số khác biệt. */
export type NumProp = { kind: 'even' } | { kind: 'odd' } | { kind: 'mult'; k: N } | { kind: 'oneDigit' } | { kind: 'twoDigit' } | { kind: 'last'; d: N }

export const pattern = {
  types: {
    next_in_seq: { name: 'Tìm số tiếp theo', instruction: 'Số tiếp theo là số nào?' },
    missing_in_seq: { name: 'Tìm số còn thiếu trong dãy', instruction: 'Tìm số còn thiếu trong dãy!' },
    grow_shrink: { name: 'Quy luật tăng, giảm', instruction: 'Dãy số thay đổi theo quy luật nào?' },
    alternating: { name: 'Quy luật xen kẽ', instruction: 'Tìm số còn thiếu theo quy luật xen kẽ!' },
    shape_pattern: { name: 'Quy luật hình và màu', instruction: 'Hình nào còn thiếu?' },
    odd_one_out: { name: 'Tìm cái khác biệt', instruction: 'Cái nào khác ba cái còn lại?' },
  },

  hints: {
    stepSize: 'Xem mỗi lần số thay đổi bao nhiêu nhé!',
    double: 'So mỗi số với số đứng trước nó xem!',
    grow: 'Nhìn các bước nhảy, chúng thay đổi thế nào?',
    missing: 'Tìm bước nhảy từ hai số đứng cạnh nhau nhé!',
    rule: 'Từ số đầu sang số thứ hai thay đổi thế nào?',
    repeat: 'Tìm nhóm số lặp đi lặp lại nhé!',
    twoRows: 'Thử nhìn cách một ô, như hai dãy đan xen!',
    jumps: 'Xem các bước nhảy thay phiên nhau thế nào!',
    shapes: 'Tìm nhóm hình lặp đi lặp lại nhé!',
    oddNumber: 'Ba số có điểm chung, số nào không giống?',
    oddShape: 'So hình dạng rồi so màu sắc nhé!',
  },

  ruleText: (r: SeqRule) => (r.kind === 'double' ? 'Mỗi lần gấp đôi' : r.kind === 'add' ? `Mỗi lần thêm ${fmt(r.k)}` : `Mỗi lần bớt ${fmt(r.k)}`),

  propText: (p: NumProp): string => {
    switch (p.kind) {
      case 'even':
        return 'là số chẵn'
      case 'odd':
        return 'là số lẻ'
      case 'mult':
        return `có trong bảng nhân ${fmt(p.k)}`
      case 'oneDigit':
        return 'có một chữ số'
      case 'twoDigit':
        return 'có hai chữ số'
      case 'last':
        return `có chữ số cuối là ${fmt(p.d)}`
    }
  },

  /** Câu nói về số khác biệt theo cùng đặc điểm. */
  propOther: (p: NumProp, x: N): string => {
    switch (p.kind) {
      case 'even':
        return 'là số lẻ'
      case 'odd':
        return 'là số chẵn'
      case 'mult':
        return `không có trong bảng nhân ${fmt(p.k)}`
      case 'oneDigit':
        return 'có hai chữ số'
      case 'twoDigit':
        return 'có một chữ số'
      case 'last':
        return `có chữ số cuối là ${fmt(x % 10)}`
    }
  },

  sol: {
    // ----- Dãy cộng / trừ đều -----
    seqStep: (t: N[], d: N, ans: N): Method => ({
      title: 'Tìm bước nhảy',
      steps: [
        `Từ ${fmt(t[0])} đến ${fmt(t[1])}: ${move(d)}`,
        `Từ ${fmt(t[1])} đến ${fmt(t[2])}: ${move(d)}`,
        `Các số sau cũng vậy, mỗi lần ${verb(d)}`,
        `Số tiếp theo: ${fmt(t[t.length - 1])} ${sign(d)} ${hl(Math.abs(d))} = ${fmt(ans)}`,
      ],
    }),
    seqCount: (t: N[], d: N, ans: N): Method => ({
      title: d >= 0 ? 'Đếm thêm' : 'Đếm lùi',
      steps: [
        `${d >= 0 ? 'Đếm thêm' : 'Đếm lùi'} ${fmt(Math.abs(d))} bắt đầu từ ${fmt(t[0])}`,
        `${list(t)}, ${hl(ans)}`,
        `Vậy số tiếp theo là ${fmt(ans)}`,
      ],
    }),
    seqTens: (t: N[], ans: N): Method => ({
      title: 'Nhìn hàng chục',
      steps: [
        `Hàng đơn vị luôn là ${fmt(t[0] % 10)}`,
        `Hàng chục: ${t.map((x) => fmt(Math.floor(x / 10))).join(', ')}, tiếp theo là ${hl(Math.floor(ans / 10))}`,
        `Vậy số tiếp theo là ${fmt(ans)}`,
      ],
    }),
    seqDouble: (t: N[], ans: N): Method => ({
      title: 'Gấp đôi',
      steps: [
        `${fmt(t[0])} gấp đôi là ${fmt(t[1])}`,
        `${fmt(t[1])} gấp đôi là ${fmt(t[2])}`,
        'Mỗi số gấp đôi số đứng trước',
        `Số tiếp theo: ${hl(t[t.length - 1])} + ${hl(t[t.length - 1])} = ${fmt(ans)}`,
      ],
    }),
    seqDoubleJumps: (t: N[], ans: N): Method => {
      const jumps = t.slice(1).map((x, i) => x - t[i])
      const next = ans - t[t.length - 1]
      return {
        title: 'Nhìn bước nhảy',
        steps: [`Bước nhảy: ${jumps.map(jump).join(', ')}`, `Bước nhảy cũng gấp đôi, bước tiếp theo là +${hl(next)}`, `${fmt(t[t.length - 1])} + ${hl(next)} = ${fmt(ans)}`],
      }
    },
    seqGrow: (t: N[], ans: N): Method => {
      const jumps = t.slice(1).map((x, i) => x - t[i])
      const g = jumps[1] - jumps[0]
      const next = ans - t[t.length - 1]
      return {
        title: 'Bước nhảy tăng dần',
        steps: [
          `Bước nhảy: ${jumps.map(jump).join(', ')}`,
          `Mỗi bước nhảy dài hơn bước trước ${fmt(g)}`,
          `Bước tiếp theo là +${hl(next)}`,
          `${fmt(t[t.length - 1])} + ${hl(next)} = ${fmt(ans)}`,
        ],
      }
    },
    seqGrowEach: (t: N[], ans: N): Method => {
      const all = [...t, ans]
      return {
        title: 'Đi từng bước',
        steps: all.slice(1).map((x, i) => `${fmt(all[i])} + ${hl(x - all[i])} = ${fmt(x)}`),
      }
    },

    // ----- Số còn thiếu trong dãy -----
    missForward: (a: N, b: N, d: N, prev: N, ans: N): Method => ({
      title: 'Đi tiếp từ số trước',
      steps: [`Từ ${fmt(a)} đến ${fmt(b)}: ${move(d)}`, `Mỗi lần ${verb(d)}`, `Số còn thiếu: ${fmt(prev)} ${sign(d)} ${hl(Math.abs(d))} = ${fmt(ans)}`],
    }),
    missBackward: (a: N, b: N, d: N, next: N, ans: N): Method => ({
      title: 'Đi lùi từ số sau',
      steps: [
        `Từ ${fmt(a)} đến ${fmt(b)}: ${move(d)}`,
        `Đi tới mỗi lần ${verb(d)}, nên đi lùi thì ${verb(-d)}`,
        `Số còn thiếu: ${fmt(next)} ${sign(-d)} ${hl(Math.abs(d))} = ${fmt(ans)}`,
      ],
    }),
    missCheck: (ans: N, d: N, next: N): Method => ({
      title: 'Thử lại',
      steps: [`Thử điền ${fmt(ans)}`, `${fmt(ans)} ${sign(d)} ${fmt(Math.abs(d))} = ${fmt(next)} ✓ khớp với dãy`, `Vậy số cần tìm là ${hl(ans)}`],
    }),
    missDouble: (prev: N, ans: N): Method => ({
      title: 'Gấp đôi số trước',
      steps: ['Mỗi số gấp đôi số đứng trước', `Số còn thiếu: ${hl(prev)} + ${hl(prev)} = ${fmt(ans)}`],
    }),
    missHalf: (next: N, ans: N): Method => ({
      title: 'Chia đôi số sau',
      steps: ['Số đứng sau gấp đôi số còn thiếu', `Nên lấy ${fmt(next)} chia đôi: ${fmt(next)} ÷ 2 = ${hl(ans)}`],
    }),

    // ----- Nhận biết quy luật tăng, giảm -----
    ruleEach: (t: N[], r: SeqRule): Method => {
      const change = r.kind === 'double' ? 'gấp đôi' : r.kind === 'add' ? `thêm ${hl(r.k)}` : `bớt ${hl(r.k)}`
      return {
        title: 'Xem từng bước',
        steps: [
          `${fmt(t[0])} → ${fmt(t[1])}: ${change}`,
          `${fmt(t[1])} → ${fmt(t[2])}: ${change}`,
          `${fmt(t[2])} → ${fmt(t[3])}: ${change}`,
          `Vậy quy luật là: ${pattern.ruleText(r)}`,
        ],
      }
    },
    /** Loại trừ: hướng tăng/giảm trước, rồi thử từng quy luật còn lại. */
    ruleEliminate: (t: N[], r: SeqRule, wrong: SeqRule[]): Method => {
      const grows = t[1] > t[0]
      const steps = [grows ? 'Dãy số lớn dần, nên không phải "bớt"' : 'Dãy số nhỏ dần, nên không phải "thêm" hay "gấp đôi"']
      for (const w of wrong) {
        if (grows ? w.kind === 'sub' : w.kind !== 'sub') continue
        // Tìm bước đầu tiên mà quy luật sai không khớp.
        let i = 0
        while (i < t.length - 1 && applyRule(w, t[i]) === t[i + 1]) i++
        const v = applyRule(w, t[i])
        const how = w.kind === 'double' ? `gấp đôi ${fmt(t[i])} là ${fmt(v)}` : w.kind === 'add' ? `${fmt(t[i])} + ${fmt(w.k)} = ${fmt(v)}` : `${fmt(t[i])} − ${fmt(w.k)} = ${fmt(v)}`
        const name = w.kind === 'double' ? 'gấp đôi' : verb(w.kind === 'add' ? w.k : -w.k)
        steps.push(`Thử ${name}: ${how}, không phải ${fmt(t[i + 1])} ✗`)
      }
      steps.push(`Chỉ còn: ${pattern.ruleText(r)} ✓`)
      return { title: 'Loại trừ', steps }
    },

    // ----- Quy luật xen kẽ -----
    repeatGroup: (group: N[], k: N, ans: N): Method => ({
      title: 'Tìm nhóm lặp lại',
      steps: [`Nhóm ${list(group)} lặp đi lặp lại`, `Ô trống là số thứ ${fmt(k)} trong nhóm`, `Số thứ ${fmt(k)} của nhóm là ${hl(ans)}`],
    }),
    repeatLook: (p: N, back: boolean, ans: N): Method => ({
      title: 'Nhìn ô cách một nhóm',
      steps: [`Mỗi nhóm có ${fmt(p)} số`, `${back ? 'Lùi lại' : 'Tiến lên'} ${fmt(p)} ô từ ô trống, ta thấy số ${hl(ans)}`, `Vậy ô trống cũng là ${fmt(ans)}`],
    }),
    altJumps: (t: (N | null)[], a: N, b: N, prev: N, nj: N, ans: N): Method => {
      const jumps: string[] = []
      for (let i = 1; i < t.length; i++) {
        const x = t[i]
        const y = t[i - 1]
        if (x !== null && y !== null) jumps.push(jump(x - y))
        else jumps.push('?')
      }
      return {
        title: 'Nhìn bước nhảy',
        steps: [
          `Bước nhảy: ${jumps.join(', ')}`,
          `Hai bước nhảy thay phiên nhau: ${move(a)} rồi ${move(b)}`,
          `Tới ô trống là bước ${verb(nj)}`,
          `${fmt(prev)} ${sign(nj)} ${hl(Math.abs(nj))} = ${fmt(ans)}`,
        ],
      }
    },
    /** Tách các ô cùng dãy với ô trống. `cells` là số thứ tự ô (đếm từ 1), `vals` có null ở ô trống. */
    altSplit: (cells: N[], vals: (N | null)[], step: N, prev: N, ans: N): Method => ({
      title: 'Tách làm hai dãy',
      steps: [
        `Lấy các số ở ô ${cells.map(fmt).join(', ')}: ${vals.map((v) => (v === null ? '?' : fmt(v))).join(', ')}`,
        `Dãy này mỗi lần ${verb(step)}`,
        `Số còn thiếu: ${fmt(prev)} ${sign(step)} ${hl(Math.abs(step))} = ${fmt(ans)}`,
      ],
    }),
    altBoth: (cellsA: N[], valsA: (N | null)[], stepA: N, cellsB: N[], valsB: (N | null)[], stepB: N, inA: boolean, ans: N): Method => {
      const show = (vs: (N | null)[]) => vs.map((v) => (v === null ? '?' : fmt(v))).join(', ')
      return {
        title: 'Nhìn cả hai dãy',
        steps: [
          `Ô ${cellsA.map(fmt).join(', ')}: ${show(valsA)}, mỗi lần ${verb(stepA)}`,
          `Ô ${cellsB.map(fmt).join(', ')}: ${show(valsB)}, mỗi lần ${verb(stepB)}`,
          `Ô trống nằm ở dãy ${inA ? 'thứ nhất' : 'thứ hai'}`,
          `Vậy số cần tìm là ${hl(ans)}`,
        ],
      }
    },

    // ----- Quy luật hình và màu -----
    shapeGroup: (unit: string[], k: N, ans: string): Method => ({
      title: 'Tìm nhóm lặp lại',
      steps: [`Nhóm ${unit.join(' ')} lặp đi lặp lại`, `Ô trống là hình thứ ${fmt(k)} trong nhóm`, `Hình thứ ${fmt(k)} của nhóm là ${hs(ans)}`],
    }),
    shapeLook: (p: N, back: boolean, ans: string): Method => ({
      title: 'Nhìn ô cách một nhóm',
      steps: [`Mỗi nhóm có ${fmt(p)} hình`, `${back ? 'Lùi lại' : 'Tiến lên'} ${fmt(p)} ô từ ô trống, ta thấy ${hs(ans)}`, `Vậy ô trống cũng là ${ans}`],
    }),

    // ----- Tìm cái khác biệt -----
    oddEach: (lines: { text: string; same: boolean }[], odd: string): Method => ({
      title: 'Kiểm tra từng cái',
      steps: [...lines.map((l) => `${l.text} ${l.same ? '✓' : '✗'}`), `Vậy ${hs(odd)} khác biệt`],
    }),
    oddCommon: (noun: 'số' | 'hình', group: string[], common: string, odd: string, oddText: string): Method => ({
      title: 'Tìm điểm chung',
      steps: [`Ba ${noun} ${group.join(noun === 'số' ? ', ' : ' ')} đều ${common}`, `Còn ${odd} thì ${oddText}`, `Vậy ${hs(odd)} khác biệt`],
    }),
    oddCompare: (shapeLine: string, colorLine: string, odd: string): Method => ({
      title: 'So từng đặc điểm',
      steps: [`So hình dạng: ${shapeLine}`, `So màu sắc: ${colorLine}`, `Chỉ có ${hs(odd)} không giống ba hình kia`],
    }),
  },
}

export function applyRule(r: SeqRule, x: N): N {
  return r.kind === 'double' ? x * 2 : r.kind === 'add' ? x + r.k : x - r.k
}
