// Nội dung tiếng Việt cho Vương Quốc Hình (hình học và không gian).
// Nguyên tắc lời giải: mỗi bước làm một việc, giọng dẫn dắt, số / hình đang xét được tô màu bằng [[ ]].
import { expr, fmt } from '../math/format'
import type { Label, ShapeName, SolidName } from '../math/geometry'
import type { Method } from '../math/types'

type N = number
const hl = (n: N) => `[[${fmt(n)}]]`
const hs = (t: string) => `[[${t}]]`
const m = (title: string, ...steps: string[]): Method => ({ title, steps })
const count = (from: N, to: N) => Array.from({ length: to - from + 1 }, (_, i) => fmt(from + i)).join(', ')

export const LABEL_NAMES: Record<Label, string> = {
  tri: 'Hình tam giác',
  square: 'Hình vuông',
  rect: 'Hình chữ nhật',
  circle: 'Hình tròn',
  quad: 'Hình tứ giác',
  penta: 'Hình ngũ giác',
  hexa: 'Hình lục giác',
  rhombus: 'Hình thoi',
  para: 'Hình bình hành',
  trap: 'Hình thang',
}

/** Điều kiện để là hình đó. */
const LABEL_RULE: Record<Label, string> = {
  tri: 'có 3 cạnh',
  square: 'có 4 cạnh bằng nhau và 4 góc vuông',
  rect: 'có 4 góc vuông',
  circle: 'không có cạnh, viền cong đều',
  quad: 'có 4 cạnh',
  penta: 'có 5 cạnh',
  hexa: 'có 6 cạnh',
  rhombus: 'có 4 cạnh bằng nhau',
  para: 'có hai cặp cạnh đối diện song song',
  trap: 'có một cặp cạnh đối diện song song',
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** Mô tả từng bước để nhận ra một hình. */
function describe(name: ShapeName): string[] {
  const sides = (n: N) => `Đếm cạnh: hình có ${hl(n)} cạnh`
  switch (name) {
    case 'triangle':
    case 'equiTri':
    case 'rtriangle':
      return [sides(3), 'Hình có 3 cạnh, 3 góc là hình tam giác']
    case 'square':
      return [sides(4), `Bốn cạnh dài ${hs('bằng nhau')}`, `Bốn góc đều là ${hs('góc vuông')}`]
    case 'rect':
      return [sides(4), `Bốn góc đều là ${hs('góc vuông')}`, 'Hai cạnh dài bằng nhau, hai cạnh ngắn bằng nhau']
    case 'rhombus':
      return [sides(4), `Bốn cạnh dài ${hs('bằng nhau')}`, `Nhưng các góc ${hs('không vuông')}`]
    case 'parallelogram':
      return [sides(4), `Cạnh trên ${hs('song song')} cạnh dưới, cạnh trái song song cạnh phải`, 'Các góc không vuông']
    case 'trapezoid':
    case 'rtrap':
      return [sides(4), `Cạnh trên ${hs('song song')} cạnh dưới`, `Hai cạnh bên ${hs('không song song')}`]
    case 'quad':
    case 'kite':
      return [sides(4), 'Không có cặp cạnh nào song song']
    case 'pentagon':
    case 'house':
      return [sides(5), 'Hình có 5 cạnh là hình ngũ giác']
    case 'hexagon':
      return [sides(6), 'Hình có 6 cạnh là hình lục giác']
    case 'arrow':
      return [sides(7)]
    case 'circle':
    case 'heart':
      return [`Hình ${hs('không có cạnh')}, không có góc`, 'Đường viền cong đều, mọi điểm cách đều tâm']
  }
}

export const ANGLE_NAMES = ['Góc vuông', 'Góc nhọn', 'Góc tù', 'Góc bẹt'] as const
export type AngleKind = 'right' | 'acute' | 'obtuse' | 'straight'
export const ANGLE_INDEX: Record<AngleKind, N> = { right: 0, acute: 1, obtuse: 2, straight: 3 }

export const SOLID_NAMES: Record<SolidName, string> = {
  cube: 'Khối lập phương',
  box: 'Khối hộp chữ nhật',
  cylinder: 'Khối trụ',
  sphere: 'Khối cầu',
  cone: 'Khối nón',
}

const SOLID_LOOK: Record<SolidName, string> = {
  cube: '6 mặt đều là hình vuông bằng nhau',
  box: '6 mặt là hình chữ nhật',
  cylinder: 'hai đáy là hình tròn, thân tròn, lăn được',
  sphere: 'tròn đều mọi phía như quả bóng',
  cone: 'một đáy hình tròn và một đỉnh nhọn',
}

/** Đồ vật quen thuộc có dạng từng khối. */
export const SOLID_THINGS: Record<SolidName, string[]> = {
  cube: ['Con xúc xắc', 'Khối rubik'],
  box: ['Hộp sữa giấy', 'Viên gạch', 'Hộp bút'],
  cylinder: ['Lon nước ngọt', 'Cái cốc tròn', 'Hộp sữa bột tròn'],
  sphere: ['Quả bóng', 'Viên bi', 'Quả cam'],
  cone: ['Nón sinh nhật', 'Ốc quế kem', 'Cái nón lá'],
}

export type SolidCount = 'faces' | 'vertices' | 'edges'
const SOLID_COUNT_WORD: Record<SolidCount, string> = { faces: 'mặt', vertices: 'đỉnh', edges: 'cạnh' }

/** Mô tả các trục đối xứng của từng hình (bài đếm trục đối xứng). */
const AXES_TEXT: Partial<Record<ShapeName, string[]>> = {
  square: ['Gấp dọc ở giữa: khít ✓', 'Gấp ngang ở giữa: khít ✓', 'Gấp theo hai đường chéo: đều khít ✓'],
  rect: ['Gấp dọc ở giữa: khít ✓', 'Gấp ngang ở giữa: khít ✓', 'Gấp theo đường chéo: góc thò ra ngoài ✗'],
  rhombus: ['Gấp theo đường chéo dọc: khít ✓', 'Gấp theo đường chéo ngang: khít ✓', 'Gấp kiểu khác: không khít ✗'],
  equiTri: ['Ba cạnh bằng nhau', 'Từ mỗi đỉnh gấp xuống giữa cạnh đối diện: khít ✓', 'Có 3 đỉnh nên có 3 cách gấp khít'],
  triangle: ['Gấp dọc từ đỉnh xuống giữa đáy: khít ✓', 'Gấp kiểu khác: không khít ✗'],
  trapezoid: ['Gấp dọc ở giữa: khít ✓', 'Gấp ngang: đáy trên ngắn, đáy dưới dài, không khít ✗'],
  parallelogram: ['Gấp dọc: hai nửa lệch nhau ✗', 'Gấp ngang: hai nửa lệch nhau ✗', 'Gấp chéo: cũng không khít ✗'],
  rtriangle: ['Ba cạnh dài khác nhau', 'Gấp kiểu nào cũng không khít ✗'],
  pentagon: ['Năm cạnh bằng nhau', 'Từ mỗi đỉnh gấp xuống giữa cạnh đối diện: khít ✓', 'Có 5 đỉnh nên có 5 cách gấp khít'],
  hexagon: ['Nối hai đỉnh đối nhau: 3 đường gấp khít ✓', 'Nối giữa hai cạnh đối nhau: 3 đường gấp khít ✓', 'Cộng lại: 3 + 3 = 6'],
  heart: ['Gấp dọc ở giữa: khít ✓', 'Gấp kiểu khác: không khít ✗'],
  kite: ['Gấp dọc ở giữa: khít ✓', 'Gấp ngang: phần trên ngắn, phần dưới dài ✗'],
  house: ['Gấp dọc ở giữa: khít ✓', 'Gấp ngang: mái nhà không chồng lên thân nhà ✗'],
  arrow: ['Gấp ngang ở giữa: khít ✓', 'Gấp dọc: mũi tên và đuôi không giống nhau ✗'],
}

const WHERE: Record<'v' | 'h' | 'd' | 's', string> = { v: 'dọc', h: 'ngang', d: 'chéo', s: 'xiên' }

/** Đặc điểm dùng cho bài tìm hình khác biệt. */
export type OddFeature = 'sides' | 'right' | 'equal' | 'sym'

export const geometry = {
  types: {
    shape_name: { name: 'Nhận biết hình', instruction: 'Đây là hình gì?' },
    count_sides: { name: 'Đếm cạnh, góc, đỉnh', instruction: 'Đếm thật cẩn thận nhé!' },
    angle_type: { name: 'Góc vuông, nhọn, tù', instruction: 'Đây là góc gì?' },
    perimeter: { name: 'Chu vi', instruction: 'Tính chu vi của hình!' },
    symmetry: { name: 'Trục đối xứng', instruction: 'Đường nét đứt có phải trục đối xứng không?' },
    solid_shape: { name: 'Hình phẳng và hình khối', instruction: 'Đây là khối gì?' },
    area: { name: 'Diện tích', instruction: 'Tính diện tích của hình!' },
    odd_shape: { name: 'Tìm hình khác biệt', instruction: 'Hình nào khác ba hình còn lại?' },
    count_shapes: { name: 'Đếm hình ẩn', instruction: 'Có tất cả bao nhiêu hình?' },
    strategy_kingdom: { name: 'Chọn bước đầu tiên', instruction: 'Bước đầu tiên con sẽ làm gì?' },
    build_kingdom: { name: 'Tự xây lời giải', instruction: 'Tự làm từng bước nhé!' },
    better_kingdom: { name: 'Cách nào nhanh hơn?', instruction: 'Hai cách đều đúng. Cách nào nhanh hơn?' },
    bug_kingdom: { name: 'Tìm bước sai', instruction: 'Bước nào bị sai?' },
  },

  ask: {
    whichShape: (label: string) => `Hình nào là ${lower(label)}?`,
    sides: 'Hình này có mấy cạnh?',
    angles: 'Hình này có mấy góc?',
    vertices: 'Hình này có mấy đỉnh?',
    pairSides: 'Cả hai hình có tất cả mấy cạnh?',
    isRight: 'Đây có phải góc vuông không?',
    rightCount: 'Hình này có mấy góc vuông?',
    whichAxis: 'Hình nào có đường nét đứt là trục đối xứng?',
    axisCount: 'Hình này có mấy trục đối xứng?',
    whichSolid: 'Hình nào là hình khối?',
    whichFlat: 'Hình nào là hình phẳng?',
    thing: (solid: string) => `Vật nào có dạng ${lower(solid)}?`,
    solidCount: (solid: string, w: SolidCount) => `${solid} có mấy ${SOLID_COUNT_WORD[w]}?`,
    rotated: 'Hình nào là hình mẫu được xoay đi?',
    perimeter: 'Tính chu vi của hình!',
    rectWidth: 'Tìm chiều rộng hình chữ nhật!',
    squareSide: 'Tìm cạnh hình vuông!',
    area: 'Tính diện tích của hình!',
    gridArea: 'Hình được tô màu gồm bao nhiêu ô vuông?',
    triangles: 'Có tất cả bao nhiêu hình tam giác?',
    rects: 'Có tất cả bao nhiêu hình chữ nhật?',
    squares: 'Có tất cả bao nhiêu hình vuông?',
  },

  word: {
    side: 'cạnh',
    angle: 'góc',
    vertex: 'đỉnh',
    rightAngle: 'góc vuông',
    axis: 'trục',
    cell: 'ô vuông',
    shape: 'hình',
    perimeter: 'Chu vi',
    area: 'Diện tích',
    width: 'Chiều rộng',
    side1: 'Cạnh',
    yes: 'Có',
    no: 'Không',
    solidWord: SOLID_COUNT_WORD,
  },

  context: {
    perimeterIs: (p: N, u: string) => `Chu vi hình chữ nhật là ${fmt(p)} ${u}`,
    squarePerimeterIs: (p: N, u: string) => `Chu vi hình vuông là ${fmt(p)} ${u}`,
    areaIs: (a: N, u: string) => `Diện tích hình chữ nhật là ${fmt(a)} ${u}²`,
    equalSides: (n: N, a: N, u: string) => `Hình có ${fmt(n)} cạnh dài bằng nhau, mỗi cạnh ${fmt(a)} ${u}`,
    gridRows: 'Mỗi ô vuông là 1 ô',
  },

  hints: {
    shapeName: 'Đếm số cạnh, rồi nhìn các góc nhé!',
    whichShape: 'Nhớ lại hình đó có mấy cạnh, góc thế nào nhé!',
    count: 'Chọn một đỉnh làm mốc rồi đếm vòng quanh nhé!',
    pair: 'Đếm từng hình rồi cộng lại nhé!',
    angle: 'So góc này với góc của tờ giấy (góc vuông) xem!',
    rightCount: 'Lấy góc tờ giấy so với từng góc của hình nhé!',
    perimeter: 'Chu vi là tổng độ dài tất cả các cạnh!',
    rectPerimeter: 'Hình chữ nhật có 2 chiều dài và 2 chiều rộng!',
    squarePerimeter: 'Hình vuông có 4 cạnh bằng nhau!',
    reverse: 'Chu vi là 2 lần (dài + rộng), thử chia đôi trước xem!',
    squareReverse: 'Hình vuông có 4 cạnh bằng nhau, chia chu vi cho mấy?',
    symmetry: 'Tưởng tượng gấp hình theo đường nét đứt xem có khít không!',
    axisCount: 'Thử gấp dọc, gấp ngang, gấp chéo xem!',
    solid: 'Hình khối có thể cầm lên được, có độ dày!',
    solidName: 'Nhìn các mặt của khối: phẳng hay cong, vuông hay tròn?',
    solidCount: 'Đếm phía trước, phía sau rồi cộng lại nhé!',
    grid: 'Đếm số ô ở mỗi hàng, rồi đếm số hàng nhé!',
    area: 'Diện tích hình chữ nhật = chiều dài × chiều rộng',
    areaL: 'Cắt hình thành hai hình chữ nhật xem!',
    areaReverse: 'Chiều dài nhân mấy thì bằng diện tích?',
    odd: 'Đếm cạnh và nhìn góc của từng hình nhé!',
    rotate: 'Xoay hình mẫu trong đầu, nhưng không được lật nhé!',
    countShapes: 'Đếm hình nhỏ trước, rồi đến hình ghép nhé!',
    strategy: 'Loại những cách làm sai trước nhé!',
    build: 'Làm từng bước, điền kết quả vào ô trống nhé!',
    better: 'Đếm xem mỗi cách phải tính mấy lần!',
    bug: 'Tính lại từng bước xem bước nào không đúng!',
  },

  /** Câu mô tả cách bắt đầu (bài chọn bước đầu tiên). */
  strat: {
    addAll: 'Cộng độ dài tất cả các cạnh',
    mulTwo: 'Nhân hai cạnh với nhau',
    twoSides: 'Chỉ cộng hai cạnh',
    countSides: 'Đếm xem hình có mấy cạnh',
    addLW: 'Cộng chiều dài với chiều rộng',
    mulLW: 'Nhân chiều dài với chiều rộng',
    lenTimes4: 'Lấy chiều dài nhân 4',
    lenPlus2: 'Cộng chiều dài với 2',
    split: 'Cắt hình thành hai hình chữ nhật',
    bigMinus: 'Tính hình chữ nhật lớn rồi bớt phần khuyết',
    addAllL: 'Cộng độ dài tất cả các cạnh',
    longest: 'Nhân hai cạnh dài nhất với nhau',
    halfP: 'Chia đôi chu vi',
    pMinusL: 'Lấy chu vi trừ chiều dài',
    pDiv4: 'Lấy chu vi chia cho 4',
  },

  why: {
    addAll: 'chu vi là tổng độ dài các cạnh',
    mulTwo: 'nhân không cho ra độ dài đường bao quanh',
    twoSides: 'còn thiếu cạnh, chưa đi hết một vòng',
    countSides: 'biết số cạnh vẫn chưa biết độ dài',
    addLW: 'chu vi gồm 2 lần (dài + rộng)',
    mulLW: 'đó là cách tính diện tích',
    lenTimes4: 'chỉ hình vuông mới có 4 cạnh bằng nhau',
    lenPlus2: 'phải gấp đôi, không phải cộng 2',
    split: 'mỗi phần là hình chữ nhật, tính diện tích ngay được',
    bigMinus: 'hình lớn trừ đi góc bị khuyết là ra hình cần tìm',
    addAllL: 'đó là cách tính chu vi, không phải diện tích',
    longest: 'tính luôn cả phần bị khuyết',
    halfP: 'chu vi là 2 lần (dài + rộng), chia đôi được (dài + rộng)',
    pMinusL: 'chu vi có tới 2 chiều dài và 2 chiều rộng',
    pDiv4: 'chỉ hình vuông mới chia 4',
  },

  /** Câu dẫn cho các bước (dùng chung cho lời giải và bài tự xây). */
  step: {
    sum: 'Cộng: ',
    addLW: 'Dài + rộng: ',
    double: 'Gấp đôi: ',
    twoL: 'Hai chiều dài: ',
    twoW: 'Hai chiều rộng: ',
    half: 'Dài + rộng: ',
    width: 'Chiều rộng: ',
    side: 'Cạnh: ',
    part1: 'Phần 1: ',
    part2: 'Phần 2: ',
    total: 'Cộng lại: ',
    big: 'Hình lớn: ',
    cut: 'Phần khuyết: ',
    minus: 'Bớt đi: ',
    area: 'Diện tích: ',
    perimeter: 'Chu vi: ',
  },

  sol: {
    // ----- Nhận biết hình -----
    nameLook: (name: ShapeName, label: Label): Method => m('Nhìn cạnh và góc', ...describe(name), `Đó là ${hs(lower(LABEL_NAMES[label]))}`),
    nameEliminate: (label: Label, wrong: Label[]): Method =>
      m(
        'Loại trừ',
        ...wrong.map((w) => `${LABEL_NAMES[w]} ${LABEL_RULE[w]}: không khớp ✗`),
        `${LABEL_NAMES[label]} ${LABEL_RULE[label]}: khớp ✓`,
      ),
    whichLook: (label: Label, fig: string): Method =>
      m('Nhớ đặc điểm', `${LABEL_NAMES[label]} ${LABEL_RULE[label]}`, 'Tìm hình có đặc điểm đó', `Đó là ${hs(fig)}`),
    whichEliminate: (label: Label, wrong: { fig: string; label: Label }[], fig: string): Method =>
      m('Loại trừ', ...wrong.map((w) => `${hs(w.fig)} là ${lower(LABEL_NAMES[w.label])} ✗`), `${hs(fig)} là ${lower(LABEL_NAMES[label])} ✓`),

    // ----- Đếm cạnh, góc, đỉnh -----
    countRound: (n: N, what: 'side' | 'angle' | 'vertex', concave: boolean): Method =>
      m(
        'Đếm vòng quanh',
        what === 'side' ? `Chọn một ${hs('đỉnh')} (chấm tròn) làm mốc` : `Mỗi chấm tròn là một ${hs('đỉnh')}, mỗi đỉnh có một góc`,
        ...(concave ? ['Chú ý chỗ hình lõm vào, đừng bỏ sót cạnh ngắn'] : []),
        `Đi vòng một chiều, đếm: ${count(1, n)}`,
        'Về lại chỗ mốc thì dừng',
        `Hình có ${hl(n)} ${what === 'side' ? 'cạnh' : what === 'angle' ? 'góc' : 'đỉnh'}`,
      ),
    countSame: (n: N, what: 'side' | 'angle' | 'vertex'): Method =>
      m(
        'Cạnh, góc, đỉnh bằng nhau',
        'Hai cạnh gặp nhau ở một đỉnh, tạo thành một góc',
        'Nên hình có bao nhiêu cạnh thì có bấy nhiêu góc, bấy nhiêu đỉnh',
        `Đếm cạnh được ${hl(n)}, vậy có ${fmt(n)} ${what === 'side' ? 'cạnh' : what === 'angle' ? 'góc' : 'đỉnh'}`,
      ),
    pairAdd: (a: N, b: N): Method =>
      m('Đếm từng hình rồi cộng', `Hình thứ nhất có ${hl(a)} cạnh`, `Hình thứ hai có ${hl(b)} cạnh`, `Cộng lại: ${expr(a, '+', b, '=', a + b)}`),
    pairOn: (a: N, b: N): Method =>
      m('Đếm liền một mạch', `Đếm hình thứ nhất: ${count(1, a)}`, `Đếm tiếp hình thứ hai: ${count(a + 1, a + b)}`, `Tất cả có ${hl(a + b)} cạnh`),

    // ----- Góc -----
    angleSquare: (k: AngleKind): Method =>
      m(
        'Dùng ê ke',
        k === 'straight' ? `Hai cạnh của góc ${hs('thẳng hàng')} như một đường thẳng` : 'Đặt góc vuông của ê ke vào đỉnh, một cạnh trùng cạnh ê ke',
        k === 'right'
          ? `Cạnh kia cũng ${hs('trùng khít')} cạnh ê ke`
          : k === 'acute'
            ? `Cạnh kia nằm ${hs('bên trong')} ê ke: góc hẹp hơn góc vuông`
            : k === 'obtuse'
              ? `Cạnh kia nằm ${hs('bên ngoài')} ê ke: góc rộng hơn góc vuông`
              : 'Góc này rộng bằng hai góc vuông ghép lại',
        `Đó là ${hs(lower(ANGLE_NAMES[ANGLE_INDEX[k]]))}`,
      ),
    anglePaper: (k: AngleKind): Method =>
      m(
        'So với góc tờ giấy',
        'Góc của tờ giấy, góc bàn là góc vuông',
        k === 'right'
          ? 'Góc này mở ra vừa bằng góc tờ giấy'
          : k === 'acute'
            ? 'Góc này hẹp hơn góc tờ giấy'
            : k === 'obtuse'
              ? 'Góc này rộng hơn góc tờ giấy'
              : 'Góc này bằng hai góc tờ giấy đặt cạnh nhau',
        `Vậy đây là ${lower(ANGLE_NAMES[ANGLE_INDEX[k]])}`,
      ),
    isRight: (k: AngleKind, yes: boolean): Method =>
      m(
        'Dùng ê ke',
        'Đặt góc vuông của ê ke vào đỉnh, một cạnh trùng cạnh ê ke',
        k === 'right' ? `Cạnh kia cũng ${hs('trùng khít')} cạnh ê ke` : k === 'acute' ? `Cạnh kia nằm ${hs('bên trong')} ê ke` : `Cạnh kia nằm ${hs('bên ngoài')} ê ke`,
        yes ? `Vậy ${hs('đây là góc vuông')}` : `Vậy ${hs('không phải góc vuông')}`,
      ),
    rightCheck: (n: N, k: N): Method =>
      m(
        'Kiểm tra từng góc',
        `Hình có ${hl(n)} góc, lấy góc tờ giấy so lần lượt từng góc`,
        k > 0 ? `Góc vừa khít góc tờ giấy: ${hl(k)} góc ✓` : 'Không góc nào vừa khít góc tờ giấy ✗',
        ...(n > k ? [`${fmt(n - k)} góc còn lại hẹp hơn hoặc rộng hơn ✗`] : []),
        `Vậy có ${hl(k)} góc vuông`,
      ),
    rightKnow: (name: ShapeName, k: N): Method => {
      const say: Partial<Record<ShapeName, string>> = {
        rect: 'Hình chữ nhật có 4 góc vuông',
        square: 'Hình vuông có 4 góc vuông',
        rtriangle: 'Tam giác vuông có đúng 1 góc vuông',
        rtrap: 'Cạnh bên thẳng đứng vuông góc với hai đáy: 2 góc vuông',
        house: 'Thân nhà có 2 góc vuông ở chân tường, mái nhà không có góc vuông',
        parallelogram: 'Hình bình hành bị xô nghiêng nên không có góc vuông',
        rhombus: 'Hình thoi này bị xô nghiêng nên không có góc vuông',
        trapezoid: 'Hai cạnh bên đều nghiêng nên không có góc vuông',
        triangle: 'Tam giác này không có góc vuông',
        pentagon: 'Ngũ giác đều có các góc đều rộng hơn góc vuông',
      }
      return m('Nhớ đặc điểm hình', say[name] ?? '', `Vậy có ${hl(k)} góc vuông`)
    },

    // ----- Trục đối xứng -----
    foldOne: (axis: boolean, where: 'v' | 'h' | 'd' | 's'): Method =>
      m(
        'Gấp hình',
        `Tưởng tượng gấp hình theo đường nét đứt (đường ${WHERE[where]})`,
        axis ? `Hai nửa ${hs('chồng khít')} lên nhau` : `Hai nửa ${hs('không chồng khít')}, có phần thò ra`,
        axis ? 'Vậy đường nét đứt là trục đối xứng' : 'Vậy đường nét đứt không phải trục đối xứng',
      ),
    mirrorOne: (axis: boolean): Method =>
      m(
        'Soi gương',
        'Đặt một chiếc gương đứng trên đường nét đứt',
        axis ? 'Nửa hình trong gương giống hệt nửa còn lại ✓' : 'Nửa hình trong gương khác nửa còn lại ✗',
        axis ? `Đường nét đứt ${hs('là')} trục đối xứng` : `Đường nét đứt ${hs('không phải')} trục đối xứng`,
      ),
    whichAxis: (items: { fig: string; axis: boolean }[]): Method =>
      m('Gấp thử từng hình', ...items.map((it) => `${hs(it.fig)} ${it.axis ? 'gấp lại khít ✓' : 'gấp lại không khít ✗'}`)),
    axisCount: (name: ShapeName, k: N): Method => m('Gấp thử nhiều cách', ...(AXES_TEXT[name] ?? []), `Hình có ${hl(k)} trục đối xứng`),
    axisRule: (name: ShapeName, k: N): Method => {
      const facts: Partial<Record<ShapeName, string>> = {
        square: 'Hình vuông: 2 đường giữa + 2 đường chéo',
        rect: 'Hình chữ nhật chỉ gấp khít theo 2 đường giữa',
        rhombus: 'Hình thoi gấp khít theo 2 đường chéo',
        equiTri: 'Tam giác đều: mỗi đỉnh một trục',
        pentagon: 'Ngũ giác đều: mỗi đỉnh một trục',
        hexagon: 'Lục giác đều: 6 cạnh bằng nhau nên có 6 trục',
        parallelogram: 'Hình bình hành bị xô lệch nên không có trục nào',
        rtriangle: 'Tam giác có 3 cạnh khác nhau thì không có trục nào',
      }
      return m('Nhớ đặc điểm hình', facts[name] ?? 'Chỉ có một đường gấp làm hai nửa giống hệt nhau', `Vậy có ${hl(k)} trục đối xứng`)
    },

    // ----- Khối -----
    solidVsFlat: (fig: string, solid: boolean): Method =>
      m(
        'Phẳng hay khối',
        'Hình phẳng nằm gọn trên mặt giấy, chỉ có dài và rộng',
        'Hình khối có thêm độ dày, cầm lên được như cái hộp, quả bóng',
        solid ? `${hs(fig)} có độ dày: là hình khối ✓` : `${hs(fig)} nằm phẳng trên giấy: là hình phẳng ✓`,
      ),
    solidLook: (s: SolidName): Method => m('Nhìn các mặt', `Khối này ${SOLID_LOOK[s]}`, `Đó là ${hs(lower(SOLID_NAMES[s]))}`),
    solidThings: (s: SolidName, thing: string): Method =>
      m('Nghĩ đến đồ vật', `${SOLID_NAMES[s]}: ${SOLID_LOOK[s]}`, `${hs(thing)} cũng như vậy ✓`),
    solidEliminate: (s: SolidName, wrong: SolidName[]): Method =>
      m('Loại trừ', ...wrong.map((w) => `${SOLID_NAMES[w]}: ${SOLID_LOOK[w]} ✗`), `${SOLID_NAMES[s]}: ${SOLID_LOOK[s]} ✓`),
    faces: (): Method =>
      m('Đếm từng cặp mặt', `Mặt trước và mặt sau: ${hl(2)}`, `Mặt trên và mặt dưới: ${hl(2)}`, `Mặt trái và mặt phải: ${hl(2)}`, `Cộng lại: ${expr(2, '+', 2, '+', 2, '=', 6)}`),
    facesDice: (): Method => m('Nghĩ đến con xúc xắc', 'Con xúc xắc có các mặt từ 1 chấm đến 6 chấm', `Vậy có ${hl(6)} mặt`),
    vertices: (): Method => m('Đếm trên rồi dưới', `Mặt trên có ${hl(4)} đỉnh`, `Mặt dưới có ${hl(4)} đỉnh`, `Cộng lại: ${expr(4, '+', 4, '=', 8)}`),
    verticesTimes: (): Method => m('Hai mặt giống nhau', 'Mặt trên và mặt dưới giống nhau, mỗi mặt 4 đỉnh', `Có 2 mặt: ${expr(4, '×', 2, '=', 8)}`),
    edges: (): Method =>
      m('Đếm trên, dưới, đứng', `Mặt trên có ${hl(4)} cạnh`, `Mặt dưới có ${hl(4)} cạnh`, `Cạnh đứng nối hai mặt: ${hl(4)}`, `Cộng lại: ${expr(4, '+', 4, '+', 4, '=', 12)}`),
    edgesShared: (): Method =>
      m('Mỗi cạnh chung hai mặt', `Mỗi mặt có 4 cạnh, 6 mặt: ${expr(6, '×', 4, '=', 24)}`, 'Mỗi cạnh nằm chung giữa 2 mặt nên bị đếm 2 lần', `Chia đôi: ${expr(24, '÷', 2, '=', 12)}`),

    // ----- Tìm hình khác biệt -----
    oddBy: (common: string, other: string, fig: string): Method =>
      m('Tìm điểm chung', `Ba hình ${hs(common)}`, `Chỉ ${hs(fig)} ${other}`, `Vậy ${hs(fig)} khác ba hình còn lại`),
    oddEach: (items: { fig: string; text: string }[]): Method => m('Xem từng hình', ...items.map((it) => `${hs(it.fig)}: ${it.text}`)),
    rotated: (fig: string, wrong: string[]): Method =>
      m('Xoay trong đầu', 'Xoay hình mẫu (không lật) và so với từng hình', `${hs(fig)} chính là hình mẫu xoay đi ✓`, ...wrong.map((w) => `${hs(w)} xoay thế nào cũng không trùng ✗`)),
    rotatedMirror: (): Method =>
      m(
        'Xoay và lật khác nhau',
        'Xoay là quay hình trên mặt bàn, hình vẫn như cũ',
        'Lật là úp hình xuống như soi gương, hình bị ngược chiều',
        'Hình bị lật thì không xoay về hình mẫu được',
      ),

    // ----- Đếm hình ẩn -----
    countBySize: (rows: { size: string; n: N }[], what: string): Method =>
      m(
        'Đếm theo cỡ',
        ...rows.map((r) => `${r.size}: ${hl(r.n)} ${what}`),
        rows.length > 1 ? `Cộng lại: ${expr(...rows.flatMap((r, i) => (i === 0 ? [r.n] : ['+', r.n])), '=', rows.reduce((s, r) => s + r.n, 0))}` : `Có ${fmt(rows[0].n)} ${what}`,
      ),
    countTrick: (parts: N, what: string, fan: boolean): Method => {
      const terms = Array.from({ length: parts }, (_, i) => parts - i)
      return m(
        'Mẹo đếm nhanh',
        `${fan ? 'Cạnh đáy' : 'Hình'} được chia thành ${hl(parts)} phần nhỏ`,
        `Mỗi ${what} gồm vài phần liền nhau: ${fmt(parts)} cách chọn 1 phần, ${fmt(parts - 1)} cách chọn 2 phần, …`,
        `Cộng: ${expr(...terms.flatMap((t, i) => (i === 0 ? [t] : ['+', t])), '=', (parts * (parts + 1)) / 2)}`,
      )
    },
    countRectSizes: (cols: N, rows: N): Method => {
      const parts: { w: N; h: N; n: N }[] = []
      for (let h = 1; h <= rows; h++) for (let w = 1; w <= cols; w++) parts.push({ w, h, n: (cols - w + 1) * (rows - h + 1) })
      return m(
        'Đếm theo cỡ',
        ...parts.map((p) => `Cỡ ${fmt(p.w)} ô ngang, ${fmt(p.h)} ô dọc: ${hl(p.n)}`),
        `Cộng lại: ${expr(...parts.flatMap((p, i) => (i === 0 ? [p.n] : ['+', p.n])), '=', parts.reduce((s, p) => s + p.n, 0))}`,
      )
    },
    countRectTimes: (cols: N, rows: N, h: N, v: N): Method =>
      m(
        'Mẹo nhân',
        `Theo chiều ngang có ${fmt(cols)} cột: chọn được ${hl(h)} cách (như đếm dải ${fmt(cols)} phần)`,
        `Theo chiều dọc có ${fmt(rows)} hàng: chọn được ${hl(v)} cách`,
        `Mỗi cách ngang ghép với mỗi cách dọc: ${expr(h, '×', v, '=', h * v)}`,
      ),
    countSquares: (rows: { size: N; n: N }[]): Method =>
      m(
        'Đếm theo cỡ ô',
        ...rows.map((r) => `Hình vuông ${fmt(r.size)} × ${fmt(r.size)} ô: ${hl(r.n)}`),
        `Cộng lại: ${expr(...rows.flatMap((r, i) => (i === 0 ? [r.n] : ['+', r.n])), '=', rows.reduce((s, r) => s + r.n, 0))}`,
      ),
    countSquaresRow: (cols: N, rows: N): Method => {
      const parts: { size: N; n: N }[] = []
      for (let s = 1; s <= Math.min(cols, rows); s++) parts.push({ size: s, n: (cols - s + 1) * (rows - s + 1) })
      return m(
        'Dùng phép nhân',
        ...parts.map((p) => `Cỡ ${fmt(p.size)} ô: ${expr(cols - p.size + 1, '×', rows - p.size + 1, '=', p.n)}`),
        `Cộng lại: ${expr(...parts.flatMap((p, i) => (i === 0 ? [p.n] : ['+', p.n])), '=', parts.reduce((s, p) => s + p.n, 0))}`,
      )
    },

    // ----- Chu vi -----
    sumSides: (sides: N[], u: string): Method => {
      const steps = ['Chu vi là tổng độ dài các cạnh']
      let acc = sides[0]
      for (let i = 1; i < sides.length; i++) {
        steps.push(`Cộng: ${expr(acc, '+', sides[i], '=', acc + sides[i])}`)
        acc += sides[i]
      }
      steps.push(`Chu vi là ${hl(acc)} ${u}`)
      return m('Cộng các cạnh', ...steps)
    },
    rectLW: (a: N, b: N, u: string): Method =>
      m(
        '(Dài + rộng) × 2',
        'Hình chữ nhật có 2 chiều dài và 2 chiều rộng',
        `Dài + rộng: ${expr(a, '+', b, '=', a + b)}`,
        `Gấp đôi: ${expr(a + b, '×', 2, '=', (a + b) * 2)}`,
        `Chu vi là ${hl((a + b) * 2)} ${u}`,
      ),
    rectEach: (a: N, b: N, u: string): Method =>
      m('Hai dài, hai rộng', `Hai chiều dài: ${expr(a, '×', 2, '=', a * 2)}`, `Hai chiều rộng: ${expr(b, '×', 2, '=', b * 2)}`, `Cộng lại: ${expr(a * 2, '+', b * 2, '=', (a + b) * 2)}`, `Chu vi là ${hl((a + b) * 2)} ${u}`),
    squareTimes: (a: N, u: string): Method =>
      m('Cạnh × 4', 'Hình vuông có 4 cạnh bằng nhau', `Chu vi: ${expr(a, '×', 4, '=', a * 4)}`, `Chu vi là ${hl(a * 4)} ${u}`),
    equalTimes: (n: N, a: N, u: string): Method =>
      m('Dùng phép nhân', `Có ${fmt(n)} cạnh, mỗi cạnh ${fmt(a)} ${u}`, `Chu vi: ${expr(a, '×', n, '=', a * n)}`),
    repeatAdd: (n: N, a: N): Method =>
      m('Cộng dồn từng cạnh', `Cộng ${fmt(a)} liên tiếp ${fmt(n)} lần:`, Array.from({ length: n }, (_, i) => fmt(a * (i + 1))).join(' → ')),
    halfThenMinus: (p: N, a: N, u: string): Method =>
      m(
        'Chia đôi chu vi',
        'Chu vi gồm 2 lần (dài + rộng)',
        `Dài + rộng: ${expr(p, '÷', 2, '=', p / 2)}`,
        `Chiều rộng: ${expr(p / 2, '−', a, '=', p / 2 - a)}`,
        `Chiều rộng là ${hl(p / 2 - a)} ${u}`,
      ),
    minusTwoLengths: (p: N, a: N, u: string): Method =>
      m(
        'Bớt hai chiều dài',
        `Hai chiều dài: ${expr(a, '×', 2, '=', a * 2)}`,
        `Hai chiều rộng: ${expr(p, '−', a * 2, '=', p - a * 2)}`,
        `Một chiều rộng: ${expr(p - a * 2, '÷', 2, '=', (p - a * 2) / 2)}`,
        `Chiều rộng là ${hl((p - a * 2) / 2)} ${u}`,
      ),
    squareSide: (p: N, u: string): Method => m('Chia cho 4', 'Hình vuông có 4 cạnh bằng nhau', `Cạnh: ${expr(p, '÷', 4, '=', p / 4)}`, `Cạnh dài ${hl(p / 4)} ${u}`),
    squareThink: (p: N, u: string): Method =>
      m('Nghĩ phép nhân', `Nghĩ: cạnh nhân 4 bằng ${fmt(p)}`, `Thử: ${expr(p / 4, '×', 4, '=', p)}`, `Cạnh dài ${hl(p / 4)} ${u}`),

    // ----- Diện tích -----
    gridRows: (w: N, h: N): Method =>
      m(
        'Đếm theo hàng',
        `Mỗi hàng có ${hl(w)} ô`,
        `Có ${hl(h)} hàng`,
        `Cộng: ${expr(...Array.from({ length: h }, (_, i) => (i === 0 ? [w] : ['+', w])).flat(), '=', w * h)}`,
        `Có ${hl(w * h)} ô vuông`,
      ),
    gridTimes: (w: N, h: N): Method => m('Dùng phép nhân', `${fmt(h)} hàng, mỗi hàng ${fmt(w)} ô`, `Nhân: ${expr(w, '×', h, '=', w * h)}`, `Có ${hl(w * h)} ô vuông`),
    gridL: (W: N, H: N, cw: N, ch: N): Method => {
      const a1 = (W - cw) * H
      const a2 = cw * (H - ch)
      return m('Chia thành hai khối', `Phần bên trái: ${fmt(H)} hàng, mỗi hàng ${fmt(W - cw)} ô`, `Phần 1: ${expr(W - cw, '×', H, '=', a1)}`, `Phần 2: ${expr(cw, '×', H - ch, '=', a2)}`, `Cộng lại: ${expr(a1, '+', a2, '=', a1 + a2)}`)
    },
    gridLFull: (W: N, H: N, cw: N, ch: N): Method =>
      m('Lấy cả khung bớt góc', `Cả khung: ${expr(W, '×', H, '=', W * H)}`, `Góc trống: ${expr(cw, '×', ch, '=', cw * ch)}`, `Bớt đi: ${expr(W * H, '−', cw * ch, '=', W * H - cw * ch)}`),
    rectArea: (a: N, b: N, u: string): Method =>
      m('Dài × rộng', 'Diện tích hình chữ nhật = chiều dài × chiều rộng', `Diện tích: ${expr(a, '×', b, '=', a * b)}`, `Diện tích là ${hl(a * b)} ${u}²`),
    rectTiles: (a: N, b: N, u: string): Method =>
      m('Xếp ô vuông', `Mỗi hàng xếp được ${hl(a)} ô vuông 1 ${u}²`, `Xếp được ${hl(b)} hàng như thế`, `Số ô: ${expr(a, '×', b, '=', a * b)}`),
    squareArea: (a: N, u: string): Method =>
      m('Cạnh × cạnh', 'Diện tích hình vuông = cạnh × cạnh', `Diện tích: ${expr(a, '×', a, '=', a * a)}`, `Diện tích là ${hl(a * a)} ${u}²`),
    lSplit: (W: N, H: N, cw: N, ch: N, u: string): Method => {
      const a1 = (W - cw) * H
      const a2 = cw * (H - ch)
      return m(
        'Cắt thành hai hình',
        'Kẻ một đường dọc, cắt hình thành hai hình chữ nhật',
        `Phần 1: ${expr(W - cw, '×', H, '=', a1)}`,
        `Phần 2: ${expr(cw, '×', H - ch, '=', a2)}`,
        `Cộng lại: ${expr(a1, '+', a2, '=', a1 + a2)}`,
        `Diện tích là ${hl(a1 + a2)} ${u}²`,
      )
    },
    lBig: (W: N, H: N, cw: N, ch: N, u: string): Method =>
      m(
        'Hình lớn bớt góc khuyết',
        'Vẽ thêm góc khuyết cho thành hình chữ nhật lớn',
        `Hình lớn: ${expr(W, '×', H, '=', W * H)}`,
        `Phần khuyết: ${expr(cw, '×', ch, '=', cw * ch)}`,
        `Bớt đi: ${expr(W * H, '−', cw * ch, '=', W * H - cw * ch)}`,
        `Diện tích là ${hl(W * H - cw * ch)} ${u}²`,
      ),
    areaReverse: (s: N, a: N, u: string): Method =>
      m('Nghĩ phép nhân', `Nghĩ: ${fmt(a)} × ? = ${fmt(s)}`, `Chiều rộng: ${expr(s, '÷', a, '=', s / a)}`, `Chiều rộng là ${hl(s / a)} ${u}`),
    areaCheck: (s: N, a: N, u: string): Method =>
      m('Thử lại', `Thử chiều rộng ${fmt(s / a)} ${u}`, `Diện tích: ${expr(a, '×', s / a, '=', s)} ✓`, `Đúng bằng ${fmt(s)} ${u}², vậy chiều rộng là ${hl(s / a)} ${u}`),

    // ----- Bài tư duy -----
    stepByStep: (steps: string[]): Method => ({ title: 'Làm từng bước', steps }),
    strategyWhy: (good: string, reason: string, wrong: { text: string; why: string }[]): Method => ({
      title: 'Vì sao chọn cách này',
      steps: [`"${good}": ${reason} ✓`, ...wrong.map((w) => `"${w.text}": ${w.why} ✗`)],
    }),
  },
}

export type Geometry = typeof geometry
