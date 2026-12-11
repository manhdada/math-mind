// Hình và màu dùng trong các bài quy luật. Mỗi hình là một token dạng "@circle-red".

export const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart'] as const
export const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'] as const
export type ShapeKind = (typeof SHAPES)[number]
export type ShapeColor = (typeof COLORS)[number]

export interface ShapeItem {
  shape: ShapeKind
  color: ShapeColor
}

export const SHAPE_TOKEN = /@(circle|square|triangle|star|heart)-(red|blue|green|yellow|purple|orange)/

export function shapeToken(s: ShapeItem): string {
  return `@${s.shape}-${s.color}`
}

export function parseShape(token: string): ShapeItem | null {
  const m = token.match(new RegExp(`^${SHAPE_TOKEN.source}$`))
  return m ? { shape: m[1] as ShapeKind, color: m[2] as ShapeColor } : null
}

export function isShapeToken(token: string): boolean {
  return parseShape(token) !== null
}
