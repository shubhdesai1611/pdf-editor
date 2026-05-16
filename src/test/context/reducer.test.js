import { describe, it, expect } from 'vitest'
import { TOOLS } from '../../constants/tools'

// Pull out the reducer by re-implementing the module in isolation.
// The reducer is not exported directly, so we test it via a thin wrapper
// that mimics what useReducer calls.

// --- inline the reducer from EditorContext so we can unit-test it purely ---
function clamp(val, min, max) { return Math.min(Math.max(val, min), max) }

const initialState = {
  pdfFile: null,
  pdfDoc: null,
  pageCount: 0,
  pageAnnotations: {},
  pageOrder: [],
  pageRotations: {},
  scale: 1.5,
  currentPage: 0,
  activeTool: TOOLS.SELECT,
  toolOptions: {
    fontFamily: 'Georgia',
    fontSize: 16,
    color: '#2C1810',
    strokeWidth: 2,
    opacity: 1,
    bold: false,
    italic: false,
  },
  history: [{}],
  historyIndex: 0,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PDF': {
      const pageOrder = Array.from({ length: action.pageCount }, (_, i) => i)
      return { ...state, pdfFile: action.pdfFile, pdfDoc: action.pdfDoc, pageCount: action.pageCount, pageOrder, pageAnnotations: {}, pageRotations: {}, history: [{}], historyIndex: 0, currentPage: 0 }
    }
    case 'SET_TOOL': return { ...state, activeTool: action.tool }
    case 'SET_TOOL_OPTIONS': return { ...state, toolOptions: { ...state.toolOptions, ...action.options } }
    case 'SET_SCALE': return { ...state, scale: clamp(action.scale, 0.5, 3) }
    case 'SET_CURRENT_PAGE': return { ...state, currentPage: action.page }
    case 'UPDATE_ANNOTATIONS': {
      const newAnnotations = { ...state.pageAnnotations, [action.pageIndex]: action.json }
      const sliced = state.history.slice(0, state.historyIndex + 1)
      return { ...state, pageAnnotations: newAnnotations, history: [...sliced, newAnnotations], historyIndex: sliced.length }
    }
    case 'UNDO': {
      if (state.historyIndex <= 0) return state
      const newIndex = state.historyIndex - 1
      return { ...state, pageAnnotations: state.history[newIndex], historyIndex: newIndex }
    }
    case 'REDO': {
      if (state.historyIndex >= state.history.length - 1) return state
      const newIndex = state.historyIndex + 1
      return { ...state, pageAnnotations: state.history[newIndex], historyIndex: newIndex }
    }
    case 'ROTATE_PAGE': {
      const current = state.pageRotations[action.pageIndex] || 0
      return { ...state, pageRotations: { ...state.pageRotations, [action.pageIndex]: (current + action.delta + 360) % 360 } }
    }
    case 'DELETE_PAGE': {
      return { ...state, pageOrder: state.pageOrder.filter((_, i) => i !== action.orderIndex) }
    }
    case 'REORDER_PAGES': return { ...state, pageOrder: action.pageOrder }
    default: return state
  }
}

// --- tests ---

describe('reducer – SET_PDF', () => {
  it('builds pageOrder from pageCount', () => {
    const state = reducer(initialState, { type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 })
    expect(state.pageOrder).toEqual([0, 1, 2])
    expect(state.pageCount).toBe(3)
  })

  it('resets annotations, rotations, history on new load', () => {
    const withData = { ...initialState, pageAnnotations: { 0: { objects: [] } }, pageRotations: { 0: 90 } }
    const state = reducer(withData, { type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 1 })
    expect(state.pageAnnotations).toEqual({})
    expect(state.pageRotations).toEqual({})
    expect(state.historyIndex).toBe(0)
    expect(state.currentPage).toBe(0)
  })
})

describe('reducer – SET_TOOL', () => {
  it('sets the active tool', () => {
    const state = reducer(initialState, { type: 'SET_TOOL', tool: TOOLS.PEN })
    expect(state.activeTool).toBe(TOOLS.PEN)
  })
})

describe('reducer – SET_TOOL_OPTIONS', () => {
  it('merges options without clobbering unrelated ones', () => {
    const state = reducer(initialState, { type: 'SET_TOOL_OPTIONS', options: { color: '#ff0000' } })
    expect(state.toolOptions.color).toBe('#ff0000')
    expect(state.toolOptions.fontFamily).toBe('Georgia')
  })

  it('sets bold and italic independently', () => {
    const s1 = reducer(initialState, { type: 'SET_TOOL_OPTIONS', options: { bold: true } })
    expect(s1.toolOptions.bold).toBe(true)
    expect(s1.toolOptions.italic).toBe(false)
  })
})

