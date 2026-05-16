import { useState, useRef } from 'react'
import { fabric } from 'fabric'
import { useEditor } from '../../context/EditorContext'
import { TOOLS, TOOL_GROUPS } from '../../constants/tools'
import SignatureTool from '../tools/SignatureTool'

const TOOL_ICONS = {
  [TOOLS.SELECT]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M5 3l14 9-7 1-4 7L5 3z" strokeLinejoin="round"/>
    </svg>
  ),
  [TOOLS.TEXT]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M4 7V5h16v2M9 20h6M12 5v15" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  [TOOLS.HIGHLIGHT]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M9 11l-4 9h14l-4-9" strokeLinejoin="round"/>
      <rect x="7" y="4" width="10" height="7" rx="1"/>
    </svg>
  ),
  [TOOLS.UNDERLINE]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M6 4v6a6 6 0 0012 0V4M4 20h16" strokeLinecap="round"/>
    </svg>
  ),
  [TOOLS.STRIKETHROUGH]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M7 12h10M9 6h6M9 18h6" strokeLinecap="round"/>
    </svg>
  ),
  [TOOLS.PEN]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  [TOOLS.RECT]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <rect x="4" y="5" width="16" height="14" rx="1"/>
    </svg>
  ),
  [TOOLS.ELLIPSE]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <ellipse cx="12" cy="12" rx="9" ry="6"/>
    </svg>
  ),
  [TOOLS.LINE]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M5 19L19 5" strokeLinecap="round"/>
    </svg>
  ),
  [TOOLS.ARROW]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M5 19L19 5M13 5h6v6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  [TOOLS.WHITEOUT]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" stroke="none" opacity="0.2"/>
      <rect x="3" y="3" width="18" height="18" rx="2"/>
    </svg>
  ),
  [TOOLS.IMAGE]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <path d="M21 15l-5-5L5 21" strokeLinejoin="round"/>
    </svg>
  ),
  [TOOLS.SIGNATURE]: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <path d="M3 18c2-2 4-8 6-8s2 6 4 6 2-4 4-8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M3 21h18" strokeLinecap="round"/>
    </svg>
  ),
}

export default function Sidebar() {
  const { state, dispatch, fabricCanvasMap } = useEditor()
  const { activeTool } = state
  const [showSignature, setShowSignature] = useState(false)
  const imageInputRef = useRef(null)

  function handleToolClick(tool) {
    if (tool === TOOLS.SIGNATURE) {
      setShowSignature(true)
      return
    }
    if (tool === TOOLS.IMAGE) {
      imageInputRef.current?.click()
      return
    }
    dispatch({ type: 'SET_TOOL', tool })
  }

  function handleImageUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const pageIndex = state.pageOrder[state.currentPage] ?? state.pageOrder[0] ?? 0
      const fc = fabricCanvasMap.current[pageIndex]
      if (!fc) return
      fabric.Image.fromURL(ev.target.result, (img) => {
        const scale = Math.min(fc.width / 2 / img.width, fc.height / 2 / img.height, 1)
        img.set({ left: fc.width / 4, top: fc.height / 4, scaleX: scale, scaleY: scale, selectable: true })
        fc.add(img)
        fc.setActiveObject(img)
        fc.renderAll()
      })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <>
      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
      <div
        className="w-14 flex-shrink-0 flex flex-col items-center py-4 gap-1 overflow-y-auto"
        style={{ background: 'var(--bg-sidebar)' }}
      >
        {TOOL_GROUPS.map((group, gi) => (
          <div key={gi} className="w-full flex flex-col items-center gap-1">
            {gi > 0 && (
              <div className="w-8 border-t border-brown-mid/30 my-1" />
            )}
            {group.tools.map((tool) => (
              <ToolButton
                key={tool}
                tool={tool}
                active={activeTool === tool}
                icon={TOOL_ICONS[tool]}
                onClick={() => handleToolClick(tool)}
              />
            ))}
          </div>
        ))}
      </div>

      {showSignature && (
        <SignatureTool onClose={() => {
          setShowSignature(false)
          dispatch({ type: 'SET_TOOL', tool: TOOLS.SELECT })
        }} />
      )}
    </>
  )
}

function ToolButton({ tool, active, icon, onClick }) {
  const label = tool.charAt(0).toUpperCase() + tool.slice(1)
  return (
    <button
      onClick={onClick}
      title={label}
      className={`
        w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150
        ${active
          ? 'bg-terracotta text-cream shadow-warm'
          : 'text-brown-light hover:bg-brown-mid/40 hover:text-cream'}
      `}
    >
      {icon}
    </button>
  )
}
