import { useEffect, useRef, useCallback } from 'react'
import { fabric } from 'fabric'
import { TOOLS } from '../constants/tools'
import {
  createTextObject,
  createRect,
  createEllipse,
  createLine,
  createArrow,
  createHighlight,
  createUnderline,
  createStrikethrough,
  createWhiteout,
  normalizeAnnotations,
  denormalizeAnnotations,
} from '../utils/fabricHelpers'

function setupToolMode(fc, activeTool, toolOptions, onDrawEnd) {
  fc.off('mouse:down')
  fc.off('mouse:move')
  fc.off('mouse:up')
  fc.isDrawingMode = false
  fc.selection = true
  fc.defaultCursor = 'default'

  if (activeTool === TOOLS.SELECT) {
    fc.selection = true
    fc.defaultCursor = 'default'
  } else if (activeTool === TOOLS.TEXT) {
    fc.selection = false
    fc.defaultCursor = 'text'
    fc.on('mouse:down', (e) => {
      if (e.target) return
      const ptr = fc.getPointer(e.e)
      const txt = createTextObject(ptr.x, ptr.y, toolOptions)
      fc.add(txt)
      fc.setActiveObject(txt)
      txt.enterEditing()
      fc.renderAll()
    })
  } else if (activeTool === TOOLS.PEN) {
    fc.isDrawingMode = true
    fc.freeDrawingBrush.color = toolOptions.color || '#2C1810'
    fc.freeDrawingBrush.width = toolOptions.strokeWidth || 2
  } else if ([TOOLS.RECT, TOOLS.ELLIPSE, TOOLS.LINE, TOOLS.ARROW].includes(activeTool)) {
    fc.selection = false
    fc.defaultCursor = 'crosshair'
    let isDown = false, obj = null, startX, startY
    fc.on('mouse:down', (e) => {
      isDown = true
      const ptr = fc.getPointer(e.e)
      startX = ptr.x; startY = ptr.y
      if (activeTool === TOOLS.RECT) obj = createRect(startX, startY, 0, 0, toolOptions)
      else if (activeTool === TOOLS.ELLIPSE) obj = createEllipse(startX, startY, 0, 0, toolOptions)
      else if (activeTool === TOOLS.LINE) obj = createLine(startX, startY, startX, startY, toolOptions)
      else if (activeTool === TOOLS.ARROW) obj = createArrow(startX, startY, startX + 1, startY, toolOptions)
      if (obj) fc.add(obj)
    })
    fc.on('mouse:move', (e) => {
      if (!isDown || !obj) return
      const ptr = fc.getPointer(e.e)
      const dx = ptr.x - startX, dy = ptr.y - startY
      if (activeTool === TOOLS.RECT) {
        obj.set({ left: Math.min(ptr.x, startX), top: Math.min(ptr.y, startY), width: Math.abs(dx), height: Math.abs(dy) })
      } else if (activeTool === TOOLS.ELLIPSE) {
        obj.set({ left: Math.min(ptr.x, startX), top: Math.min(ptr.y, startY), rx: Math.abs(dx) / 2, ry: Math.abs(dy) / 2 })
      } else if (activeTool === TOOLS.LINE) {
        obj.set({ x2: ptr.x, y2: ptr.y })
      } else if (activeTool === TOOLS.ARROW) {
        fc.remove(obj); obj = createArrow(startX, startY, ptr.x, ptr.y, toolOptions); fc.add(obj)
      }
      fc.renderAll()
    })
    fc.on('mouse:up', () => {
      if (obj) { fc.selection = true; fc.setActiveObject(obj); fc.renderAll() }
      isDown = false; obj = null; onDrawEnd?.()
    })
  } else if ([TOOLS.HIGHLIGHT, TOOLS.UNDERLINE, TOOLS.STRIKETHROUGH].includes(activeTool)) {
    fc.selection = false
    fc.defaultCursor = 'crosshair'
    let isDown = false, obj = null, startX, startY
    fc.on('mouse:down', (e) => {
      isDown = true
      const ptr = fc.getPointer(e.e)
      startX = ptr.x; startY = ptr.y
      if (activeTool === TOOLS.HIGHLIGHT) obj = createHighlight(startX, startY, 0, 20, toolOptions)
      else if (activeTool === TOOLS.UNDERLINE) obj = createUnderline(startX, startY + 20, 0, toolOptions)
      else obj = createStrikethrough(startX, startY + 10, 0, toolOptions)
      fc.add(obj)
    })
    fc.on('mouse:move', (e) => {
      if (!isDown || !obj) return
      const ptr = fc.getPointer(e.e)
      obj.set({ width: Math.abs(ptr.x - startX), left: Math.min(ptr.x, startX) })
      fc.renderAll()
    })
    fc.on('mouse:up', () => {
      if (obj) { fc.selection = true; fc.setActiveObject(obj); fc.renderAll() }
      isDown = false; obj = null; onDrawEnd?.()
    })
  } else if (activeTool === TOOLS.WHITEOUT) {
    fc.selection = false
    fc.defaultCursor = 'crosshair'
    let isDown = false, obj = null, startX, startY
    fc.on('mouse:down', (e) => {
      isDown = true
      const ptr = fc.getPointer(e.e)
      startX = ptr.x; startY = ptr.y
      obj = createWhiteout(startX, startY, 0, 0)
      fc.add(obj)
    })
    fc.on('mouse:move', (e) => {
      if (!isDown || !obj) return
      const ptr = fc.getPointer(e.e)
      obj.set({ left: Math.min(ptr.x, startX), top: Math.min(ptr.y, startY), width: Math.abs(ptr.x - startX), height: Math.abs(ptr.y - startY) })
      fc.renderAll()
    })
    fc.on('mouse:up', () => {
      if (obj) { fc.selection = true; fc.setActiveObject(obj); fc.renderAll() }
      isDown = false; obj = null; onDrawEnd?.()
    })
  }
}

