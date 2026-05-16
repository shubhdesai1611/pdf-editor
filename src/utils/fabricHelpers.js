import { fabric } from 'fabric'
import { withOpacity } from './colorUtils'

export function createTextObject(x, y, options = {}) {
  return new fabric.IText('Click to edit', {
    left: x,
    top: y,
    fontFamily: options.fontFamily || 'Georgia',
    fontSize: options.fontSize || 16,
    fill: options.color || '#2C1810',
    fontWeight: options.bold ? 'bold' : 'normal',
    fontStyle: options.italic ? 'italic' : 'normal',
    selectable: true,
    editable: true,
  })
}

export function createRect(x, y, w, h, options = {}) {
  return new fabric.Rect({
    left: x,
    top: y,
    width: w,
    height: h,
    fill: options.fill || 'transparent',
    stroke: options.color || '#2C1810',
    strokeWidth: options.strokeWidth || 2,
    selectable: true,
  })
}

export function createEllipse(x, y, rx, ry, options = {}) {
  return new fabric.Ellipse({
    left: x,
    top: y,
    rx,
    ry,
    fill: options.fill || 'transparent',
    stroke: options.color || '#2C1810',
    strokeWidth: options.strokeWidth || 2,
    selectable: true,
  })
}

export function createLine(x1, y1, x2, y2, options = {}) {
  return new fabric.Line([x1, y1, x2, y2], {
    stroke: options.color || '#2C1810',
    strokeWidth: options.strokeWidth || 2,
    selectable: true,
  })
}

export function createArrow(x1, y1, x2, y2, options = {}) {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const len = Math.hypot(x2 - x1, y2 - y1)

  const line = new fabric.Line([0, 0, len - 14, 0], {
    stroke: options.color || '#2C1810',
    strokeWidth: options.strokeWidth || 2,
    originX: 'left',
    originY: 'center',
    top: 0,
    left: 0,
  })

  const head = new fabric.Triangle({
    width: 14,
    height: 14,
    fill: options.color || '#2C1810',
    originX: 'center',
    originY: 'center',
    left: len,
    top: 0,
    angle: 90,
  })

  return new fabric.Group([line, head], {
    left: x1,
    top: y1,
    angle,
    originX: 'left',
    originY: 'center',
    selectable: true,
  })
}

export function createHighlight(x, y, w, h, options = {}) {
  return new fabric.Rect({
    left: x,
    top: y,
    width: w,
    height: h,
    fill: withOpacity(options.color || '#D48B3A', 0.35),
    stroke: 'transparent',
    strokeWidth: 0,
    selectable: true,
    opacity: 1,
  })
}

export function createUnderline(x, y, w, options = {}) {
  return new fabric.Rect({
    left: x,
    top: y,
    width: w,
    height: 3,
    fill: options.color || '#2C1810',
    stroke: 'transparent',
    selectable: true,
  })
}

export function createStrikethrough(x, y, w, options = {}) {
  return new fabric.Rect({
    left: x,
    top: y,
    width: w,
    height: 2.5,
    fill: options.color || '#2C1810',
    stroke: 'transparent',
    selectable: true,
  })
}

export function createWhiteout(x, y, w, h) {
  return new fabric.Rect({
    left: x,
    top: y,
    width: w,
    height: h,
    fill: '#FFFFFF',
    stroke: 'transparent',
    strokeWidth: 0,
    selectable: true,
  })
}

// Normalize fabric JSON coords + dimensions to 0-1 fractions of canvas size.
// Covers left/top (position), width/height (rect/text), rx/ry (ellipse),
// and line coords (x1/y1/x2/y2).
export function normalizeAnnotations(json, width, height) {
  if (!json || !json.objects) return json
  return {
    ...json,
    objects: json.objects.map((obj) => {
      const n = { ...obj, left: obj.left / width, top: obj.top / height }
      if (obj.width != null)  n.width  = obj.width  / width
      if (obj.height != null) n.height = obj.height / height
      if (obj.rx != null)     n.rx     = obj.rx     / width
      if (obj.ry != null)     n.ry     = obj.ry     / height
      if (obj.x1 != null)     n.x1     = obj.x1     / width
      if (obj.y1 != null)     n.y1     = obj.y1     / height
      if (obj.x2 != null)     n.x2     = obj.x2     / width
      if (obj.y2 != null)     n.y2     = obj.y2     / height
      return n
    }),
  }
}

// Denormalize back to pixel coords.
export function denormalizeAnnotations(json, width, height) {
  if (!json || !json.objects) return json
  return {
    ...json,
    objects: json.objects.map((obj) => {
      const d = { ...obj, left: obj.left * width, top: obj.top * height }
      if (obj.width != null)  d.width  = obj.width  * width
      if (obj.height != null) d.height = obj.height * height
      if (obj.rx != null)     d.rx     = obj.rx     * width
      if (obj.ry != null)     d.ry     = obj.ry     * height
      if (obj.x1 != null)     d.x1     = obj.x1     * width
      if (obj.y1 != null)     d.y1     = obj.y1     * height
      if (obj.x2 != null)     d.x2     = obj.x2     * width
      if (obj.y2 != null)     d.y2     = obj.y2     * height
      return d
    }),
  }
}
