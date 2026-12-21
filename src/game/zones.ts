// Định nghĩa thế giới trò chơi: khu vực và các màn chơi.
import { vi } from '../content/vi-content'
import type { Difficulty, QuestionType } from '../math/types'

export type ZoneId = 'village' | 'forest' | 'castle' | 'cave' | 'kingdom' | 'tower'
export type ZoneStatus = 'open' | 'locked' | 'soon'

export interface Stage {
  id: string
  zone: ZoneId
  /** Thứ tự trong khu vực, từ 0 đến 11. */
  order: number
  kind: 'normal' | 'boss'
  /** Số hiển thị: Màn 1–10 hoặc Boss 1–2. */
  label: number
  types: QuestionType[]
  difficulty: Difficulty
  /** Số câu hỏi (màn thường) hoặc máu của Boss. */
  questions: number
  bossId?: string
  /** Giới hạn thời gian mềm của Boss (giây). */
  timeLimit?: number
  /** Các dạng bài tư duy giải toán được xen kẽ vào màn thường. */
  thinking?: QuestionType[]
}

export interface Zone {
  id: ZoneId
  status: ZoneStatus
  name: string
  desc: string
  /** Màu chủ đạo [nhạt, đậm]. */
  colors: [string, string]
  stages: Stage[]
}

type StageSpec = [QuestionType[], Difficulty, number]

/** Bài tư duy của từng khu vực: chọn bước đầu tiên, tự xây lời giải, cách nào nhanh hơn, tìm bước sai. */
const THINKING: Partial<Record<ZoneId, QuestionType[]>> = {
  village: ['strategy_village', 'build_village', 'better_village', 'bug_village'],
  forest: ['strategy_forest', 'build_forest', 'better_forest', 'bug_forest'],
  castle: ['strategy_castle', 'build_castle', 'better_castle', 'bug_castle'],
  kingdom: ['strategy_kingdom', 'build_kingdom', 'better_kingdom', 'bug_kingdom'],
}

function buildStages(zone: ZoneId, normal: StageSpec[], bosses: StageSpec[]): Stage[] {
  const stages: Stage[] = []
  let order = 0
  normal.forEach(([types, difficulty, questions], i) => {
    const thinking = THINKING[zone]
    stages.push({ id: `${zone}-${i + 1}`, zone, order: order++, kind: 'normal', label: i + 1, types, difficulty, questions, ...(thinking ? { thinking } : {}) })
    if (i === 4 || i === 9) {
      const b = i === 4 ? 0 : 1
      const [btypes, bd, hp] = bosses[b]
      stages.push({
        id: `${zone}-boss${b + 1}`,
        zone,
        order: order++,
        kind: 'boss',
        label: b + 1,
        types: btypes,
        difficulty: bd,
        questions: hp,
        bossId: `${zone}${b + 1}`,
        timeLimit: hp * (bd === 3 ? 18 : 15),
      })
    }
  })
  return stages
}

const VILLAGE_STAGES = buildStages(
  'village',
  [
    [['add_sub_20'], 1, 5],
    [['make_target'], 1, 6],
    [['add_sub_20'], 2, 6],
    [['missing_number'], 1, 6],
    [['chain_add'], 1, 6],
    [['add_sub_100'], 1, 6],
    [['round_adjust'], 1, 6],
    [['make_target', 'add_sub_100'], 2, 7],
    [['compare_ways'], 2, 7],
    [['missing_number', 'round_adjust'], 3, 8],
  ],
  [
    [['add_sub_20', 'make_target', 'missing_number', 'chain_add'], 2, 8],
    [['add_sub_100', 'round_adjust', 'make_target', 'compare_ways', 'missing_number', 'chain_add'], 3, 10],
  ],
)

const FOREST_STAGES = buildStages(
  'forest',
  [
    [['times_table'], 1, 5],
    [['division_table'], 1, 6],
    [['missing_factor'], 1, 6],
    [['times_table'], 2, 6],
    [['inverse_op'], 1, 6],
    [['times_table'], 3, 6],
    [['derive_nearby'], 2, 6],
    [['spot_wrong'], 2, 6],
    [['division_table', 'missing_factor'], 3, 7],
    [['inverse_op', 'derive_nearby'], 3, 8],
  ],
  [
    [['times_table', 'division_table', 'missing_factor', 'inverse_op'], 2, 8],
    [['times_table', 'division_table', 'missing_factor', 'inverse_op', 'derive_nearby', 'spot_wrong'], 3, 10],
  ],
)

