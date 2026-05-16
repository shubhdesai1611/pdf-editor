import { createContext, useContext, useReducer, useRef } from 'react'
import { TOOLS } from '../constants/tools'

const EditorContext = createContext(null)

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
  undoVersion: 0,
  formValues: {},
  formStyles: {},
  formFieldFocused: null,
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PDF': {
      const pageOrder = Array.from({ length: action.pageCount }, (_, i) => i)
      return {
        ...state,
        pdfFile: action.pdfFile,
        pdfDoc: action.pdfDoc,
        pageCount: action.pageCount,
        pageOrder,
        pageAnnotations: {},
        pageRotations: {},
        formValues: {},
        formStyles: {},
        formFieldFocused: null,
        history: [{}],
        historyIndex: 0,
        currentPage: 0,
      }
    }
    case 'SET_TOOL':
      return { ...state, activeTool: action.tool }
    case 'SET_TOOL_OPTIONS': {
      const newOptions = { ...state.toolOptions, ...action.options }
      if (state.formFieldFocused) {
        const { pageIndex, fieldName } = state.formFieldFocused
        const pageStyles = { ...(state.formStyles[pageIndex] || {}), [fieldName]: newOptions }
        return { ...state, toolOptions: newOptions, formStyles: { ...state.formStyles, [pageIndex]: pageStyles } }
      }
      return { ...state, toolOptions: newOptions }
    }
    case 'SET_SCALE':
      return { ...state, scale: clamp(action.scale, 0.5, 3) }
    case 'SET_CURRENT_PAGE':
      return { ...state, currentPage: action.page }
    case 'UPDATE_ANNOTATIONS': {
      const newAnnotations = {
        ...state.pageAnnotations,
        [action.pageIndex]: action.json,
      }
      const sliced = state.history.slice(0, state.historyIndex + 1)
      return {
        ...state,
        pageAnnotations: newAnnotations,
        history: [...sliced, newAnnotations],
        historyIndex: sliced.length,
      }
    }
    case 'UNDO': {
      if (state.historyIndex <= 0) return state
      const newIndex = state.historyIndex - 1
      return { ...state, pageAnnotations: state.history[newIndex], historyIndex: newIndex, undoVersion: state.undoVersion + 1 }
    }
    case 'REDO': {
      if (state.historyIndex >= state.history.length - 1) return state
      const newIndex = state.historyIndex + 1
      return { ...state, pageAnnotations: state.history[newIndex], historyIndex: newIndex, undoVersion: state.undoVersion + 1 }
    }
    case 'ROTATE_PAGE': {
      const current = state.pageRotations[action.pageIndex] || 0
      return {
        ...state,
        pageRotations: {
          ...state.pageRotations,
          [action.pageIndex]: (current + action.delta + 360) % 360,
        },
      }
    }
    case 'DELETE_PAGE': {
      const newOrder = state.pageOrder.filter((_, i) => i !== action.orderIndex)
      return { ...state, pageOrder: newOrder }
    }
    case 'REORDER_PAGES': {
      return { ...state, pageOrder: action.pageOrder }
    }
    case 'UPDATE_FORM_VALUE': {
      const pageFields = { ...(state.formValues[action.pageIndex] || {}), [action.fieldName]: action.value }
      return { ...state, formValues: { ...state.formValues, [action.pageIndex]: pageFields } }
    }
    case 'FOCUS_FORM_FIELD': {
      const { pageIndex, fieldName } = action
      const savedStyle = state.formStyles[pageIndex]?.[fieldName]
      const toolOptions = savedStyle ? { ...state.toolOptions, ...savedStyle } : state.toolOptions
      return { ...state, formFieldFocused: { pageIndex, fieldName }, toolOptions }
    }
    case 'BLUR_FORM_FIELD':
      return { ...state, formFieldFocused: null }
    default:
      return state
  }
}

export function EditorProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  // Map of pageIndex → fabric.Canvas instance (held by ref, not state)
  const fabricCanvasMap = useRef({})

  return (
    <EditorContext.Provider value={{ state, dispatch, fabricCanvasMap }}>
      {children}
    </EditorContext.Provider>
  )
}

export function useEditor() {
  return useContext(EditorContext)
}
