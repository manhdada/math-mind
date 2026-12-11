/** Định dạng số theo chuẩn Việt Nam: dấu chấm phân cách hàng nghìn (1.200). */
export function fmt(n: number): string {
  const negative = n < 0
  const [intPart, decPart] = Math.abs(n).toString().split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return (negative ? '−' : '') + grouped + (decPart ? ',' + decPart : '')
}

/** Ghép các phần tử biểu thức thành chuỗi hiển thị, số được định dạng chuẩn VN. */
export function expr(...parts: (number | string)[]): string {
  return parts.map((p) => (typeof p === 'number' ? fmt(p) : p)).join(' ')
}

/** Chuyển ký tự bàn phím vật lý sang ký hiệu toán học chuẩn. */
export function normalizeSymbol(key: string): string | null {
  switch (key) {
    case '+':
      return '+'
    case '-':
    case '−':
      return '−'
    case '*':
    case 'x':
    case 'X':
    case '×':
      return '×'
    case '/':
    case ':':
    case '÷':
      return '÷'
    case '<':
    case '>':
    case '=':
      return key
    default:
      return null
  }
}
