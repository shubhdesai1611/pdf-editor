import { useRef, useState } from 'react'
import { useEditor } from '../../context/EditorContext'
import { usePdfLoader } from '../../hooks/usePdfLoader'

export default function DropZone() {
  const { dispatch } = useEditor()
  const { loadPdf, loading, error } = usePdfLoader()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  async function handleFile(file) {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) return
    const result = await loadPdf(file)
    if (result) {
      dispatch({ type: 'SET_PDF', pdfFile: file, pdfDoc: result.pdfDoc, pageCount: result.pageCount })
    }
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-4">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="font-serif text-5xl font-medium text-ink tracking-tight mb-2">Folio</h1>
        <p className="text-brown-mid text-sm tracking-widest uppercase">PDF Editor</p>
      </div>

      {/* Drop area */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`
          relative w-full max-w-lg cursor-pointer rounded-2xl border-2 border-dashed
          transition-all duration-200 flex flex-col items-center justify-center p-16
          ${dragging
            ? 'border-terracotta bg-terracotta/5 scale-[1.01]'
            : 'border-parchment-dark bg-parchment/40 hover:border-amber hover:bg-amber/5'}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        <div className="mb-5 w-16 h-16 rounded-2xl bg-parchment flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-terracotta" stroke="currentColor" strokeWidth="1.5">
            <path d="M7 16.5L12 11.5L17 16.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 11.5V21.5" strokeLinecap="round"/>
            <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <p className="text-ink font-medium text-lg mb-1">
          {loading ? 'Loading PDF…' : 'Drop your PDF here'}
        </p>
        <p className="text-brown-light text-sm">or click to browse files</p>

        {error && <p className="mt-4 text-red-600 text-sm">{error}</p>}
      </div>

      {/* Feature pills */}
      <div className="mt-10 flex flex-wrap justify-center gap-2 max-w-md">
        {['Add Text', 'Draw & Annotate', 'Signatures', 'Highlight', 'Edit Pages', 'Export PDF'].map((f) => (
          <span key={f} className="px-3 py-1 rounded-full text-xs bg-parchment text-brown-mid border border-parchment-dark">
            {f}
          </span>
        ))}
      </div>
    </div>
  )
}
