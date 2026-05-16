import { useEditor } from '../../context/EditorContext'
import { FONTS } from '../../constants/fonts'

export default function FontPicker() {
  const { state, dispatch } = useEditor()
  const { fontFamily, fontSize, bold, italic } = state.toolOptions

  const set = (options) => dispatch({ type: 'SET_TOOL_OPTIONS', options })

  return (
    <div className="flex items-center gap-2">
      <select
        value={fontFamily}
        onChange={(e) => set({ fontFamily: e.target.value })}
        className="text-xs border border-parchment-dark rounded px-2 py-1 bg-cream text-ink focus:outline-none focus:border-amber"
      >
        {FONTS.map((f) => (
          <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
            {f.label}
          </option>
        ))}
      </select>
      <input
        type="number"
        min={6}
        max={120}
        value={fontSize}
        onChange={(e) => set({ fontSize: parseInt(e.target.value) || 16 })}
        className="w-12 text-xs border border-parchment-dark rounded px-2 py-1 bg-cream text-ink text-center focus:outline-none focus:border-amber"
      />
      <button
        onClick={() => set({ bold: !bold })}
        className={`w-7 h-7 rounded font-bold text-sm transition-colors ${bold ? 'bg-terracotta text-cream' : 'bg-parchment text-brown-mid hover:bg-parchment-dark'}`}
      >B</button>
      <button
        onClick={() => set({ italic: !italic })}
        className={`w-7 h-7 rounded italic text-sm transition-colors ${italic ? 'bg-terracotta text-cream' : 'bg-parchment text-brown-mid hover:bg-parchment-dark'}`}
      >I</button>
    </div>
  )
}
