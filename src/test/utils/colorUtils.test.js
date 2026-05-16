import { describe, it, expect } from 'vitest'
import { hexToRgb, withOpacity, PRESET_COLORS } from '../../utils/colorUtils'

describe('hexToRgb', () => {
  it('converts black', () => {
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 })
  })

  it('converts white', () => {
    expect(hexToRgb('#ffffff')).toEqual({ r: 255, g: 255, b: 255 })
  })

  it('converts ink color #2C1810', () => {
    expect(hexToRgb('#2C1810')).toEqual({ r: 44, g: 24, b: 16 })
  })

  it('converts terracotta #C15F3C', () => {
    expect(hexToRgb('#C15F3C')).toEqual({ r: 193, g: 95, b: 60 })
  })

  it('handles uppercase and lowercase hex', () => {
    expect(hexToRgb('#ff0000')).toEqual(hexToRgb('#FF0000'))
  })
})

describe('withOpacity', () => {
  it('returns rgba string', () => {
    expect(withOpacity('#000000', 1)).toBe('rgba(0,0,0,1)')
  })

  it('applies fractional alpha', () => {
    expect(withOpacity('#ffffff', 0.5)).toBe('rgba(255,255,255,0.5)')
  })

  it('applies zero alpha', () => {
    expect(withOpacity('#2C1810', 0)).toBe('rgba(44,24,16,0)')
  })

  it('works with terracotta at 0.35', () => {
    expect(withOpacity('#C15F3C', 0.35)).toBe('rgba(193,95,60,0.35)')
  })
})

describe('PRESET_COLORS', () => {
  it('has 8 entries', () => {
    expect(PRESET_COLORS).toHaveLength(8)
  })

  it('all entries are valid hex strings', () => {
    PRESET_COLORS.forEach((c) => {
      expect(c).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })
  })
})
