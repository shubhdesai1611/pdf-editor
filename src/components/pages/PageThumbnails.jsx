import { useRef, useEffect, useState, useCallback } from 'react'
import { useEditor } from '../../context/EditorContext'
import PageContextMenu from './PageContextMenu'

function Thumbnail({ pageIndex, orderIndex, isActive, onRightClick, onClick }) {
  const { state } = useEditor()
  const { pdfDoc, pageRotations } = state
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return
    let cancelled = false

    async function render() {
      const page = await pdfDoc.getPage(pageIndex + 1)
      const rotation = pageRotations[pageIndex] || 0
      const viewport = page.getViewport({ scale: 0.22, rotation })
      const canvas = canvasRef.current
      if (!canvas || cancelled) return
      canvas.width = viewport.width
      canvas.height = viewport.height
      const ctx = canvas.getContext('2d')
      page.render({ canvasContext: ctx, viewport })
    }

    render()
    return () => { cancelled = true }
  }, [pdfDoc, pageIndex, pageRotations])

  return (
    <div
      onClick={onClick}
      onContextMenu={(e) => { e.preventDefault(); onRightClick(e, orderIndex, pageIndex) }}
      className={`relative cursor-pointer rounded-lg overflow-hidden transition-all ${
        isActive ? 'ring-2 ring-terracotta' : 'hover:ring-1 hover:ring-amber/60'
      }`}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 'auto' }} />
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/30 to-transparent px-1 pb-1">
        <span className="text-white text-xs">{pageIndex + 1}</span>
      </div>
    </div>
  )
}

export default function PageThumbnails() {
  const { state, dispatch } = useEditor()
  const { pageOrder, currentPage } = state
  const [menu, setMenu] = useState(null)

  const handleRightClick = useCallback((e, orderIndex, pageIndex) => {
    setMenu({ x: e.clientX, y: e.clientY, orderIndex, pageIndex })
  }, [])

  const handleClick = useCallback((orderIndex) => {
    dispatch({ type: 'SET_CURRENT_PAGE', page: orderIndex })
    // Scroll main view to page
    const pages = document.querySelectorAll('.pdf-page-wrapper')
    if (pages[orderIndex]) {
      pages[orderIndex].scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [dispatch])

  // Close menu on outside click
  useEffect(() => {
    if (!menu) return
    const handler = () => setMenu(null)
    window.addEventListener('click', handler)
    return () => window.removeEventListener('click', handler)
  }, [menu])

  // Drag reorder
  const dragIndex = useRef(null)

  function onDragStart(i) { dragIndex.current = i }
  function onDragOver(e) { e.preventDefault() }
  function onDrop(i) {
    const from = dragIndex.current
    if (from === null || from === i) return
    const newOrder = [...pageOrder]
    const [moved] = newOrder.splice(from, 1)
    newOrder.splice(i, 0, moved)
    dispatch({ type: 'REORDER_PAGES', pageOrder: newOrder })
    dragIndex.current = null
  }

  return (
    <div
      className="w-44 flex-shrink-0 overflow-y-auto py-4 border-l"
      style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}
    >
      <p className="text-xs text-brown-light uppercase tracking-widest text-center mb-3 font-medium">Pages</p>
      <div className="flex flex-col gap-3 px-3">
        {pageOrder.map((pageIndex, orderIndex) => (
          <div
            key={`${pageIndex}-${orderIndex}`}
            draggable
            onDragStart={() => onDragStart(orderIndex)}
            onDragOver={onDragOver}
            onDrop={() => onDrop(orderIndex)}
          >
            <Thumbnail
              pageIndex={pageIndex}
              orderIndex={orderIndex}
              isActive={currentPage === orderIndex}
              onRightClick={handleRightClick}
              onClick={() => handleClick(orderIndex)}
            />
          </div>
        ))}
      </div>

      {menu && (
        <PageContextMenu
          orderIndex={menu.orderIndex}
          pageIndex={menu.pageIndex}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
        />
      )}
    </div>
  )
}