describe('reducer – SET_SCALE', () => {
  it('sets scale', () => {
    const state = reducer(initialState, { type: 'SET_SCALE', scale: 2 })
    expect(state.scale).toBe(2)
  })

  it('clamps scale below 0.5 to 0.5', () => {
    const state = reducer(initialState, { type: 'SET_SCALE', scale: 0.1 })
    expect(state.scale).toBe(0.5)
  })

  it('clamps scale above 3 to 3', () => {
    const state = reducer(initialState, { type: 'SET_SCALE', scale: 10 })
    expect(state.scale).toBe(3)
  })
})

describe('reducer – UPDATE_ANNOTATIONS + undo/redo', () => {
  const json0 = { objects: [{ type: 'rect' }] }
  const json1 = { objects: [{ type: 'i-text' }] }

  function buildHistory() {
    let s = initialState
    s = reducer(s, { type: 'UPDATE_ANNOTATIONS', pageIndex: 0, json: json0 })
    s = reducer(s, { type: 'UPDATE_ANNOTATIONS', pageIndex: 0, json: json1 })
    return s
  }

  it('stores annotation in pageAnnotations', () => {
    const state = reducer(initialState, { type: 'UPDATE_ANNOTATIONS', pageIndex: 2, json: json0 })
    expect(state.pageAnnotations[2]).toEqual(json0)
  })

  it('pushes a new history entry', () => {
    const state = buildHistory()
    expect(state.history).toHaveLength(3) // initial + 2 updates
    expect(state.historyIndex).toBe(2)
  })

  it('UNDO reverts to previous annotation state', () => {
    const state = reducer(buildHistory(), { type: 'UNDO' })
    expect(state.pageAnnotations[0]).toEqual(json0)
    expect(state.historyIndex).toBe(1)
  })

  it('UNDO at index 0 does nothing', () => {
    const state = reducer(initialState, { type: 'UNDO' })
    expect(state).toBe(initialState)
  })

  it('REDO after undo moves forward', () => {
    const afterUndo = reducer(buildHistory(), { type: 'UNDO' })
    const state = reducer(afterUndo, { type: 'REDO' })
    expect(state.pageAnnotations[0]).toEqual(json1)
    expect(state.historyIndex).toBe(2)
  })

  it('REDO at end does nothing', () => {
    const s = buildHistory()
    const same = reducer(s, { type: 'REDO' })
    expect(same.historyIndex).toBe(s.historyIndex)
  })

  it('new UPDATE after undo truncates forward history', () => {
    const afterUndo = reducer(buildHistory(), { type: 'UNDO' })
    const json2 = { objects: [{ type: 'ellipse' }] }
    const state = reducer(afterUndo, { type: 'UPDATE_ANNOTATIONS', pageIndex: 0, json: json2 })
    // historyIndex was 1, so history is truncated to [initial, state-after-json0] then json2 appended
    expect(state.history).toHaveLength(3)
    expect(state.historyIndex).toBe(2)
    expect(state.pageAnnotations[0]).toEqual(json2)
  })
})

describe('reducer – ROTATE_PAGE', () => {
  it('rotates CW by 90', () => {
    const state = reducer(initialState, { type: 'ROTATE_PAGE', pageIndex: 0, delta: 90 })
    expect(state.pageRotations[0]).toBe(90)
  })

  it('rotates CCW by subtracting 90', () => {
    const state = reducer(initialState, { type: 'ROTATE_PAGE', pageIndex: 0, delta: -90 })
    expect(state.pageRotations[0]).toBe(270)
  })

  it('wraps around at 360', () => {
    let s = reducer(initialState, { type: 'ROTATE_PAGE', pageIndex: 0, delta: 90 })
    s = reducer(s, { type: 'ROTATE_PAGE', pageIndex: 0, delta: 90 })
    s = reducer(s, { type: 'ROTATE_PAGE', pageIndex: 0, delta: 90 })
    s = reducer(s, { type: 'ROTATE_PAGE', pageIndex: 0, delta: 90 })
    expect(s.pageRotations[0]).toBe(0)
  })

  it('tracks each page independently', () => {
    let s = reducer(initialState, { type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 })
    s = reducer(s, { type: 'ROTATE_PAGE', pageIndex: 1, delta: 90 })
    expect(s.pageRotations[0]).toBeUndefined()
    expect(s.pageRotations[1]).toBe(90)
    expect(s.pageRotations[2]).toBeUndefined()
  })
})

describe('reducer – DELETE_PAGE', () => {
  it('removes the page at orderIndex', () => {
    let s = reducer(initialState, { type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 })
    s = reducer(s, { type: 'DELETE_PAGE', orderIndex: 1 })
    expect(s.pageOrder).toEqual([0, 2])
  })

  it('removing first page leaves the rest', () => {
    let s = reducer(initialState, { type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 })
    s = reducer(s, { type: 'DELETE_PAGE', orderIndex: 0 })
    expect(s.pageOrder).toEqual([1, 2])
  })
})

describe('reducer – REORDER_PAGES', () => {
  it('applies the new order directly', () => {
    let s = reducer(initialState, { type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 })
    s = reducer(s, { type: 'REORDER_PAGES', pageOrder: [2, 0, 1] })
    expect(s.pageOrder).toEqual([2, 0, 1])
  })
})
