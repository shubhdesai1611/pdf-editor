import { useEditor } from '../../context/EditorContext'

export default function ZoomControls() {
  const { state, dispatch } = useEditor()
  const { scale } = state

  const setScale = (s) => dispatch({ type: 'SET_SCALE', scale: s })

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => setScale(scale - 0.25)}
        className="w-7 h-7 rounded flex items-center justify-center text-brown-mid hover:bg-parchment transition-colors text-lg font-light"
        title="Zoom out"
      >−</button>
      <span className="text-xs text-brown-mid w-10 text-center tabular-nums">
        {Math.round(scale * 100)}%
      </span>
      <button
        onClick={() => setScale(scale + 0.25)}
        className="w-7 h-7 rounded flex items-center justify-center text-brown-mid hover:bg-parchment transition-colors text-lg font-light"
        title="Zoom in"
      >+</button>
      <button
        onClick={() => setScale(1)}
        className="ml-1 text-xs text-brown-light hover:text-brown-mid transition-colors"
        title="Reset zoom"
      >Reset</button>
    </div>
  )
}