const CASTLE_STAGES = buildStages(
  'castle',
  [
    [['next_in_seq'], 1, 5],
    [['shape_pattern'], 1, 6],
    [['missing_in_seq'], 1, 6],
    [['odd_one_out'], 1, 6],
    [['alternating'], 1, 6],
    [['grow_shrink'], 2, 6],
    [['next_in_seq', 'missing_in_seq'], 2, 7],
    [['shape_pattern', 'odd_one_out'], 3, 7],
    [['alternating', 'next_in_seq'], 3, 7],
    [['missing_in_seq', 'grow_shrink', 'alternating'], 3, 8],
  ],
  [
    [['next_in_seq', 'shape_pattern', 'missing_in_seq', 'odd_one_out', 'alternating'], 2, 8],
    [['next_in_seq', 'missing_in_seq', 'grow_shrink', 'alternating', 'shape_pattern', 'odd_one_out'], 3, 10],
  ],
)

// Vương Quốc Hình: mỗi màn trộn nhiều kiểu tư duy hình học, độ khó tăng dần.
const KINGDOM_STAGES = buildStages(
  'kingdom',
  [
    [['shape_name'], 1, 5],
    [['count_sides'], 1, 6],
    [['angle_type'], 1, 6],
    [['perimeter'], 1, 6],
    [['symmetry', 'solid_shape'], 1, 6],
    [['area', 'odd_shape'], 1, 6],
    [['shape_name', 'solid_shape', 'angle_type'], 2, 7],
    [['perimeter', 'area', 'count_shapes'], 2, 7],
    [['shape_name', 'symmetry', 'odd_shape', 'solid_shape'], 3, 8],
    [['perimeter', 'area', 'count_shapes', 'count_sides', 'angle_type'], 3, 8],
  ],
  [
    [['shape_name', 'count_sides', 'angle_type', 'perimeter', 'symmetry', 'solid_shape'], 2, 8],
    [['shape_name', 'count_sides', 'angle_type', 'perimeter', 'symmetry', 'solid_shape', 'area', 'odd_shape', 'count_shapes'], 3, 10],
  ],
)

export const ZONES: Zone[] = [
  { id: 'village', status: 'open', ...vi.zones.village, colors: ['#ffe29a', '#ff9f43'], stages: VILLAGE_STAGES },
  { id: 'forest', status: 'open', ...vi.zones.forest, colors: ['#b8f2c9', '#20bf6b'], stages: FOREST_STAGES },
  { id: 'castle', status: 'open', ...vi.zones.castle, colors: ['#d6c8ff', '#8854d0'], stages: CASTLE_STAGES },
  { id: 'cave', status: 'locked', ...vi.zones.cave, colors: ['#bde4ff', '#2d98da'], stages: [] },
  { id: 'kingdom', status: 'open', ...vi.zones.kingdom, colors: ['#ffd3e8', '#e84393'], stages: KINGDOM_STAGES },
  { id: 'tower', status: 'soon', ...vi.zones.tower, colors: ['#e3e3e3', '#8a8a8a'], stages: [] },
]

export const ALL_STAGES: Stage[] = ZONES.flatMap((z) => z.stages)

export function getZone(id: ZoneId): Zone {
  const z = ZONES.find((zz) => zz.id === id)
  if (!z) throw new Error(`Không có khu vực ${id}`)
  return z
}

export function getStage(id: string): Stage {
  const s = ALL_STAGES.find((st) => st.id === id)
  if (!s) throw new Error(`Không có màn ${id}`)
  return s
}

export function nextStage(stage: Stage): Stage | undefined {
  return getZone(stage.zone).stages[stage.order + 1]
}

export function stageTitle(stage: Stage): string {
  return stage.kind === 'boss' ? vi.boss.names[stage.bossId!] : vi.levelSelect.level(stage.label)
}
