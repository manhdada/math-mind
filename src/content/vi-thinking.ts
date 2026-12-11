// Nội dung tiếng Việt cho các bài tư duy giải toán: chọn bước đầu tiên, tự xây lời giải,
// so sánh hai cách, tìm bước sai, tự làm cách khác.
import { expr, fmt } from '../math/format'
import type { Method } from '../math/types'

type N = number

const STRATEGY = { name: 'Chọn bước đầu tiên', instruction: 'Bước đầu tiên con sẽ làm gì?' }
const BUILD = { name: 'Tự xây lời giải', instruction: 'Tự làm từng bước nhé!' }
const BETTER = { name: 'Cách nào nhanh hơn?', instruction: 'Hai cách đều đúng. Cách nào nhanh hơn?' }
const BUG = { name: 'Tìm bước sai', instruction: 'Bước nào bị sai?' }

export const thinking = {
  types: {
    strategy_village: STRATEGY,
    build_village: BUILD,
    better_village: BETTER,
    bug_village: BUG,
    strategy_forest: STRATEGY,
    build_forest: BUILD,
    better_forest: BETTER,
    bug_forest: BUG,
    strategy_castle: { name: 'Nhận ra quy luật trước', instruction: 'Dãy này có đặc điểm gì?' },
    build_castle: BUILD,
    better_castle: BETTER,
    bug_castle: BUG,
  },

  friends: ['Sóc', 'Thỏ', 'Gấu', 'Mèo', 'Cún', 'Nhím'],
  bugIntro: (name: string) => `Bạn ${name} giải như sau. Bước nào bị sai?`,
  ways: ['Cách A', 'Cách B'],
  findCell: (n: N) => `Tìm số ở ô thứ ${fmt(n)}`,

  hints: {
    strategy: 'Loại những cách làm sai trước nhé!',
    strategyCastle: 'So từng hai số đứng cạnh nhau xem!',
    build: (title: string) => `Làm theo cách "${title}", điền kết quả từng bước nhé!`,
    better: 'Đếm xem mỗi cách phải tính mấy lần!',
    bug: 'Tính lại từng bước xem bước nào không đúng!',
    buildStep: 'Nhìn kết quả bước trước, rồi tính bước này nhé!',
  },

  /** Lời thoại khi chơi các bài tư duy. */
  play: {
    strategyChosen: 'Đúng rồi! Giờ con làm theo cách này nhé.',
    strategyShown: 'Mình làm theo cách này nhé. Con tính tiếp nào!',
    stepRight: ['Đúng rồi!', 'Chuẩn!', 'Tiếp nào!', 'Hay lắm!', 'Giỏi!'],
    stepWrong: 'Chưa đúng, tính lại bước này nhé!',
    stepShown: (v: string) => `Bước này ra ${v} nhé. Làm tiếp nào!`,
    buildDone: 'Con đã tự làm xong!',
    chosenWay: 'Cách làm',
    chosenObs: 'Đặc điểm',
    altPrompt: 'Con tự làm cách này nhé',
    altDone: 'Giỏi quá! Con đã làm được cách khác!',
    altSkip: 'Xem luôn',
    bugAnswer: 'Bước sai là',
  },

  /** Câu mô tả bước đầu tiên (chiến lược). */
  strat: {
    makeTen: (y: N, x: N) => `Tách ${fmt(y)} để ${fmt(x)} tròn chục`,
    roundUp: (x: N, r: N) => `Làm tròn ${fmt(x)} thành ${fmt(r)}`,
    transfer: (k: N, from: N, to: N) => `Chuyển ${fmt(k)} từ ${fmt(from)} sang ${fmt(to)}`,
    splitTens: (y: N, y1: N, y0: N) => `Tách ${fmt(y)} thành ${fmt(y1)} và ${fmt(y0)}`,
    addBoth: (k: N) => `Thêm ${fmt(k)} vào cả hai số`,
    wrongOp: (a: N, op: string, b: N) => `Lấy ${fmt(a)} ${op} ${fmt(b)}`,
    mixDigits: (t: N, u: N) => `Cộng ${fmt(t)} với ${fmt(u)}`,
    dropOnes: (x: N) => `Bỏ hàng đơn vị của ${fmt(x)}`,
    addOneSide: (k: N, a: N, b: N) => `Thêm ${fmt(k)} vào ${fmt(a)}, bớt ${fmt(k)} ở ${fmt(b)}`,
    timesSplit: (b: N) => `Tách ${fmt(b)} thành 5 và ${fmt(b - 5)}`,
    timesTen: (a: N, b: N) => `Tính ${fmt(a)} × 10 rồi bớt ${fmt(10 - b)} lần ${fmt(a)}`,
    timesDouble: (a: N, b: N) => `Tính ${fmt(a)} × ${fmt(b / 2)} rồi gấp đôi`,
    badSplit: (b: N, part: N) => `Tách ${fmt(b)} thành 5 và ${fmt(part)}`,
    fiveThenAdd: (a: N, k: N) => `Tính ${fmt(a)} × 5 rồi cộng thêm ${fmt(k)}`,
    tenThenSub: (a: N, k: N) => `Tính ${fmt(a)} × 10 rồi bớt ${fmt(k)}`,
    divideThink: (a: N, c: N) => `Nghĩ: ${fmt(a)} nhân mấy bằng ${fmt(c)}`,
    divideHalf: (c: N) => `Lấy ${fmt(c)} chia đôi`,
    divideBackwards: (c: N, a: N) => `Nghĩ: ${fmt(c)} nhân mấy bằng ${fmt(a)}`,
  },

  /** Vì sao một cách làm đúng hay sai. */
  why: {
    roundNice: 'tính với số tròn chục rất dễ nhẩm',
    makeTen: 'gom cho tròn chục trước thì cộng tiếp rất dễ',
    tensFirst: 'cộng, trừ số tròn chục trước rất dễ',
    addBoth: 'số trừ thành số tròn chục, trừ rất dễ',
    timesSplit: 'bảng 5 rất dễ nhớ, rồi cộng thêm phần còn lại',
    timesTen: 'nhân với 10 rất dễ',
    timesDouble: 'tính nửa trước rồi gấp đôi lên',
    divideThink: 'phép chia là phép nhân làm ngược lại',
    notAdd: 'đề bài là phép cộng',
    notSub: 'đề bài là phép trừ',
    notMul: 'đề bài là phép nhân',
    notDiv: 'đề bài là phép chia',
    farRound: (x: N, r: N) => `${fmt(x)} gần ${fmt(r)} hơn`,
    mixDigits: (t: N, u: N) => `${fmt(t)} là số chục, ${fmt(u)} là số đơn vị, không cộng lẫn được`,
    dropOnes: 'làm mất một phần của số',
    wrongSplit: (b: N, p: N, q: N) => `${fmt(p)} + ${fmt(q)} = ${fmt(p + q)}, không phải ${fmt(b)}`,
    smallMinusBig: (b: N, a: N) => `${fmt(b)} bé hơn ${fmt(a)}, không lấy số bé trừ số lớn được`,
    oneSide: 'phải thêm vào cả hai số thì kết quả mới không đổi',
    badSplit: (b: N, part: N) => `5 + ${fmt(part)} = ${fmt(5 + part)}, không phải ${fmt(b)}`,
    fiveThenAdd: (a: N, k: N) => `phải cộng thêm ${fmt(a)} × ${fmt(k)} mới đúng`,
    tenThenSub: (a: N, k: N) => `phải bớt ${fmt(k)} lần ${fmt(a)} mới đúng`,
    mulBigger: (c: N) => `nhân thì ra số còn lớn hơn ${fmt(c)}`,
    half: (a: N) => `chia đôi là chia cho 2, không phải chia cho ${fmt(a)}`,
    backwards: (c: N, a: N) => `${fmt(c)} đã lớn hơn ${fmt(a)}, nhân thêm chỉ lớn hơn nữa`,
  },

  /** Vì sao đặc điểm của dãy đúng hay sai. */
  obsWhy: {
    good: 'đúng với mọi cặp số đứng cạnh nhau',
    bad: 'không đúng với dãy này',
  },

  /** Các dòng trong lời giải của bạn (bài tìm bước sai). Không tô màu vì là phương án. */
  line: {
    need: (x: N, n: N, t: N) => `${fmt(x)} cần thêm ${fmt(n)} nữa là tròn ${fmt(t)}`,
    split: (y: N, p: N, q: N) => `Tách ${fmt(y)} thành ${fmt(p)} và ${fmt(q)}`,
    calc: (lead: string, a: N, op: string, b: N, c: N) => `${lead}${expr(a, op, b, '=', c)}`,
    tensFirst: 'Cộng chục trước: ',
    onesNext: 'Cộng tiếp đơn vị: ',
    subTensFirst: 'Trừ chục trước: ',
    subOnesNext: 'Trừ tiếp đơn vị: ',
    near: (x: N, r: N) => `${fmt(x)} gần với ${fmt(r)}, thử dùng ${fmt(r)} cho dễ`,
    extraAdd: (d: N, x: N, r: N) => `Ta đã thêm dư ${fmt(d)} (vì ${fmt(x)} + ${fmt(d)} = ${fmt(r)})`,
    extraSub: (d: N, b: N, r: N) => `Ta đã trừ dư ${fmt(d)} (vì ${fmt(b)} + ${fmt(d)} = ${fmt(r)})`,
    takeBack: (d: N) => `Bớt lại ${fmt(d)}: `,
    giveBack: (d: N) => `Thêm lại ${fmt(d)}: `,
    five: 'Nhớ bảng 5: ',
    splitFive: (b: N, k: N, a: N) => `${fmt(b)} = 5 + ${fmt(k)}, nên cần thêm ${fmt(a)} × ${fmt(k)}`,
    sum: 'Cộng lại: ',
    ten: 'Nhân 10: ',
    lessTimes: (a: N, b: N, k: N) => `${fmt(a)} × ${fmt(b)} ít hơn ${fmt(a)} × 10 đúng ${fmt(k)} lần ${fmt(a)}`,
    timesOf: (k: N, a: N, v: N) => `${fmt(k)} lần ${fmt(a)} là ${fmt(v)}`,
    step: (a: N, b: N, add: boolean, k: N) => `Từ ${fmt(a)} đến ${fmt(b)}: ${add ? 'thêm' : 'bớt'} ${fmt(k)}`,
    doubled: (a: N, b: N) => `${fmt(a)} gấp đôi là ${fmt(b)}`,
    next: 'Số tiếp theo: ',
  },

  /** Đặc điểm của dãy (bài nhận ra quy luật trước). */
  obs: {
    add: 'Mỗi lần thêm cùng một số',
    sub: 'Mỗi lần bớt cùng một số',
    double: 'Mỗi số gấp đôi số đứng trước',
    grow: 'Bước nhảy dài dần thêm',
    repeat: 'Một nhóm số lặp đi lặp lại',
    jumps: 'Hai bước nhảy thay phiên nhau',
  },

  /** Câu dẫn cho các bước trẻ tự điền. */
  step: {
    fromTo: (a: N, b: N, add: boolean) => `Từ ${fmt(a)} đến ${fmt(b)}: ${add ? 'thêm' : 'bớt'} `,
    doubleOf: (a: N) => `${fmt(a)} gấp đôi là `,
    groupSize: 'Nhóm lặp lại có mấy số? ',
    groupPick: (k: N) => `Ô trống là số thứ ${fmt(k)} trong nhóm, đó là số `,
    jumpsAlt: 'Hai bước nhảy thay phiên nhau',
    growMore: (g: N) => `Mỗi bước nhảy dài thêm ${fmt(g)}`,
    next: 'Số tiếp theo: ',
    nextJump: 'Bước nhảy tiếp theo: thêm ',
    think: (a: N, c: N) => `Nghĩ: ${fmt(a)} nhân mấy bằng ${fmt(c)}?`,
    so: 'Vậy ',
  },

  sol: {
    stepByStep: (steps: string[]): Method => ({ title: 'Làm từng bước', steps }),
    strategyWhy: (good: string, reason: string, wrong: { text: string; why: string }[]): Method => ({
      title: 'Vì sao chọn cách này',
      steps: [`"${good}": ${reason} ✓`, ...wrong.map((w) => `"${w.text}": ${w.why} ✗`)],
    }),
    betterWhy: (slow: string, slowCount: N, fast: string, fastCount: N): Method => ({
      title: 'Đếm số bước',
      steps: [
        `${slow} phải tính [[${fmt(slowCount)}]] lần`,
        `${fast} chỉ cần [[${fmt(fastCount)}]] phép tính`,
        'Ít bước hơn thì nhanh hơn, lại ít nhầm hơn',
        `Vậy ${fast} nhanh hơn`,
      ],
    }),
    bugCheck: (lines: string[]): Method => ({ title: 'Kiểm tra từng bước', steps: lines }),
    bugWrong: (line: string, right: string) => `${line} ✗ sai, phải là ${right}`,
    correct: (m: Method): Method => ({ title: `Lời giải đúng: ${m.title}`, steps: m.steps }),
    countOnes: (x: N, y: N): Method => ({
      title: 'Đếm thêm từng 1',
      steps: [`Đếm thêm 1, đếm ${fmt(y)} lần:`, Array.from({ length: y + 1 }, (_, i) => fmt(x + i)).join(' → ')],
    }),
    countTensOnes: (x: N, y: N): Method => {
      const y1 = y - (y % 10)
      const chain = [x]
      for (let i = 10; i <= y1; i += 10) chain.push(x + i)
      for (let i = 1; i <= y % 10; i++) chain.push(x + y1 + i)
      return { title: 'Đếm từng chục rồi từng 1', steps: [`Đếm thêm từng chục, rồi từng 1:`, chain.map(fmt).join(' → ')] }
    },
    countBackTensOnes: (a: N, b: N): Method => {
      const b1 = b - (b % 10)
      const chain = [a]
      for (let i = 10; i <= b1; i += 10) chain.push(a - i)
      for (let i = 1; i <= b % 10; i++) chain.push(a - b1 - i)
      return { title: 'Đếm lùi từng chục rồi từng 1', steps: [`Đếm lùi từng chục, rồi từng 1:`, chain.map(fmt).join(' → ')] }
    },
    repeatAdd: (a: N, b: N): Method => ({
      title: 'Cộng dồn từng lần',
      steps: [`Cộng ${fmt(a)} liên tiếp ${fmt(b)} lần:`, Array.from({ length: b }, (_, i) => fmt(a * (i + 1))).join(' → ')],
    }),
    repeatSub: (c: N, a: N): Method => ({
      title: 'Bớt dần từng lần',
      steps: [`Bớt ${fmt(a)} liên tiếp đến khi hết:`, Array.from({ length: c / a + 1 }, (_, i) => fmt(c - a * i)).join(' → ')],
    }),
    thinkTimes: (c: N, a: N, b: N): Method => ({
      title: 'Nghĩ bảng nhân',
      steps: [`Nghĩ: ${fmt(a)} × ? = ${fmt(c)}`, `${fmt(a)} × ${fmt(b)} = ${fmt(c)}`, `Vậy ${fmt(c)} ÷ ${fmt(a)} = ${fmt(b)}`],
    }),
    writeOn: (k: N, n: N): Method => ({
      title: 'Viết tiếp từng số',
      steps: [`Viết tiếp: ${Array.from({ length: n - 4 }, (_, i) => fmt(k * (i + 5))).join(', ')}`, `Ô thứ ${fmt(n)} là ${fmt(k * n)}`],
    }),
    useTimes: (k: N, n: N): Method => ({
      title: 'Dùng phép nhân',
      steps: [`Ô thứ 1 là ${fmt(k)} × 1, ô thứ 2 là ${fmt(k)} × 2, …`, `Ô thứ ${fmt(n)} là: ${fmt(k)} × ${fmt(n)} = ${fmt(k * n)}`],
    }),
  },
}
