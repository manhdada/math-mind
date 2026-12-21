// Kiểu dữ liệu dùng chung cho bộ máy toán học.

export type Skill = 'addsub' | 'muldiv' | 'pattern' | 'geometry'

export type QuestionType =
  // Nhóm 1 — Làng Số Học
  | 'add_sub_20'
  | 'add_sub_100'
  | 'make_target'
  | 'chain_add'
  | 'round_adjust'
  | 'missing_number'
  | 'compare_ways'
  // Nhóm 2 — Rừng Phép Nhân
  | 'times_table'
  | 'division_table'
  | 'missing_factor'
  | 'inverse_op'
  | 'spot_wrong'
  | 'derive_nearby'
  // Nhóm 3 — Lâu Đài Logic
  | 'next_in_seq'
  | 'missing_in_seq'
  | 'grow_shrink'
  | 'alternating'
  | 'shape_pattern'
  | 'odd_one_out'
  // Nhóm 4 — Vương Quốc Hình
  | 'shape_name'
  | 'count_sides'
  | 'angle_type'
  | 'perimeter'
  | 'symmetry'
  | 'solid_shape'
  | 'area'
  | 'odd_shape'
  | 'count_shapes'
  // Bài tư duy giải toán (xen kẽ trong cả 3 khu vực)
  | 'strategy_village'
  | 'build_village'
  | 'better_village'
  | 'bug_village'
  | 'strategy_forest'
  | 'build_forest'
  | 'better_forest'
  | 'bug_forest'
  | 'strategy_castle'
  | 'build_castle'
  | 'better_castle'
  | 'bug_castle'
  | 'strategy_kingdom'
  | 'build_kingdom'
  | 'better_kingdom'
  | 'bug_kingdom'

export type Difficulty = 1 | 2 | 3

/** Ký hiệu phép tính hiển thị theo chuẩn toán học. */
export type Operator = '+' | '−' | '×' | '÷'
export type Comparison = '<' | '>' | '='

/** Một phần tử của biểu thức hiển thị. `BLANK` là ô trẻ cần điền. */
export const BLANK = '__' as const
export type Token = string

export type AnswerKind = 'number' | 'operator' | 'compare' | 'choice'

export interface KeypadConfig {
  digits: boolean
  operators: Operator[]
  comparisons: boolean
  /** Số ký tự tối đa trẻ có thể nhập. */
  maxLength: number
}

export interface Method {
  title: string
  steps: string[]
}

/** Một bước trong lời giải trẻ tự xây: hoặc chỉ là lời dẫn, hoặc có một ô trống cần điền số. */
export type BuildStep = { text: string } | { before: string; answer: string; after?: string }

export interface Question {
  id: string
  /** Chữ ký nội dung câu hỏi, dùng để tránh lặp và đếm biến thể. */
  key: string
  skill: Skill
  type: QuestionType
  difficulty: Difficulty
  /** Lời hướng dẫn ngắn phía trên câu hỏi. */
  instruction: string
  /** Dữ kiện phụ, ví dụ "Biết 6 × 7 = 42". */
  context?: string[]
  /** Biểu thức hiển thị, có đúng một BLANK (trừ dạng chọn đáp án). */
  equation: Token[]
  answerKind: AnswerKind
  /** Đáp án chuẩn: số dạng chuỗi ("85"), ký hiệu ("×", ">") hoặc chỉ số lựa chọn ("2"). */
  answer: string
  /** Các phương án lựa chọn (không trùng, luôn chứa đáp án). */
  options: string[]
  keypad: KeypadConfig
  hint: string
  /** methods[0] là cách giải chính, phần còn lại là "Thử cách khác". */
  methods: Method[]
  xp: number
  /** Cách trình bày: 'sequence' hiển thị dãy số / dãy hình thành các ô. */
  layout?: 'sequence'
  /**
   * Lời giải để trẻ tự xây từng bước. Với câu điền số: đây là cách trả lời chính.
   * Với câu chọn (chọn bước đầu tiên): trẻ chọn xong thì làm tiếp các bước này.
   */
  build?: BuildStep[]
  /** Hai cách giải để so sánh (Cách A, Cách B). */
  panels?: Method[]
  /** Hình vẽ minh họa (token "{g:...}", xem math/geometry.ts), hiện phía trên phép tính. */
  figure?: string[]
}

export type Rng = () => number
