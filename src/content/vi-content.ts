/**
 * Toàn bộ chuỗi văn bản tiếng Việt hiển thị cho trẻ.
 * Nguyên tắc: câu ngắn (≤ 15 từ), giọng vui vẻ, khuyến khích, tránh thuật ngữ khó.
 * Số luôn được định dạng bằng `fmt` (dấu chấm hàng nghìn: 1.200).
 */
import { expr, fmt } from '../math/format'
import { geometry } from './vi-geometry'
import { pattern } from './vi-pattern'
import { thinking } from './vi-thinking'
import type { Difficulty, Method, QuestionType, Skill } from '../math/types'

/** Đánh dấu số cần tô màu trong lời giải. */
const hl = (n: number) => `[[${fmt(n)}]]`

type N = number

export const vi = {
  app: {
    name: 'MATH MIND',
    tagline: 'Phiêu lưu cùng những con số',
  },

  mascot: {
    name: 'Bíp',
    greetings: [
      'Chào {name}! Hôm nay mình cùng khám phá nhé!',
      'Bíp bíp! {name} sẵn sàng phiêu lưu chưa?',
      'Rất vui gặp lại {name}!',
      '{name} ơi, các con số đang chờ bạn đó!',
    ],
    mapHint: 'Chọn một vùng đất để bắt đầu nhé!',
    levelHint: 'Chọn màn chơi nào!',
    rest: 'Bạn chơi giỏi lắm! Nghỉ ngơi một chút nhé!',
  },

  common: {
    start: 'Bắt đầu',
    play: 'Chơi',
    continue: 'Tiếp tục',
    back: 'Quay lại',
    close: 'Đóng',
    ok: 'Được rồi',
    replay: 'Chơi lại',
    next: 'Màn tiếp',
    home: 'Trang chủ',
    map: 'Bản đồ',
    progress: 'Tiến độ',
    level: 'Cấp',
    xp: 'XP',
    stars: 'Sao',
    streak: 'Chuỗi ngày',
    days: (n: N) => `${fmt(n)} ngày`,
    soundOn: 'Đang bật âm thanh',
    soundOff: 'Đang tắt âm thanh',
  },

  onboarding: {
    welcome: 'Chào bạn nhỏ!',
    intro: 'Mình là Bíp. Mình sẽ đi cùng bạn khám phá thế giới toán học!',
    askName: 'Bạn tên là gì?',
    namePlaceholder: 'Nhập tên của bạn',
    go: 'Đi thôi!',
    defaultName: 'Nhà thám hiểm',
  },

  home: {
    startAdventure: 'Phiêu lưu',
    levelLabel: (n: N) => `Cấp ${fmt(n)}`,
    xpToNext: (n: N) => `Còn ${fmt(n)} XP để lên cấp`,
    totalStars: (n: N) => `${fmt(n)} sao`,
    streak: (n: N) => (n > 0 ? `${fmt(n)} ngày liên tiếp` : 'Chơi hôm nay để bắt đầu chuỗi!'),
    badges: 'Huy hiệu',
    changeName: 'Đổi tên',
  },

  map: {
    title: 'Bản đồ thế giới',
    locked: 'Sắp mở',
    lockedMessage: 'Vùng đất này sắp mở! Hãy luyện tập ở các vùng khác trước nhé.',
    comingSoon: 'Sắp ra mắt',
    comingSoonMessage: 'Sắp ra mắt trong phiên bản tiếp theo!',
    starsOf: (got: N, total: N) => `${fmt(got)}/${fmt(total)} sao`,
  },

  zones: {
    village: {
      name: 'Làng Số Học',
      desc: 'Cộng trừ và tính nhẩm thật nhanh',
    },
    forest: {
      name: 'Rừng Phép Nhân',
      desc: 'Khám phá bảng nhân và bảng chia',
    },
    castle: {
      name: 'Lâu Đài Logic',
      desc: 'Tìm quy luật bí ẩn',
    },
    cave: {
      name: 'Hang Biến Hóa',
      desc: 'Tách ghép và biến đổi số',
    },
    kingdom: {
      name: 'Vương Quốc Hình',
      desc: 'Hình học, góc, chu vi và diện tích',
    },
    tower: {
      name: 'Tháp Trí Tuệ',
      desc: 'Thử thách cuối cùng',
    },
  },

  levelSelect: {
    level: (n: N) => `Màn ${fmt(n)}`,
    boss: 'Boss',
    locked: 'Hoàn thành màn trước để mở nhé!',
    questions: (n: N) => `${fmt(n)} câu`,
  },

  difficulty: {
    1: 'Dễ',
    2: 'Vừa',
    3: 'Khó',
  } satisfies Record<Difficulty, string>,

  play: {
    questionOf: (i: N, n: N) => `Câu ${fmt(i)}/${fmt(n)}`,
    hint: 'Gợi ý',
    check: 'Kiểm tra',
    quit: 'Thoát',
    quitConfirm: 'Bạn muốn dừng màn này? Kết quả màn này sẽ không được lưu.',
    quitYes: 'Dừng lại',
    quitNo: 'Chơi tiếp',
    typeAnswer: 'Bấm số để trả lời',
    chooseAnswer: 'Chọn một đáp án nhé!',
    choiceFallback: 'Mình cho bạn vài đáp án để chọn nhé!',
    points: (n: N) => `${fmt(n)} điểm`,
    cheer: ['Bạn làm được mà!', 'Suy nghĩ thật kỹ nhé!', 'Mình tin bạn!', 'Thử sức nào!', 'Cố lên nào!', 'Câu này hay lắm đó!'],
  },

  feedback: {
    correct: [
      'Tuyệt vời!',
      'Đúng rồi!',
      'Giỏi quá!',
      'Chính xác!',
      'Xuất sắc!',
      'Quá đỉnh!',
      'Bạn làm được rồi!',
      'Hay lắm!',
      'Siêu thật!',
      'Thông minh quá!',
    ],
    wrong: [
      'Thử lại nhé!',
      'Gần lắm rồi!',
      'Suy nghĩ thêm chút nữa nào!',
      'Chưa đúng, cố lên!',
      'Xem gợi ý nhé?',
      'Không sao, thử lần nữa!',
      'Bạn sắp tìm ra rồi!',
    ],
    revealed: 'Cùng xem cách làm nhé!',
    correctAnswerIs: 'Đáp án đúng là',
  },

  explain: {
    title: 'Cách làm',
    tryAnother: 'Thử cách khác',
    method: (i: N, n: N) => `Cách ${fmt(i)}/${fmt(n)}`,
    youAnswered: 'Bạn trả lời',
    nextQuestion: 'Câu tiếp theo',
    finish: 'Xem kết quả',
  },

  reward: {
    title: 'Hoàn thành!',
    bossTitle: 'Chiến thắng!',
    correctCount: (c: N, n: N) => `Đúng ${fmt(c)}/${fmt(n)} câu ngay lần đầu`,
    xpGained: (n: N) => `+${fmt(n)} XP`,
    newBadge: 'Huy hiệu mới!',
    levelUp: (n: N) => `Lên cấp ${fmt(n)}!`,
    star1: 'Hoàn thành màn chơi',
    star2: 'Đúng từ 80% trở lên',
    star3: 'Xem một cách giải khác',
    timeBonus: (n: N) => `Thưởng tốc độ +${fmt(n)} XP`,
    timeBonusMissed: 'Lần sau nhanh hơn để nhận thưởng tốc độ nhé!',
    encouragement: [
      'Mỗi lần chơi, bạn lại giỏi hơn!',
      'Bạn đang tiến bộ từng ngày!',
      'Bíp rất tự hào về bạn!',
    ],
  },

  boss: {
    appear: 'Boss xuất hiện!',
    intro: 'Trả lời đúng để tấn công Boss!',
    hp: 'Máu',
    time: 'Thời gian',
    timeUp: 'Hết giờ thưởng! Cứ bình tĩnh đánh tiếp nhé!',
    hit: ['Trúng rồi!', 'Bùm!', 'Đòn hay!', 'Boss choáng rồi!'],
    miss: ['Boss né được! Thử lại nào!', 'Suýt trúng!'],
    names: {
      village1: 'Yêu Tinh Số Lộn',
      village2: 'Rồng Cộng Trừ',
      forest1: 'Nhện Tám Chân',
      forest2: 'Cú Vua Rừng Rậm',
      castle1: 'Phù Thủy Mê Cung',
      castle2: 'Rồng Câu Đố',
      kingdom1: 'Rô-bốt Tam Giác',
      kingdom2: 'Vua Đa Giác',
    } as Record<string, string>,
    defeated: (name: string) => `Bạn đã hạ gục ${name}!`,
  },

  progress: {
    title: 'Tiến độ của bạn',
    levelsDone: (d: N, n: N) => `${fmt(d)}/${fmt(n)} màn đã xong`,
    accuracy: (p: N) => `Đúng ${fmt(p)}%`,
    practiced: (n: N) => `${fmt(n)} câu đã luyện`,
    notYet: 'Chưa luyện',
    mastery: ['Mới bắt đầu', 'Đang tiến bộ', 'Khá vững', 'Thành thạo'],
    skillsTitle: 'Kỹ năng',
    badgesTitle: 'Huy hiệu',
    historyTitle: 'Lần chơi gần đây',
    noHistory: 'Chưa có lần chơi nào. Bắt đầu thôi!',
    bestStreak: (n: N) => `Chuỗi dài nhất: ${fmt(n)} ngày`,
    focusTip: (name: string) => `Bíp gợi ý luyện thêm: ${name}`,
    reset: 'Xóa tiến độ',
    resetConfirm: 'Xóa toàn bộ tiến độ? Không thể khôi phục đâu nhé!',
  },

  skills: {
    addsub: 'Cộng trừ và tính nhẩm',
    muldiv: 'Bảng nhân và bảng chia',
    pattern: 'Nhận biết quy luật',
    geometry: 'Hình học và không gian',
  } satisfies Record<Skill, string>,

  badges: {
    first_steps: { name: 'Bước chân đầu tiên', desc: 'Hoàn thành màn chơi đầu tiên' },
    mental_math: { name: 'Nhà tính nhẩm', desc: 'Đúng 10 bài cộng trừ liên tiếp' },
    table_master: { name: 'Bậc thầy bảng nhân', desc: 'Đạt 3 sao toàn bộ Rừng Phép Nhân' },
    flexible_mind: { name: 'Tư duy linh hoạt', desc: 'Xem 10 cách giải khác nhau' },
    accuracy_warrior: { name: 'Chiến binh chính xác', desc: '5 màn liên tiếp không sai câu nào' },
    boss_hunter: { name: 'Thợ săn Boss', desc: 'Hạ gục Boss đầu tiên' },
    streak_3: { name: 'Chăm chỉ', desc: 'Luyện tập 3 ngày liên tiếp' },
    logic_detective: { name: 'Thám tử quy luật', desc: 'Đạt 3 sao toàn bộ Lâu Đài Logic' },
    shape_master: { name: 'Kiến trúc sư hình học', desc: 'Đạt 3 sao toàn bộ Vương Quốc Hình' },
  } as Record<string, { name: string; desc: string }>,

  /** Tên và lời hướng dẫn cho từng dạng bài. */
  types: {
    add_sub_20: { name: 'Cộng trừ trong phạm vi 20', instruction: 'Tính nhẩm nào!' },
    add_sub_100: { name: 'Cộng trừ trong phạm vi 100', instruction: 'Tính nhẩm nào!' },
    make_target: { name: 'Tìm số tạo thành số tròn', instruction: 'Tìm số còn thiếu để được số tròn!' },
    chain_add: { name: 'Cộng nhiều số', instruction: 'Cộng tất cả các số!' },
    round_adjust: { name: 'Tính nhẩm bằng làm tròn', instruction: 'Thử làm tròn để tính nhanh!' },
    missing_number: { name: 'Tìm số còn thiếu', instruction: 'Điền số còn thiếu!' },
    missing_operator: { name: 'Tìm dấu phép tính', instruction: 'Điền dấu + hay − ?' },
    compare_ways: { name: 'So sánh hai cách tính', instruction: 'Điền dấu <, > hoặc =' },
    times_table: { name: 'Bảng nhân', instruction: 'Tính nhanh nào!' },
    division_table: { name: 'Bảng chia', instruction: 'Tính nhanh nào!' },
    missing_factor: { name: 'Tìm thừa số còn thiếu', instruction: 'Điền số còn thiếu!' },
    inverse_op: { name: 'Phép tính ngược', instruction: 'Dùng phép tính đã biết nhé!' },
    inverse_operator: { name: 'Tìm dấu phép tính', instruction: 'Điền dấu phép tính đúng!' },
    spot_wrong: { name: 'Phát hiện phép tính sai', instruction: 'Phép tính nào bị sai?' },
    derive_nearby: { name: 'Suy luận từ phép tính gần đó', instruction: 'Dùng điều đã biết để tính nhanh!' },
    ...pattern.types,
    ...thinking.types,
    ...geometry.types,
  } as Record<QuestionType | 'missing_operator' | 'inverse_operator', { name: string; instruction: string }>,

  known: (e: string) => `Biết: ${e}`,

  /** Lâu Đài Logic: tên dạng bài, gợi ý, lời giải (xem vi-pattern.ts). */
  pattern,
  /** Bài tư duy giải toán (xem vi-thinking.ts). */
  thinking,
  /** Vương Quốc Hình: hình học và không gian (xem vi-geometry.ts). */
  geometry,

  /** Mẫu câu gợi ý theo dạng bài: ngắn, cụ thể, chỉ ra bước đầu tiên nên làm. */
  hints: {
    countOn: (big: N) => `Bắt đầu từ ${fmt(big)} rồi đếm thêm nhé!`,
    countBack: (a: N) => `Bắt đầu từ ${fmt(a)} rồi đếm lùi nhé!`,
    countUp: (b: N, a: N) => `Đếm thêm từ ${fmt(b)} cho tới ${fmt(a)} nhé!`,
    makeTen: (a: N, need: N) => `${fmt(a)} cần thêm ${fmt(need)} nữa là tròn chục đó!`,
    subThroughTen: (a: N, ones: N) => `Trừ ${fmt(ones)} trước để về ${fmt(a - ones)} nhé!`,
    tensThenOnes: 'Tính hàng chục trước, rồi hàng đơn vị nhé!',
    onesOnly: 'Chỉ cần tính ở hàng đơn vị thôi nhé!',
    roundUp: (a: N, r: N) => `${fmt(a)} gần với ${fmt(r)}. Thử dùng ${fmt(r)} cho dễ nhé!`,
    target: (a: N, t: N) => `Lấy ${fmt(t)} trừ ${fmt(a)} thử xem!`,
    targetSteps: (a: N, next: N) => `Từ ${fmt(a)} đếm lên ${fmt(next)} trước nhé!`,
    pairTen: 'Tìm hai số cộng lại bằng 10 trước nhé!',
    pairRound: 'Tìm các cặp số cộng lại tròn chục nhé!',
    addAll: 'Cộng lần lượt từng số một nhé!',
    missingAddend: (c: N, a: N) => `Lấy ${fmt(c)} trừ ${fmt(a)} thử xem!`,
    missingSubtrahend: (c: N, a: N) => `${fmt(c)} bớt đi mấy thì còn ${fmt(a)}?`,
    missingMinuend: (a: N, b: N) => `Lấy ${fmt(a)} cộng lại ${fmt(b)} thử xem!`,
    whichOp: 'Kết quả lớn hơn hay nhỏ hơn số đầu tiên?',
    compareShared: 'Hai bên có số giống nhau đó. So sánh số còn lại!',
    compareTransfer: (from: N, to: N) => `Thử biến ${fmt(from)} thành ${fmt(to)} cho giống bên kia!`,
    compareSubShared: 'Cùng một số, trừ đi nhiều hơn thì còn ít hơn!',
    timesCount: (a: N) => `Đếm thêm ${fmt(a)} mỗi lần nhé!`,
    timesSplit: (a: N) => `Nhớ ${fmt(a)} × 5 = ${fmt(a * 5)} trước, rồi thêm phần còn lại nhé!`,
    timesSwap: (a: N, b: N) => `Đổi chỗ thành ${fmt(b)} × ${fmt(a)} xem có dễ hơn không!`,
    divideThink: (a: N, c: N) => `${fmt(a)} nhân mấy thì được ${fmt(c)}?`,
    factorThink: (a: N, c: N) => `${fmt(a)} nhân mấy thì được ${fmt(c)}?`,
    divisorThink: (c: N, b: N) => `${fmt(c)} chia cho mấy thì được ${fmt(b)}?`,
    inverseUse: 'Nhìn phép tính đã biết ở trên nhé!',
    inverseOperator: 'Kết quả lớn lên hay nhỏ đi?',
    spotCheck: 'Kiểm tra từng phép tính bằng bảng nhân nhé!',
    nearbyMore: (a: N) => `Chỉ cần thêm một lần ${fmt(a)} đó!`,
    nearbyLess: (a: N) => `Chỉ cần bớt một lần ${fmt(a)} đó!`,
    nearbyDouble: 'Gấp đôi kết quả đã biết nhé!',
    nearbyTwoMore: (a: N) => `Thêm hai lần ${fmt(a)} nhé!`,
  },

  /**
   * Lời giải từng bước. Nguyên tắc:
   * - Mỗi dòng chỉ làm MỘT việc.
   * - Giọng hướng dẫn ("Thử…", "Lấy…"), không giọng lý thuyết.
   * - Số thay đổi được đánh dấu [[…]] để giao diện tô màu.
   */
  sol: {
    // ----- Cộng -----
    countOn: (a: N, b: N): Method => {
      const big = Math.max(a, b)
      const small = Math.min(a, b)
      const list = Array.from({ length: small }, (_, i) => big + i + 1)
      return {
        title: 'Đếm thêm',
        steps: [`Bắt đầu từ số lớn hơn là ${fmt(big)}`, `Đếm thêm ${fmt(small)} bước: ${list.map(fmt).join(', ')}`, `Vậy ${expr(a, '+', b, '=', a + b)}`],
      }
    },
    doubles: (a: N): Method => ({
      title: 'Hai số giống nhau',
      steps: [`${fmt(a)} + ${fmt(a)} là gấp đôi ${fmt(a)}`, expr(a, '+', a, '=', a * 2)],
    }),
    swap: (a: N, b: N): Method => ({
      title: 'Đổi chỗ hai số',
      steps: [`Đổi chỗ: ${expr(a, '+', b)} cũng bằng ${expr(b, '+', a)}`, `Đếm thêm ${fmt(a)} từ ${fmt(b)}: ${Array.from({ length: a }, (_, i) => fmt(b + i + 1)).join(', ')}`, `Vậy ${expr(a, '+', b, '=', a + b)}`],
    }),
    /** a + b, a tròn chục còn thiếu `need`, tách b = need + rest. */
    makeTen: (a: N, b: N): Method => {
      const next = a - (a % 10) + 10
      const need = next - a
      const rest = b - need
      return {
        title: `Gom ${fmt(a)} cho tròn ${fmt(next)}`,
        steps: [
          `${fmt(a)} cần thêm ${hl(need)} nữa là tròn ${fmt(next)}`,
          `Tách ${fmt(b)} thành ${hl(need)} và ${hl(rest)}`,
          `${fmt(a)} + ${hl(need)} = ${fmt(next)}`,
          `${fmt(next)} + ${hl(rest)} = ${fmt(a + b)}`,
        ],
      }
    },
    onesFirst: (x: N, y: N): Method => {
      const x1 = x - (x % 10)
      const x0 = x % 10
      if (x0 === 0) {
        return { title: 'Ghép chục và đơn vị', steps: [`${fmt(x)} là ${fmt(x / 10)} chục, ${fmt(y)} là ${fmt(y)} đơn vị`, `Ghép lại: ${expr(x, '+', y, '=', x + y)}`] }
      }
      return {
        title: 'Cộng hàng đơn vị',
        steps: [`Tách ${fmt(x)} thành ${fmt(x1)} và ${hl(x0)}`, `Cộng hàng đơn vị: ${hl(x0)} + ${fmt(y)} = ${fmt(x0 + y)}`, `Ghép với ${fmt(x1)}: ${expr(x1, '+', x0 + y, '=', x + y)}`],
      }
    },
    tensCount: (a: N, b: N, op: '+' | '−'): Method => {
      const r = op === '+' ? a + b : a - b
      return {
        title: 'Đếm theo chục',
        steps: [`${fmt(a)} là ${fmt(a / 10)} chục, ${fmt(b)} là ${fmt(b / 10)} chục`, `${fmt(a / 10)} chục ${op} ${fmt(b / 10)} chục = ${fmt(r / 10)} chục`, `${fmt(r / 10)} chục là ${fmt(r)}`],
      }
    },
    tensFirst: (x: N, y: N): Method => {
      const y1 = y - (y % 10)
      const y0 = y % 10
      if (y0 === 0) return { title: 'Cộng hàng chục', steps: [`Cộng thêm ${fmt(y1 / 10)} chục: ${expr(x, '+', y, '=', x + y)}`] }
      return {
        title: 'Cộng chục trước',
        steps: [`Tách ${fmt(y)} thành ${hl(y1)} và ${hl(y0)}`, `Cộng chục trước: ${fmt(x)} + ${hl(y1)} = ${fmt(x + y1)}`, `Cộng tiếp đơn vị: ${fmt(x + y1)} + ${hl(y0)} = ${fmt(x + y)}`],
      }
    },
    splitBoth: (x: N, y: N): Method => {
      const x1 = x - (x % 10)
      const y1 = y - (y % 10)
      return {
        title: 'Tách cả hai số',
        steps: [
          `Cộng hàng chục: ${expr(x1, '+', y1, '=', x1 + y1)}`,
          `Cộng hàng đơn vị: ${expr(x % 10, '+', y % 10, '=', (x % 10) + (y % 10))}`,
          `Gộp lại: ${expr(x1 + y1, '+', (x % 10) + (y % 10), '=', x + y)}`,
        ],
      }
    },
    /** Làm tròn x lên r rồi bớt phần dư. */
    roundAddAdjust: (x: N, y: N): Method => {
      const r = x - (x % 10) + 10
      const d = r - x
      return {
        title: 'Làm tròn rồi bớt lại',
        steps: [
          `${fmt(x)} gần với ${hl(r)}, thử dùng ${hl(r)} cho dễ`,
          `${hl(r)} + ${fmt(y)} = ${fmt(r + y)}`,
          `Ta đã thêm dư ${hl(d)} (vì ${fmt(x)} + ${fmt(d)} = ${fmt(r)})`,
          `Bớt lại ${hl(d)}: ${fmt(r + y)} − ${hl(d)} = ${fmt(x + y)}`,
        ],
      }
    },
    /** Chuyển d từ y sang x để x tròn chục. */
    transfer: (x: N, y: N): Method => {
      const r = x - (x % 10) + 10
      const d = r - x
      return {
        title: 'Chuyển bớt cho tròn chục',
        steps: [
          `${fmt(x)} cần thêm ${hl(d)} nữa là tròn ${fmt(r)}`,
          `Lấy ${hl(d)} từ ${fmt(y)} đưa sang: ${fmt(y)} − ${hl(d)} = ${fmt(y - d)}`,
          `Phép tính thành: ${hl(r)} + ${hl(y - d)}`,
          `${expr(r, '+', y - d, '=', x + y)}`,
        ],
      }
    },
    splitTens: (x: N, y: N): Method => {
      const x1 = x - (x % 10)
      return {
        title: 'Tách hàng chục',
        steps: [`Tách ${fmt(x)} thành ${hl(x1)} và ${hl(x % 10)}`, `${hl(x1)} + ${fmt(y)} = ${fmt(x1 + y)}`, `${fmt(x1 + y)} + ${hl(x % 10)} = ${fmt(x + y)}`],
      }
    },

    // ----- Trừ -----
    countBack: (a: N, b: N): Method => ({
      title: 'Đếm lùi',
      steps: [`Bắt đầu từ ${fmt(a)}`, `Đếm lùi ${fmt(b)} bước: ${Array.from({ length: b }, (_, i) => fmt(a - i - 1)).join(', ')}`, `Vậy ${expr(a, '−', b, '=', a - b)}`],
    }),
    countUp: (a: N, b: N): Method => ({
      title: 'Đếm thêm từ số bé',
      steps: [`Đếm từ ${fmt(b)} lên tới ${fmt(a)}: ${Array.from({ length: a - b }, (_, i) => fmt(b + i + 1)).join(', ')}`, `Đếm được ${fmt(a - b)} bước`, `Vậy ${expr(a, '−', b, '=', a - b)}`],
    }),
    throughTen: (a: N, b: N): Method => {
      const a0 = a % 10
      return {
        title: 'Trừ qua số 10',
        steps: [
          `Tách ${fmt(b)} thành ${hl(a0)} và ${hl(b - a0)}`,
          `Trừ ${hl(a0)} trước cho về tròn chục: ${fmt(a)} − ${hl(a0)} = ${fmt(a - a0)}`,
          `Trừ tiếp ${hl(b - a0)}: ${fmt(a - a0)} − ${hl(b - a0)} = ${fmt(a - b)}`,
        ],
      }
    },
    onesSub: (a: N, b: N): Method => {
      const a1 = a - (a % 10)
      const a0 = a % 10
      return {
        title: 'Trừ hàng đơn vị',
        steps:
          a0 === b
            ? [`Tách ${fmt(a)} thành ${fmt(a1)} và ${hl(a0)}`, `Bớt hết ${hl(b)} đơn vị thì còn ${fmt(a1)}`, `Vậy ${expr(a, '−', b, '=', a - b)}`]
            : [`Tách ${fmt(a)} thành ${fmt(a1)} và ${hl(a0)}`, `Trừ hàng đơn vị: ${hl(a0)} − ${fmt(b)} = ${fmt(a0 - b)}`, `Ghép với ${fmt(a1)}: ${expr(a1, '+', a0 - b, '=', a - b)}`],
      }
    },
    tensOnlySub: (a: N, b: N): Method => {
      const a1 = a - (a % 10)
      return {
        title: 'Trừ hàng chục',
        steps: [`Tách ${fmt(a)} thành ${hl(a1)} và ${fmt(a % 10)}`, `Trừ hàng chục: ${hl(a1)} − ${fmt(b)} = ${fmt(a1 - b)}`, `Ghép lại: ${expr(a1 - b, '+', a % 10, '=', a - b)}`],
      }
    },
    tensFirstSub: (a: N, b: N): Method => {
      const b1 = b - (b % 10)
      const b0 = b % 10
      return {
        title: 'Trừ chục trước',
        steps: [`Tách ${fmt(b)} thành ${hl(b1)} và ${hl(b0)}`, `Trừ chục trước: ${fmt(a)} − ${hl(b1)} = ${fmt(a - b1)}`, `Trừ tiếp đơn vị: ${fmt(a - b1)} − ${hl(b0)} = ${fmt(a - b)}`],
      }
    },
    roundSubAdjust: (a: N, b: N): Method => {
      const r = b - (b % 10) + 10
      const d = r - b
      return {
        title: 'Làm tròn rồi thêm lại',
        steps: [
          `${fmt(b)} gần với ${hl(r)}, thử trừ ${hl(r)} cho dễ`,
          `${fmt(a)} − ${hl(r)} = ${fmt(a - r)}`,
          `Ta đã trừ dư ${hl(d)} (vì ${fmt(b)} + ${fmt(d)} = ${fmt(r)})`,
          `Thêm lại ${hl(d)}: ${fmt(a - r)} + ${hl(d)} = ${fmt(a - b)}`,
        ],
      }
    },
    addBoth: (a: N, b: N): Method => {
      const r = b - (b % 10) + 10
      const d = r - b
      return {
        title: 'Cùng thêm vào hai số',
        steps: [
          `Thêm ${hl(d)} vào cả hai số thì kết quả không đổi`,
          `${fmt(a)} + ${hl(d)} = ${fmt(a + d)}  và  ${fmt(b)} + ${hl(d)} = ${fmt(r)}`,
          `Phép tính thành: ${expr(a + d, '−', r, '=', a - b)}`,
        ],
      }
    },
    thinkAdd: (a: N, b: N): Method => ({
      title: 'Nghĩ phép cộng',
      steps: [`Nghĩ: ${fmt(b)} cộng mấy thì được ${fmt(a)}?`, `${fmt(b)} + ${hl(a - b)} = ${fmt(a)}`, `Vậy ${expr(a, '−', b, '=', a - b)}`],
    }),

    // ----- Tìm số tạo thành số tròn -----
    targetSub: (a: N, t: N): Method => ({
      title: 'Dùng phép trừ',
      steps: [`Cần tìm số cộng với ${fmt(a)} cho đủ ${fmt(t)}`, `Lấy ${fmt(t)} trừ ${fmt(a)}: ${expr(t, '−', a, '=', t - a)}`, `Thử lại: ${expr(a, '+', t - a, '=', t)} ✓`],
    }),
    friendsOfTen: (a: N): Method => ({
      title: 'Đôi bạn của số 10',
      steps: [`${fmt(a)} và ${hl(10 - a)} là đôi bạn cộng lại bằng 10`, expr(a, '+', 10 - a, '=', 10)],
    }),
    targetSteps: (a: N, t: N): Method => {
      const next = a - (a % 10) + 10
      return {
        title: 'Đếm lên từng chặng',
        steps: [
          `Từ ${fmt(a)} lên ${fmt(next)}: cần ${hl(next - a)}`,
          `Từ ${fmt(next)} lên ${fmt(t)}: cần ${hl(t - next)}`,
          `Gộp lại: ${hl(next - a)} + ${hl(t - next)} = ${fmt(t - a)}`,
        ],
      }
    },

    // ----- Cộng nhiều số -----
    leftToRight: (nums: N[]): Method => {
      const steps: string[] = []
      let acc = nums[0]
      for (let i = 1; i < nums.length; i++) {
        steps.push(i === 1 ? `Cộng hai số đầu: ${expr(acc, '+', nums[i], '=', acc + nums[i])}` : `Cộng thêm ${fmt(nums[i])}: ${expr(acc, '+', nums[i], '=', acc + nums[i])}`)
        acc += nums[i]
      }
      return { title: 'Cộng lần lượt', steps }
    },
    bigFirst: (nums: N[]): Method => {
      const sorted = [...nums].sort((p, q) => q - p)
      const steps: string[] = [`Xếp từ lớn đến bé: ${sorted.map(fmt).join(', ')}`]
      let acc = sorted[0]
      for (let i = 1; i < sorted.length; i++) {
        steps.push(expr(acc, '+', sorted[i], '=', acc + sorted[i]))
        acc += sorted[i]
      }
      return { title: 'Cộng số lớn trước', steps }
    },
    groupPairs: (pairs: [N, N][], rest: N[], sum: N): Method => {
      const steps = pairs.map(([p, q], i) =>
        pairs.length === 1 ? `Tìm cặp tròn chục: ${hl(p)} + ${hl(q)} = ${fmt(p + q)}` : `Cặp thứ ${i + 1}: ${hl(p)} + ${hl(q)} = ${fmt(p + q)}`,
      )
      const parts = [...pairs.map(([p, q]) => p + q), ...rest]
      steps.push(`${rest.length ? 'Cộng với số còn lại' : 'Cộng hai cặp'}: ${expr(...parts.flatMap((n, i) => (i === 0 ? [n] : ['+', n])), '=', sum)}`)
      return { title: 'Gom số tròn chục', steps }
    },

    // ----- Tìm số còn thiếu -----
    missingAddend: (known: N, c: N): Method => ({
      title: 'Lấy tổng trừ số đã biết',
      steps: [`Cần tìm số cộng với ${fmt(known)} để được ${fmt(c)}`, `Lấy ${fmt(c)} trừ ${fmt(known)}: ${expr(c, '−', known, '=', c - known)}`, `Thử lại: ${expr(known, '+', c - known, '=', c)} ✓`],
    }),
    missingAddendCount: (known: N, c: N): Method =>
      c - known <= 6
        ? {
            title: 'Đếm thêm',
            steps: [`Đếm từ ${fmt(known)} lên ${fmt(c)}: ${Array.from({ length: c - known }, (_, i) => fmt(known + i + 1)).join(', ')}`, `Đếm được ${fmt(c - known)} bước`, `Vậy số cần tìm là ${fmt(c - known)}`],
          }
        : {
            title: 'Đếm lên từng chặng',
            steps: [
              ...(known % 10 ? [`Từ ${fmt(known)} lên ${fmt(known - (known % 10) + 10)}: cần ${hl(10 - (known % 10))}`] : []),
              `Từ ${fmt(known % 10 ? known - (known % 10) + 10 : known)} lên ${fmt(c)}: cần ${hl(c - (known % 10 ? known - (known % 10) + 10 : known))}`,
              `Vậy số cần tìm là ${fmt(c - known)}`,
            ],
          },
    missingSubtrahend: (c: N, a: N): Method => ({
      title: 'Bớt đi bao nhiêu?',
      steps: [`${fmt(c)} bớt đi một số thì còn ${fmt(a)}`, `Số bớt đi là: ${expr(c, '−', a, '=', c - a)}`, `Thử lại: ${expr(c, '−', c - a, '=', a)} ✓`],
    }),
    missingSubtrahendAdd: (c: N, a: N): Method => ({
      title: 'Nghĩ phép cộng',
      steps: [`Nghĩ: ${fmt(a)} cộng mấy thì được ${fmt(c)}?`, `${fmt(a)} + ${hl(c - a)} = ${fmt(c)}`, `Vậy số cần tìm là ${fmt(c - a)}`],
    }),
    missingMinuend: (b: N, a: N): Method => ({
      title: 'Thêm lại phần đã bớt',
      steps: [`Một số bớt đi ${fmt(b)} thì còn ${fmt(a)}`, `Thêm lại ${fmt(b)} là ra số ban đầu: ${expr(a, '+', b, '=', a + b)}`, `Thử lại: ${expr(a + b, '−', b, '=', a)} ✓`],
    }),
    missingMinuendCheck: (b: N, a: N): Method => ({
      title: 'Hình dung bằng kẹo',
      steps: [`Có một số kẹo, ăn mất ${fmt(b)} cái, còn ${fmt(a)} cái`, `Lúc đầu có: ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)} cái`, `Vậy số cần tìm là ${fmt(a + b)}`],
    }),
    opBySize: (a: N, b: N, c: N, op: '+' | '−'): Method => ({
      title: 'Lớn lên hay nhỏ đi?',
      steps: [
        op === '+' ? `Từ ${fmt(a)} thành ${fmt(c)}: số lớn lên` : `Từ ${fmt(a)} còn ${fmt(c)}: số nhỏ đi`,
        op === '+' ? 'Lớn lên là phép cộng, nên điền dấu +' : 'Nhỏ đi là phép trừ, nên điền dấu −',
        `Thử lại: ${expr(a, op, b, '=', c)} ✓`,
      ],
    }),
    opTryEach: (a: N, b: N, op: '+' | '−'): Method => ({
      title: 'Thử từng dấu',
      steps: [
        `Thử dấu +: ${expr(a, '+', b, '=', a + b)} ${op === '+' ? '✓ đúng' : '✗ chưa đúng'}`,
        `Thử dấu −: ${expr(a, '−', b, '=', a - b)} ${op === '−' ? '✓ đúng' : '✗ chưa đúng'}`,
        `Vậy điền dấu ${op}`,
      ],
    }),

    // ----- So sánh -----
    compareShared: (s: N, y: N, z: N, cmp: string, left: string, right: string): Method => ({
      title: 'So sánh không cần tính',
      steps: [`Hai bên đều có ${fmt(s)}, bỏ qua số này`, `Chỉ cần so số còn lại: ${hl(y)} và ${hl(z)}`, `${expr(y, cmp, z)}`, `Vậy ${left} ${cmp} ${right}`],
    }),
    /** a + b so với a2 + b2, trong đó a2 = a + k. */
    compareTransfer: (a: N, b: N, a2: N, b2: N, cmp: string): Method => {
      const k = a2 - a
      return {
        title: 'Biến cho giống rồi so sánh',
        steps: [
          `Bên phải có ${fmt(a2)}. Thử biến ${fmt(a)} thành ${fmt(a2)}`,
          `${fmt(a)} cần thêm ${hl(k)}: lấy ${hl(k)} từ ${fmt(b)}, còn ${expr(b, '−', k, '=', b - k)}`,
          `Bên trái thành: ${fmt(a2)} + ${hl(b - k)}`,
          `Hai bên cùng có ${fmt(a2)}, chỉ cần so: ${hl(b - k)} ${cmp} ${hl(b2)}`,
          `Vậy ${expr(a, '+', b, cmp, a2, '+', b2)}`,
        ],
      }
    },
    compareSubShared: (a: N, b: N, c2: N, cmp: string): Method => ({
      title: 'So sánh không cần tính',
      steps: [
        `Hai bên đều bắt đầu từ ${fmt(a)}`,
        `Bên trái bớt ${hl(b)}, bên phải bớt ${hl(c2)}`,
        b === c2 ? 'Bớt bằng nhau thì còn lại bằng nhau' : `Bên ${b < c2 ? 'trái' : 'phải'} bớt ít hơn nên còn lại nhiều hơn`,
        `Vậy ${expr(a, '−', b, cmp, a, '−', c2)}`,
      ],
    }),
    computeBoth: (left: string, lv: N, right: string, rv: N, cmp: string): Method => ({
      title: 'Tính từng bên',
      steps: [`Tính bên trái: ${left} = ${fmt(lv)}`, `Tính bên phải: ${right} = ${fmt(rv)}`, `So sánh: ${expr(lv, cmp, rv)}`],
    }),

    // ----- Nhân -----
    timesCount: (a: N, b: N): Method => {
      // a × b là a được lấy b lần (theo sách giáo khoa Việt Nam).
      const swapped = b > 5 && a <= 5
      const [k, n] = swapped ? [b, a] : [a, b]
      const list = Array.from({ length: n }, (_, i) => fmt(k * (i + 1)))
      return {
        title: 'Đếm thêm',
        steps: [
          ...(swapped ? [`Đổi chỗ cho dễ đếm: ${expr(a, '×', b, '=', b, '×', a)}`] : []),
          `${fmt(k)} × ${fmt(n)} là ${fmt(k)} được lấy ${fmt(n)} lần`,
          `Đếm thêm ${fmt(k)}: ${list.join(', ')}`,
          `Vậy ${expr(a, '×', b, '=', a * b)}`,
        ],
      }
    },
    timesSplit: (a: N, b: N): Method => ({
      title: 'Tách thành 5 và phần còn lại',
      steps: [
        `Nhớ bảng 5: ${fmt(a)} × ${hl(5)} = ${fmt(a * 5)}`,
        `${fmt(b)} = ${hl(5)} + ${hl(b - 5)}, nên cần thêm ${fmt(a)} × ${hl(b - 5)}`,
        `${fmt(a)} × ${hl(b - 5)} = ${fmt(a * (b - 5))}`,
        `Cộng lại: ${expr(a * 5, '+', a * (b - 5), '=', a * b)}`,
      ],
    }),
    timesSwap: (a: N, b: N): Method => ({
      title: 'Đổi chỗ hai số',
      steps: [`Đổi chỗ hai số, kết quả không đổi`, `${expr(a, '×', b)} = ${expr(b, '×', a)}`, `Theo bảng nhân ${fmt(b)}: ${expr(b, '×', a, '=', a * b)}`],
    }),
    timesTen: (a: N, b: N): Method => ({
      title: 'Đi từ nhân 10',
      steps: [
        `Nhân 10 rất dễ: ${expr(a, '×', 10, '=', a * 10)}`,
        `${fmt(a)} × ${fmt(b)} ít hơn ${fmt(a)} × 10 đúng ${hl(10 - b)} lần ${fmt(a)}`,
        ...(10 - b > 1 ? [`${fmt(10 - b)} lần ${fmt(a)} là ${fmt(a * (10 - b))}`] : []),
        `${fmt(a * 10)} − ${hl(a * (10 - b))} = ${fmt(a * b)}`,
      ],
    }),
    timesDouble: (a: N, b: N): Method => ({
      title: 'Gấp đôi',
      steps: [`${fmt(b)} = ${fmt(b / 2)} + ${fmt(b / 2)}, nên tính ${fmt(a)} × ${fmt(b / 2)} trước`, `${expr(a, '×', b / 2, '=', (a * b) / 2)}`, `Gấp đôi: ${hl((a * b) / 2)} + ${hl((a * b) / 2)} = ${fmt(a * b)}`],
    }),
    timesNearby: (a: N, b: N): Method => ({
      title: 'Thêm một lần nữa',
      steps: [`Nhớ: ${expr(a, '×', b - 1, '=', a * (b - 1))}`, `${fmt(a)} × ${fmt(b)} là thêm ${hl(1)} lần ${fmt(a)} nữa`, `${fmt(a * (b - 1))} + ${hl(a)} = ${fmt(a * b)}`],
    }),

    // ----- Chia -----
    divideTimes: (c: N, a: N, b: N): Method => ({
      title: 'Nghĩ bảng nhân',
      steps: [`Nghĩ: ${fmt(a)} nhân mấy thì được ${fmt(c)}?`, `${fmt(a)} × ${hl(b)} = ${fmt(c)}`, `Vậy ${expr(c, '÷', a, '=', b)}`],
    }),
    divideRepeat: (c: N, a: N, b: N): Method => ({
      title: 'Bớt dần',
      steps: [`Mỗi lần bớt ${fmt(a)}: ${[c, ...Array.from({ length: b }, (_, i) => c - a * (i + 1))].map(fmt).join(' → ')}`, `Bớt được ${hl(b)} lần thì hết`, `Vậy ${expr(c, '÷', a, '=', b)}`],
    }),
    divideShare: (c: N, a: N, b: N): Method => ({
      title: 'Chia đều kẹo',
      steps: [`Chia đều ${fmt(c)} cái kẹo cho ${fmt(a)} bạn`, `Nếu mỗi bạn ${hl(b)} cái: ${fmt(a)} × ${hl(b)} = ${fmt(c)} ✓ vừa hết`, `Vậy ${expr(c, '÷', a, '=', b)}`],
    }),
    factorDivide: (known: N, c: N): Method => ({
      title: 'Dùng phép chia',
      steps: [`Cần tìm: ${fmt(known)} nhân mấy thì được ${fmt(c)}?`, `Lấy ${fmt(c)} chia ${fmt(known)}: ${expr(c, '÷', known, '=', c / known)}`, `Thử lại: ${expr(known, '×', c / known, '=', c)} ✓`],
    }),
    factorCount: (known: N, c: N): Method => {
      const n = c / known
      return {
        title: 'Đếm thêm',
        steps: [`Đếm thêm ${fmt(known)} cho tới ${fmt(c)}: ${Array.from({ length: n }, (_, i) => fmt(known * (i + 1))).join(', ')}`, `Đếm được ${hl(n)} lần`, `Vậy số cần tìm là ${fmt(n)}`],
      }
    },
    divisorTimes: (c: N, b: N, a: N): Method => ({
      title: 'Nghĩ bảng nhân',
      steps: [`Nghĩ: ${fmt(b)} nhân mấy thì được ${fmt(c)}?`, `${fmt(b)} × ${hl(a)} = ${fmt(c)}`, `Vậy ${expr(c, '÷', a, '=', b)}`],
    }),
    divisorDivide: (c: N, b: N, a: N): Method => ({
      title: 'Dùng phép chia',
      steps: [`${fmt(c)} chia cho mấy thì được ${fmt(b)}?`, `Lấy ${fmt(c)} chia ${fmt(b)}: ${expr(c, '÷', b, '=', a)}`, `Thử lại: ${expr(c, '÷', a, '=', b)} ✓`],
    }),

    // ----- Phép tính ngược -----
    inverseDivide: (a: N, b: N, divisor: N): Method => ({
      title: 'Phép chia ngược với phép nhân',
      steps: [`Biết ${expr(a, '×', b, '=', a * b)}`, `Lấy ${fmt(a * b)} chia ${fmt(divisor)} thì ra số còn lại`, `Vậy ${expr(a * b, '÷', divisor, '=', (a * b) / divisor)}`],
    }),
    inverseSwap: (a: N, b: N): Method => ({
      title: 'Đổi chỗ hai số',
      steps: [`Biết ${expr(a, '×', b, '=', a * b)}`, 'Đổi chỗ hai số, kết quả không đổi', `Vậy ${expr(b, '×', a, '=', a * b)}`],
    }),
    inverseCheck: (stmt: string): Method => ({ title: 'Thử lại', steps: [`${stmt} ✓ đúng rồi`] }),
    inverseCheckMul: (q: N, d: N, c: N): Method => ({ title: 'Thử lại bằng phép nhân', steps: [`Thử lại: ${expr(q, '×', d, '=', c)} ✓`, `Vậy ${expr(c, '÷', d, '=', q)}`] }),
    opMulDiv: (x: N, y: N, z: N, op: '×' | '÷'): Method => ({
      title: 'Lớn lên hay nhỏ đi?',
      steps: [
        op === '×' ? `Từ ${fmt(x)} thành ${fmt(z)}: lớn lên rất nhiều` : `Từ ${fmt(x)} còn ${fmt(z)}: nhỏ đi rất nhiều`,
        op === '×' ? 'Lớn lên nhiều như vậy thường là phép nhân' : 'Nhỏ đi nhiều như vậy thường là phép chia',
        `Thử lại: ${expr(x, op, y, '=', z)} ✓`,
      ],
    }),
    opFromFact: (a: N, b: N, x: N, y: N, z: N, op: '×' | '÷'): Method => ({
      title: 'Nhìn phép tính đã biết',
      steps: [`Biết ${expr(a, '×', b, '=', a * b)}`, op === '×' ? `Phép tính cần điền chính là phép nhân đó` : `Lấy ${fmt(a * b)} chia một số thì ra số kia`, `Vậy ${expr(x, op, y, '=', z)}`],
    }),

    // ----- Phát hiện phép tính sai -----
    checkEach: (lines: { text: string; ok: boolean; truth: N }[]): Method => ({
      title: 'Kiểm tra từng phép',
      steps: [
        ...lines.map((l) => (l.ok ? `${l.text}  ✓ đúng` : `${l.text}  ✗ sai, phải là ${fmt(l.truth)}`)),
        `Vậy phép sai là: ${lines.find((l) => !l.ok)!.text} ✗`,
      ],
    }),
    evenRule: (a: N, b: N, shown: N): Method => ({
      title: 'Mẹo số chẵn',
      steps: [`Trong ${expr(a, '×', b)} có số chẵn ${fmt(a % 2 === 0 ? a : b)}`, 'Nhân với số chẵn thì kết quả luôn là số chẵn', `${fmt(shown)} là số lẻ nên phép này sai`, `Đúng là ${expr(a, '×', b, '=', a * b)}`],
    }),
    fiveRule: (a: N, b: N, shown: N): Method => ({
      title: 'Mẹo bảng 5',
      steps: ['Nhân với 5 thì kết quả tận cùng là 0 hoặc 5', `${fmt(shown)} không tận cùng là 0 hay 5 nên sai`, `Đúng là ${expr(a, '×', b, '=', a * b)}`],
    }),
    wrongDivCheck: (c: N, a: N, shown: N): Method => ({
      title: 'Thử lại bằng phép nhân',
      steps: [`Thử lại: ${expr(shown, '×', a, '=', shown * a)}`, `${fmt(shown * a)} khác ${fmt(c)} nên ${expr(c, '÷', a, '=', shown)} sai`, `Đúng là ${expr(c, '÷', a, '=', c / a)}`],
    }),
    wrongNearby: (a: N, b: N, shown: N): Method => ({
      title: 'Tính từ phép gần đó',
      steps: [`Nhớ: ${expr(a, '×', b - 1, '=', a * (b - 1))}`, `Thêm 1 lần ${fmt(a)}: ${fmt(a * (b - 1))} + ${hl(a)} = ${fmt(a * b)}`, `${fmt(a * b)} khác ${fmt(shown)} nên phép này sai`],
    }),

    // ----- Suy luận từ phép tính gần đó -----
    nearbyMore: (a: N, b: N): Method => ({
      title: 'Thêm một lần nữa',
      steps: [`Biết ${expr(a, '×', b, '=', a * b)}`, `${fmt(a)} × ${fmt(b + 1)} là thêm ${hl(1)} lần ${fmt(a)} nữa`, `${fmt(a * b)} + ${hl(a)} = ${fmt(a * (b + 1))}`],
    }),
    nearbyLess: (a: N, b: N): Method => ({
      title: 'Bớt một lần',
      steps: [`Biết ${expr(a, '×', b, '=', a * b)}`, `${fmt(a)} × ${fmt(b - 1)} là bớt đi ${hl(1)} lần ${fmt(a)}`, `${fmt(a * b)} − ${hl(a)} = ${fmt(a * (b - 1))}`],
    }),
    nearbyDouble: (a: N, b: N): Method => ({
      title: 'Gấp đôi',
      steps: [`Biết ${expr(a, '×', b, '=', a * b)}`, `${fmt(b * 2)} gấp đôi ${fmt(b)}, nên kết quả cũng gấp đôi`, `${hl(a * b)} + ${hl(a * b)} = ${fmt(a * b * 2)}`],
    }),
    nearbyTwoMore: (a: N, b: N): Method => ({
      title: 'Thêm hai lần',
      steps: [`Biết ${expr(a, '×', b, '=', a * b)}`, `${fmt(a)} × ${fmt(b + 2)} là thêm ${hl(2)} lần ${fmt(a)} nữa`, `${fmt(a * b)} + ${hl(a)} + ${hl(a)} = ${fmt(a * (b + 2))}`],
    }),
  },
}

/** Lấy ngẫu nhiên một câu trong danh sách (dùng Math.random cho giao diện). */
export function randomLine(lines: readonly string[]): string {
  return lines[Math.floor(Math.random() * lines.length)]
}

export function withName(line: string, name: string): string {
  return line.replace('{name}', name)
}
