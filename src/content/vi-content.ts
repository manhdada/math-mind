/**
 * Toàn bộ chuỗi văn bản tiếng Việt hiển thị cho trẻ.
 * Nguyên tắc: câu ngắn (≤ 15 từ), giọng vui vẻ, khuyến khích, tránh thuật ngữ khó.
 * Số luôn được định dạng bằng `fmt` (dấu chấm hàng nghìn: 1.200).
 */
import { fmt } from '../math/format'
import type { Difficulty, QuestionType, Skill } from '../math/types'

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
  } satisfies Record<Skill, string>,

  badges: {
    first_steps: { name: 'Bước chân đầu tiên', desc: 'Hoàn thành màn chơi đầu tiên' },
    mental_math: { name: 'Nhà tính nhẩm', desc: 'Đúng 10 bài cộng trừ liên tiếp' },
    table_master: { name: 'Bậc thầy bảng nhân', desc: 'Đạt 3 sao toàn bộ Rừng Phép Nhân' },
    flexible_mind: { name: 'Tư duy linh hoạt', desc: 'Xem 10 cách giải khác nhau' },
    accuracy_warrior: { name: 'Chiến binh chính xác', desc: '5 màn liên tiếp không sai câu nào' },
    boss_hunter: { name: 'Thợ săn Boss', desc: 'Hạ gục Boss đầu tiên' },
    streak_3: { name: 'Chăm chỉ', desc: 'Luyện tập 3 ngày liên tiếp' },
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
  } as Record<QuestionType | 'missing_operator' | 'inverse_operator', { name: string; instruction: string }>,

  known: (e: string) => `Biết: ${e}`,

  /** Mẫu câu gợi ý theo dạng bài. */
  hints: {
    countOn: (big: N) => `Bắt đầu từ ${fmt(big)} rồi đếm thêm nhé!`,
    countBack: (a: N) => `Bắt đầu từ ${fmt(a)} rồi đếm lùi nhé!`,
    makeTen: (a: N, need: N) => `${fmt(a)} cần thêm ${fmt(need)} để được 10 đó!`,
    subThroughTen: (a: N, ones: N) => `Trừ ${fmt(ones)} trước để về ${fmt(a - ones)} nhé!`,
    tensThenOnes: 'Tính hàng chục trước, rồi hàng đơn vị nhé!',
    roundUp: (a: N, r: N) => `Thử làm tròn ${fmt(a)} thành ${fmt(r)} nhé!`,
    target: (t: N) => `Hai số cộng lại phải bằng ${fmt(t)}.`,
    target100: 'Hàng đơn vị cộng lại tròn chục, hàng chục đủ 100 nhé!',
    pairTen: 'Tìm hai số cộng lại bằng 10 trước nhé!',
    pairRound: 'Tìm các cặp số cộng lại tròn chục nhé!',
    addAll: 'Cộng lần lượt từng số một nhé!',
    inverseAdd: 'Dùng phép trừ để tìm số còn thiếu nhé!',
    inverseSub: 'Dùng phép cộng hoặc phép trừ để thử lại nhé!',
    whichOp: 'Kết quả lớn hơn hay nhỏ hơn số đầu tiên?',
    compareShared: 'Hai bên có số giống nhau đó. So sánh số còn lại!',
    compareTransfer: 'Thử chuyển một ít từ số này sang số kia!',
    compareSubShared: 'Cùng một số, trừ đi nhiều hơn thì còn ít hơn!',
    compareCompute: 'Tính từng bên rồi so sánh nhé!',
    timesCount: (a: N) => `Đếm thêm ${fmt(a)} mỗi lần nhé!`,
    timesSplit: (a: N, b: N, b1: N, b2: N) => `Thử tách: ${fmt(a)} × ${fmt(b)} = ${fmt(a)} × ${fmt(b1)} + ${fmt(a)} × ${fmt(b2)}`,
    timesSwap: 'Đổi chỗ hai số, kết quả không đổi!',
    divideThink: (a: N, c: N) => `${fmt(a)} nhân mấy thì được ${fmt(c)}?`,
    factorThink: (c: N, a: N) => `Thử lấy ${fmt(c)} chia cho ${fmt(a)} nhé!`,
    inverseUse: 'Phép nhân và phép chia là anh em đó!',
    inverseOperator: 'Kết quả lớn lên hay nhỏ đi?',
    spotCheck: 'Kiểm tra từng phép tính bằng bảng nhân nhé!',
    nearbyMore: (a: N) => `Nhiều hơn một lần ${fmt(a)} đó!`,
    nearbyLess: (a: N) => `Ít hơn một lần ${fmt(a)} đó!`,
    nearbyDouble: 'Gấp đôi kết quả đã biết nhé!',
    nearbyTwoMore: (a: N) => `Thêm hai lần ${fmt(a)} nhé!`,
  },

  /** Tên các cách giải (dùng cho phần giải thích và "Thử cách khác"). */
  methods: {
    countOn: 'Đếm thêm',
    countBack: 'Đếm lùi',
    swap: 'Đổi chỗ hai số',
    makeTen: 'Gom cho tròn 10',
    makeTenOther: 'Gom số kia cho tròn 10',
    throughTen: 'Trừ qua số 10',
    thinkAdd: 'Nghĩ phép cộng',
    thinkSub: 'Nghĩ phép trừ',
    tensFirst: 'Cộng hàng chục trước',
    onesFirst: 'Cộng hàng đơn vị',
    onesSub: 'Trừ hàng đơn vị',
    tensCount: 'Đếm theo chục',
    tensFirstSub: 'Trừ hàng chục trước',
    splitBoth: 'Tách cả hai số',
    roundAdjust: 'Làm tròn rồi điều chỉnh',
    transfer: 'Chuyển bớt cho tròn chục',
    splitTens: 'Tách hàng chục',
    addBoth: 'Thêm cùng một số vào hai bên',
    leftToRight: 'Cộng lần lượt',
    groupTen: 'Gom số tròn chục',
    bigFirst: 'Cộng số lớn trước',
    checkBack: 'Thử lại',
    compareOps: 'Thử từng dấu',
    sizeCheck: 'So sánh độ lớn',
    computeBoth: 'Tính từng bên',
    noCompute: 'So sánh không cần tính',
    timesCount: 'Đếm thêm',
    timesSplit: 'Tách thừa số',
    timesTen: 'Đi từ nhân 10',
    timesDouble: 'Gấp đôi',
    divideTimes: 'Nghĩ bảng nhân',
    divideRepeat: 'Trừ liên tiếp',
    divideEqual: 'Chia đều',
    familyFacts: 'Gia đình phép tính',
    checkEach: 'Kiểm tra từng phép',
    lastDigit: 'Mẹo chữ số tận cùng',
    nearbyAdd: 'Dựa vào phép tính đã biết',
    direct: 'Tính trực tiếp',
  },

  /** Mẫu câu ngắn dùng trong các bước giải. */
  steps: {
    split: (n: N, a: N, b: N) => `Tách ${fmt(n)} = ${fmt(a)} + ${fmt(b)}`,
    round: (n: N, r: N) => `Làm tròn ${fmt(n)} thành ${fmt(r)}`,
    moveFrom: (d: N, from: N, to: N) => `Lấy ${fmt(d)} từ ${fmt(from)} cho ${fmt(to)}`,
    addBack: (d: N) => `Vì bớt đi ${fmt(d)} nên thêm lại ${fmt(d)}`,
    takeBack: (d: N) => `Vì thêm ${fmt(d)} nên bớt lại ${fmt(d)}`,
    so: (e: string) => `Vậy ${e}`,
    tensAdd: (a: N, b: N) => `${fmt(a)} chục + ${fmt(b)} chục = ${fmt(a + b)} chục`,
    tensSub: (a: N, b: N) => `${fmt(a)} chục − ${fmt(b)} chục = ${fmt(a - b)} chục`,
    countList: (list: N[]) => list.map(fmt).join(', '),
    countTimes: (a: N, b: N) => `Đếm thêm ${fmt(a)}, đủ ${fmt(b)} lần`,
    countedTimes: (n: N) => `Đếm được ${fmt(n)} lần`,
    friendsOfTen: (a: N, b: N) => `${fmt(a)} và ${fmt(b)} là đôi bạn tạo thành 10`,
    shared: (s: N) => `Hai bên cùng có ${fmt(s)}`,
    subShared: (a: N) => `Hai bên cùng lấy ${fmt(a)} trừ đi`,
    lessTakenMoreLeft: 'Trừ đi ít hơn thì còn lại nhiều hơn',
    sameTotal: 'Chuyển qua lại thì tổng không đổi',
    biggerSo: 'Kết quả lớn hơn số đầu, nên là phép cộng',
    smallerSo: 'Kết quả nhỏ hơn số đầu, nên là phép trừ',
    opIs: (op: string) => `Vậy dấu cần điền là ${op}`,
    right: '✓ đúng',
    wrongNot: (should: N, got: N) => `phải là ${fmt(should)}, không phải ${fmt(got)} ✗`,
    evenRule: 'Nhân với số chẵn luôn được số chẵn',
    fiveRule: 'Nhân với 5 thì tận cùng là 0 hoặc 5',
    divideEqual: (c: N, a: N, b: N) => `Chia ${fmt(c)} thành ${fmt(a)} phần, mỗi phần ${fmt(b)}`,
    oneMore: (a: N) => `Thêm một lần ${fmt(a)}`,
    oneLess: (a: N) => `Bớt một lần ${fmt(a)}`,
    double: 'Gấp đôi kết quả',
    twoMore: (a: N) => `Thêm hai lần ${fmt(a)}`,
  },
}

/** Lấy ngẫu nhiên một câu trong danh sách (dùng Math.random cho giao diện). */
export function randomLine(lines: readonly string[]): string {
  return lines[Math.floor(Math.random() * lines.length)]
}

export function withName(line: string, name: string): string {
  return line.replace('{name}', name)
}
