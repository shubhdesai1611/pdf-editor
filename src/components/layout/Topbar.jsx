import { useUndoRedo } from '../../hooks/useUndoRedo'
import { useDownload } from '../../hooks/useDownload'
import { useEditor } from '../../context/EditorContext'
import ZoomControls from '../viewer/ZoomControls'

export default function Topbar() {
  const { state, dispatch } = useEditor()
  const { canUndo, canRedo, undo, redo } = useUndoRedo()
  const { download } = useDownload()

  return (
    <div
      className="h-13 flex items-center justify-between px-4 border-b gap-4"
      style={{ background: 'var(--bg-topbar)', borderColor: 'var(--border)', height: 52 }}
    >
      {/* Brand + filename */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => dispatch({ type: 'SET_PDF', pdfFile: null, pdfDoc: null, pageCount: 0 })}
          title="Open another PDF"
          className="font-serif text-ink font-medium text-lg tracking-tight flex-shrink-0 hover:text-terracotta transition-colors"
        >
          Folio
        </button>
        {state.pdfFile && (
          <>
            <span className="text-parchment-dark">·</span>
            <span className="text-sm text-brown-mid truncate max-w-48">
              {state.pdfFile.name}
            </span>
            <span className="text-xs text-brown-light">
              {state.pageCount} {state.pageCount === 1 ? 'page' : 'pages'}
            </span>
          </>
        )}
      </div>

      {/* Center: undo/redo + zoom */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <button
            onClick={undo}
            disabled={!canUndo}
            title="Undo (⌘Z)"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              canUndo ? 'text-brown-mid hover:bg-parchment' : 'text-parchment-dark cursor-not-allowed'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path d="M3 10h10a8 8 0 110 16H3" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 6l-3 4 3 4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            title="Redo (⌘⇧Z)"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              canRedo ? 'text-brown-mid hover:bg-parchment' : 'text-parchment-dark cursor-not-allowed'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path d="M21 10H11a8 8 0 100 16h10" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 6l3 4-3 4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
        <div className="w-px h-5 bg-parchment-dark" />
        <ZoomControls />
      </div>

      {/* Download */}
      <button
        onClick={download}
        disabled={!state.pdfFile}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
          state.pdfFile
            ? 'bg-terracotta text-cream hover:bg-terracotta-dark shadow-warm hover:shadow-warm-lg'
            : 'bg-parchment text-brown-light cursor-not-allowed'
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" strokeLinecap="round"/>
          <polyline points="7,10 12,15 17,10" strokeLinecap="round" strokeLinejoin="round"/>
          <line x1="12" y1="15" x2="12" y2="3" strokeLinecap="round"/>
        </svg>
        Download PDF
      </button>
    </div>
  )
}
