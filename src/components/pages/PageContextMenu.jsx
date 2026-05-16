import { useEditor } from '../../context/EditorContext'

export default function PageContextMenu({ orderIndex, pageIndex, x, y, onClose }) {
  const { dispatch } = useEditor()

  function rotateCW() {
    dispatch({ type: 'ROTATE_PAGE', pageIndex, delta: 90 })
    onClose()
  }

  function rotateCCW() {
    dispatch({ type: 'ROTATE_PAGE', pageIndex, delta: -90 })
    onClose()
  }

  function deletePage() {
    dispatch({ type: 'DELETE_PAGE', orderIndex })
    onClose()
  }

  return (
    <div
      className="fixed z-50 bg-cream rounded-xl shadow-warm-lg border border-parchment-dark overflow-hidden min-w-[160px]"
      style={{ top: y, left: x }}
    >
      <button onClick={rotateCW} className="w-full text-left px-4 py-2.5 text-sm text-ink hover:bg-parchment transition-colors flex items-center gap-2">
        <span>↻</span> Rotate CW
      </button>
      <button onClick={rotateCCW} className="w-full text-left px-4 py-2.5 text-sm text-ink hover:bg-parchment transition-colors flex items-center gap-2">
        <span>↺</span> Rotate CCW
      </button>
      <div className="border-t border-parchment-dark" />
      <button onClick={deletePage} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2">
        <span>✕</span> Delete Page
      </button>
    </div>
  )
}
