// Minimal Fabric.js mock for tests — all objects are real classes so `new` works

class FabricObject {
  constructor(options = {}) {
    Object.assign(this, options)
    this.set = vi.fn((props) => Object.assign(this, props))
    this.on = vi.fn()
    this.off = vi.fn()
  }
}

class IText extends FabricObject {
  constructor(text, options = {}) {
    super(options)
    this.text = text
    this.type = 'i-text'
    this.enterEditing = vi.fn()
  }
}

class Rect extends FabricObject {
  constructor(options = {}) {
    super(options)
    this.type = 'rect'
  }
}

class Ellipse extends FabricObject {
  constructor(options = {}) {
    super(options)
    this.type = 'ellipse'
  }
}

class Line extends FabricObject {
  constructor(coords, options = {}) {
    super(options)
    this.type = 'line'
    this.coords = coords
  }
}

class Triangle extends FabricObject {
  constructor(options = {}) {
    super(options)
    this.type = 'triangle'
  }
}

class Group extends FabricObject {
  constructor(objects, options = {}) {
    super(options)
    this.type = 'group'
    this.objects = objects
  }
}

class MockCanvas {
  constructor(el, opts = {}) {
    this.width = opts.width || 800
    this.height = opts.height || 600
    this.isDrawingMode = false
    this.selection = true
    this.defaultCursor = 'default'
    this.backgroundColor = opts.backgroundColor || 'transparent'
    this.freeDrawingBrush = { color: '#000', width: 1 }
    this._objects = []
    this._handlers = {}
  }
  add(obj) { this._objects.push(obj); return this }
  remove(obj) { this._objects = this._objects.filter(o => o !== obj); return this }
  getObjects() { return this._objects }
  setActiveObject = vi.fn()
  getActiveObject = vi.fn(() => null)
  renderAll = vi.fn()
  dispose = vi.fn()
  toJSON = vi.fn(() => ({ version: '5.3.0', objects: [] }))
  toDataURL = vi.fn(() => 'data:image/png;base64,abc123')
  loadFromJSON = vi.fn((json, cb) => cb && cb())
  on(event, handler) {
    if (!this._handlers[event]) this._handlers[event] = []
    this._handlers[event].push(handler)
    return this
  }
  off(event) { this._handlers[event] = []; return this }
  fire(event, data) { (this._handlers[event] || []).forEach(h => h(data)) }
  getPointer = vi.fn(() => ({ x: 0, y: 0 }))
  setBackgroundColor = vi.fn((color, cb) => cb && cb())
  clear = vi.fn()
}

const Image = {
  fromURL: vi.fn((url, cb) => {
    const img = new FabricObject({ width: 100, height: 100, scaleX: 1, scaleY: 1 })
    cb(img)
  }),
}

export const fabric = {
  Canvas: MockCanvas,
  IText,
  Rect,
  Ellipse,
  Line,
  Triangle,
  Group,
  Image,
}