export function useFabricCanvas({
  pdfCanvasRef,
  fabricCanvasRef,
  pageIndex,
  pdfDoc,
  scale,
  rotation,
  annotations,
  toolOptions,
  activeTool,
  onAnnotationsChange,
  fabricCanvasMap,
  undoVersion,
  onDrawEnd,
  onPageReady,
}) {
  const fabricRef = useRef(null)
  const renderTaskRef = useRef(null)
  const suppressRef = useRef(false)
  const activeToolRef = useRef(activeTool)
  const toolOptionsRef = useRef(toolOptions)
  const annotationsRef = useRef(annotations)
  const onDrawEndRef = useRef(onDrawEnd)

  useEffect(() => { activeToolRef.current = activeTool }, [activeTool])
  useEffect(() => { toolOptionsRef.current = toolOptions }, [toolOptions])
  useEffect(() => { annotationsRef.current = annotations }, [annotations])
  useEffect(() => { onDrawEndRef.current = onDrawEnd }, [onDrawEnd])

  const syncAnnotations = useCallback(() => {
    if (!fabricRef.current || suppressRef.current) return
    const canvas = fabricRef.current
    const json = canvas.toJSON(['selectable', 'evented'])
    const normalized = normalizeAnnotations(json, canvas.width, canvas.height)
    onAnnotationsChange(pageIndex, normalized)
  }, [pageIndex, onAnnotationsChange])

  // Render PDF page then init Fabric canvas on the same computed dimensions.
  // Keeping both in one effect guarantees Fabric always gets the correct size.
  useEffect(() => {
    if (!pdfDoc || !pdfCanvasRef.current || !fabricCanvasRef.current) return
    let cancelled = false

    async function renderAndInit() {
      // Cancel any in-flight render
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel() } catch {}
      }

      const page = await pdfDoc.getPage(pageIndex + 1)
      const viewport = page.getViewport({ scale, rotation })
      if (cancelled) return

      const pdfCanvas = pdfCanvasRef.current
      pdfCanvas.width = viewport.width
      pdfCanvas.height = viewport.height

      const ctx = pdfCanvas.getContext('2d')
      const task = page.render({ canvasContext: ctx, viewport })
      renderTaskRef.current = task
      try {
        await task.promise
      } catch (e) {
        if (e?.name !== 'RenderingCancelledException') console.error(e)
        return
      }
      if (cancelled) return
      onPageReady?.(page, viewport)

      // Tear down previous Fabric instance
      if (fabricRef.current) {
        fabricRef.current.dispose()
        fabricRef.current = null
      }

      const w = viewport.width
      const h = viewport.height

      const fc = new fabric.Canvas(fabricCanvasRef.current, {
        width: w,
        height: h,
        backgroundColor: 'transparent',
        selection: true,
        preserveObjectStacking: true,
      })
      // Fix: Fabric wraps the canvas in a div that flows in the DOM and creates gaps.
      // Force it to be absolutely positioned so it overlays the PDF canvas correctly.
      if (fc.wrapperEl) {
        fc.wrapperEl.style.position = 'absolute'
        fc.wrapperEl.style.top = '0'
        fc.wrapperEl.style.left = '0'
      }
      fabricRef.current = fc
      if (fabricCanvasMap) fabricCanvasMap.current[pageIndex] = fc

      // Restore saved annotations at the new canvas size
      if (annotations && annotations.objects && annotations.objects.length > 0) {
        suppressRef.current = true
        const denorm = denormalizeAnnotations(annotations, w, h)
        fc.loadFromJSON(denorm, () => {
          fc.renderAll()
          suppressRef.current = false
        })
      }

      fc.on('object:modified', syncAnnotations)
      fc.on('object:added', syncAnnotations)
      fc.on('object:removed', syncAnnotations)

      // Apply current tool mode now that the canvas exists
      setupToolMode(fc, activeToolRef.current, toolOptionsRef.current, onDrawEndRef.current)
    }

    renderAndInit()

    return () => {
      cancelled = true
      if (fabricRef.current) {
        fabricRef.current.dispose()
        fabricRef.current = null
      }
      if (fabricCanvasMap) delete fabricCanvasMap.current[pageIndex]
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfDoc, pageIndex, scale, rotation])

  // Tool mode switching
  useEffect(() => {
    const fc = fabricRef.current
    if (!fc) return
    setupToolMode(fc, activeTool, toolOptions, onDrawEndRef.current)
  }, [activeTool, toolOptions])

  // Reload canvas when undo/redo changes annotations
  useEffect(() => {
    if (undoVersion === 0) return
    const fc = fabricRef.current
    if (!fc) return
    const ann = annotationsRef.current
    suppressRef.current = true
    if (ann && ann.objects && ann.objects.length > 0) {
      const denorm = denormalizeAnnotations(ann, fc.width, fc.height)
      fc.loadFromJSON(denorm, () => {
        fc.renderAll()
        suppressRef.current = false
      })
    } else {
      fc.clear()
      suppressRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [undoVersion])

  // Delete selected objects with Delete/Backspace
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const fc = fabricRef.current
      if (!fc) return
      const active = fc.getActiveObjects()
      if (!active.length) return
      active.forEach((obj) => fc.remove(obj))
      fc.discardActiveObject()
      fc.renderAll()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return fabricRef
}
