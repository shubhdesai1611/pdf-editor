export function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return { r, g, b }
}

export function withOpacity(hex, alpha) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r},${g},${b},${alpha})`
}

export const PRESET_COLORS = [
  '#2C1810',
  '#C15F3C',
  '#D48B3A',
  '#3D7A5F',
  '#2E5B8A',
  '#7B3F8C',
  '#C13C3C',
  '#FAF6F0',
]
