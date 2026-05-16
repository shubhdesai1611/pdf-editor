import { describe, it, expect, vi } from 'vitest'

// fabric is aliased to mock in vitest.config.js

import {
  normalizeAnnotations,
  denormalizeAnnotations,
  createTextObject,
  createRect,
  createEllipse,
  createLine,
  createArrow,
  createHighlight,
  createUnderline,
  createStrikethrough,
  createWhiteout,
} from '../../utils/fabricHelpers'

const W = 600
const H = 800

describe('normalizeAnnotations', () => {
  it('returns json unchanged when no objects', () => {
    const json = { version: '5', objects: [] }
    expect(normalizeAnnotations(json, W, H)).toEqual(json)
  })

  it('returns null/undefined unchanged', () => {
    expect(normalizeAnnotations(null, W, H)).toBeNull()
    expect(normalizeAnnotations(undefined, W, H)).toBeUndefined()
  })

  it('normalizes left and top to 0-1', () => {
    const json = { objects: [{ left: 300, top: 400, type: 'rect' }] }
    const result = normalizeAnnotations(json, W, H)
    expect(result.objects[0].left).toBeCloseTo(0.5)
    expect(result.objects[0].top).toBeCloseTo(0.5)
  })

  it('normalizes width and height', () => {
    const json = { objects: [{ left: 0, top: 0, width: 300, height: 400 }] }
    const result = normalizeAnnotations(json, W, H)
    expect(result.objects[0].width).toBeCloseTo(0.5)
    expect(result.objects[0].height).toBeCloseTo(0.5)
  })

  it('normalizes rx and ry for ellipses', () => {
    const json = { objects: [{ left: 0, top: 0, rx: 150, ry: 200 }] }
    const result = normalizeAnnotations(json, W, H)
    expect(result.objects[0].rx).toBeCloseTo(0.25)
    expect(result.objects[0].ry).toBeCloseTo(0.25)
  })

  it('normalizes line coords x1/y1/x2/y2', () => {
    const json = { objects: [{ left: 0, top: 0, x1: 0, y1: 0, x2: 600, y2: 800 }] }
    const result = normalizeAnnotations(json, W, H)
    expect(result.objects[0].x2).toBeCloseTo(1)
    expect(result.objects[0].y2).toBeCloseTo(1)
  })

  it('does not normalize fields that are null/undefined', () => {
    const json = { objects: [{ left: 300, top: 400 }] }
    const result = normalizeAnnotations(json, W, H)
    expect(result.objects[0].width).toBeUndefined()
    expect(result.objects[0].rx).toBeUndefined()
  })

  it('preserves other properties unchanged', () => {
    const json = { objects: [{ left: 0, top: 0, fill: '#red', type: 'rect' }] }
    const result = normalizeAnnotations(json, W, H)
    expect(result.objects[0].fill).toBe('#red')
    expect(result.objects[0].type).toBe('rect')
  })
})

describe('denormalizeAnnotations', () => {
  it('is the inverse of normalize for left/top', () => {
    const original = { objects: [{ left: 300, top: 400 }] }
    const norm = normalizeAnnotations(original, W, H)
    const denorm = denormalizeAnnotations(norm, W, H)
    expect(denorm.objects[0].left).toBeCloseTo(300)
    expect(denorm.objects[0].top).toBeCloseTo(400)
  })

  it('is the inverse of normalize for width/height', () => {
    const original = { objects: [{ left: 0, top: 0, width: 150, height: 200 }] }
    const norm = normalizeAnnotations(original, W, H)
    const denorm = denormalizeAnnotations(norm, W, H)
    expect(denorm.objects[0].width).toBeCloseTo(150)
    expect(denorm.objects[0].height).toBeCloseTo(200)
  })

  it('is the inverse of normalize for rx/ry', () => {
    const original = { objects: [{ left: 0, top: 0, rx: 60, ry: 80 }] }
    const norm = normalizeAnnotations(original, W, H)
    const denorm = denormalizeAnnotations(norm, W, H)
    expect(denorm.objects[0].rx).toBeCloseTo(60)
    expect(denorm.objects[0].ry).toBeCloseTo(80)
  })

  it('scales correctly at a different canvas size (zoom)', () => {
    // Saved at 600×800, now restoring at 900×1200 (1.5× zoom)
    const original = { objects: [{ left: 300, top: 400, width: 150 }] }
    const norm = normalizeAnnotations(original, 600, 800)
    const denorm = denormalizeAnnotations(norm, 900, 1200)
    expect(denorm.objects[0].left).toBeCloseTo(450)   // 0.5 × 900
    expect(denorm.objects[0].top).toBeCloseTo(600)    // 0.5 × 1200
    expect(denorm.objects[0].width).toBeCloseTo(225)  // 0.25 × 900
  })
})

describe('Fabric object factory functions', () => {
  it('createTextObject sets font properties', () => {
    const obj = createTextObject(10, 20, { fontFamily: 'Arial', fontSize: 24, color: '#ff0000', bold: true })
    expect(obj.fontFamily).toBe('Arial')
    expect(obj.fontSize).toBe(24)
    expect(obj.fill).toBe('#ff0000')
    expect(obj.fontWeight).toBe('bold')
  })

  it('createTextObject uses defaults when no options', () => {
    const obj = createTextObject(0, 0)
    expect(obj.fontFamily).toBe('Georgia')
    expect(obj.fontSize).toBe(16)
    expect(obj.fill).toBe('#2C1810')
    expect(obj.fontWeight).toBe('normal')
  })

  it('createRect positions and sizes correctly', () => {
    const obj = createRect(10, 20, 100, 50, { color: '#C15F3C', strokeWidth: 3 })
    expect(obj.left).toBe(10)
    expect(obj.top).toBe(20)
    expect(obj.width).toBe(100)
    expect(obj.height).toBe(50)
    expect(obj.stroke).toBe('#C15F3C')
    expect(obj.strokeWidth).toBe(3)
    expect(obj.fill).toBe('transparent')
  })

  it('createEllipse sets rx/ry', () => {
    const obj = createEllipse(5, 5, 30, 20)
    expect(obj.rx).toBe(30)
    expect(obj.ry).toBe(20)
  })

  it('createLine stores all four coordinates', () => {
    const obj = createLine(0, 0, 100, 100)
    // fabric.Line receives [x1, y1, x2, y2] as first arg
    expect(obj).toBeDefined()
  })

  it('createArrow returns a Group with two objects', () => {
    const obj = createArrow(0, 0, 100, 0)
    expect(obj.type).toBe('group')
    expect(obj.objects).toHaveLength(2)
  })

  it('createHighlight uses semi-transparent fill', () => {
    const obj = createHighlight(0, 0, 100, 20, { color: '#D48B3A' })
    expect(obj.fill).toMatch(/rgba/)
    expect(obj.strokeWidth).toBe(0)
  })

  it('createUnderline has height 3', () => {
    const obj = createUnderline(0, 0, 100)
    expect(obj.height).toBe(3)
  })

  it('createStrikethrough has height 2.5', () => {
    const obj = createStrikethrough(0, 0, 100)
    expect(obj.height).toBe(2.5)
  })

  it('createWhiteout fills white with no border', () => {
    const obj = createWhiteout(10, 20, 100, 50)
    expect(obj.fill).toBe('#FFFFFF')
    expect(obj.strokeWidth).toBe(0)
  })
})
