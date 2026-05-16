import { useEditor } from '../../context/EditorContext'
import { PRESET_COLORS } from '../../utils/colorUtils'

export default function ColorPicker() {
  const { state, dispatch } = useEditor()
  const { color, opacity } = state.toolOptions

  const setColor = (c) => dispatch({ type: 'SET_TOOL_OPTIONS', options: { color: c } })
  const setOpacity = (o) => dispatch({ type: 'SET_TOOL_OPTIONS', options: { opacity: o } })

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            title={c}
            className="w-5 h-5 rounded-full border transition-transform hover:scale-110"
            style={{
              background: c,
              borderColor: color === c ? '#C15F3C' : 'transparent',
              outline: color === c ? '2px solid #C15F3C' : 'none',
              outlineOffset: '1px',
            }}
          />
        ))}
      </div>
      <input
        type="color"
        value={color}
        onChange={(e) => setColor(e.target.value)}
        className="w-6 h-6 rounded cursor-pointer border border-parchment-dark"
        title="Custom color"
      />
      <div className="flex items-center gap-1 ml-1">
        <span className="text-xs text-brown-light">Opacity</span>
        <input
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={opacity}
          onChange={(e) => setOpacity(parseFloat(e.target.value))}
          className="w-20 accent-terracotta"
        />
        <span className="text-xs text-brown-mid w-8">{Math.round(opacity * 100)}%</span>
      </div>
    </div>
  )
}
