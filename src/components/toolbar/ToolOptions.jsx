import { useEditor } from '../../context/EditorContext'
import { TOOLS } from '../../constants/tools'
import FontPicker from './FontPicker'
import ColorPicker from './ColorPicker'

export default function ToolOptions() {
  const { state, dispatch } = useEditor()
  const { activeTool, toolOptions } = state

  const setStroke = (w) => dispatch({ type: 'SET_TOOL_OPTIONS', options: { strokeWidth: w } })

  const formFocused = !!state.formFieldFocused
  const showFont = formFocused || [TOOLS.TEXT].includes(activeTool)
  const showColor = formFocused || [
    TOOLS.TEXT, TOOLS.PEN, TOOLS.RECT, TOOLS.ELLIPSE, TOOLS.LINE, TOOLS.ARROW,
    TOOLS.HIGHLIGHT, TOOLS.UNDERLINE, TOOLS.STRIKETHROUGH,
  ].includes(activeTool)
  const showStroke = [TOOLS.PEN, TOOLS.RECT, TOOLS.ELLIPSE, TOOLS.LINE, TOOLS.ARROW].includes(activeTool)

  if (!showFont && !showColor && !showStroke) {
    return (
      <div
        className="h-11 flex items-center px-4 border-b"
        style={{ background: 'var(--bg-topbar)', borderColor: 'var(--border)' }}
      >
        <span className="text-xs text-brown-light italic capitalize">{activeTool} tool selected</span>
      </div>
    )
  }

  return (
    <div
      data-toolbar
      className="h-11 flex items-center gap-4 px-4 border-b"
      style={{ background: 'var(--bg-topbar)', borderColor: 'var(--border)' }}
    >
      {showFont && <FontPicker />}
      {showFont && showColor && <div className="w-px h-5 bg-parchment-dark" />}
      {showColor && <ColorPicker />}
      {showStroke && (
        <>
          <div className="w-px h-5 bg-parchment-dark" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-brown-light">Stroke</span>
            <input
              type="range"
              min={1}
              max={20}
              value={toolOptions.strokeWidth}
              onChange={(e) => setStroke(parseInt(e.target.value))}
              className="w-20 accent-terracotta"
            />
            <span className="text-xs text-brown-mid w-5">{toolOptions.strokeWidth}px</span>
          </div>
        </>
      )}
    </div>
  )
}
