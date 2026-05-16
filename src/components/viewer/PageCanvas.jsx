import { useRef, useCallback, useState } from 'react'
import { useEditor } from '../../context/EditorContext'
import { useFabricCanvas } from '../../hooks/useFabricCanvas'
import FormFieldOverlay from './FormFieldOverlay'

export default function PageCanvas({ pageIndex }) {
  const { state, dispatch, fabricCanvasMap } = useEditor()
  const { pdfDoc, scale, pageRotations, pageAnnotations, activeTool, toolOptions, undoVersion, formValues, formStyles, formFieldFocused } = state

  const pdfCanvasRef = useRef(null)
  const fabricCanvasRef = useRef(null)

  const rotation = pageRotations[pageIndex] || 0
  const annotations = pageAnnotations[pageIndex]

  const [pageReady, setPageReady] = useState(null) // { page, viewport }

  const onAnnotationsChange = useCallback(
    (idx, json) => dispatch({ type: 'UPDATE_ANNOTATIONS', pageIndex: idx, json }),
    [dispatch]
  )

  const onDrawEnd = useCallback(
    () => dispatch({ type: 'SET_TOOL', tool: 'select' }),
    [dispatch]
  )

  const onPageReady = useCallback((page, viewport) => {
    setPageReady({ page, viewport })
  }, [])

  const onValueChange = useCallback(
    (idx, fieldName, value) => dispatch({ type: 'UPDATE_FORM_VALUE', pageIndex: idx, fieldName, value }),
    [dispatch]
  )

  const onFieldFocus = useCallback(
    (idx, fieldName) => dispatch({ type: 'FOCUS_FORM_FIELD', pageIndex: idx, fieldName }),
    [dispatch]
  )

  const onFieldBlur = useCallback(
    (idx, fieldName) => dispatch({ type: 'BLUR_FORM_FIELD', pageIndex: idx, fieldName }),
    [dispatch]
  )

  useFabricCanvas({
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
  })

  return (
    <div className="flex justify-center">
      <div className="pdf-page-wrapper relative" style={{ display: 'inline-block' }}>
        {/* PDF.js layer */}
        <canvas ref={pdfCanvasRef} style={{ display: 'block' }} />
        {/* Fabric annotation overlay */}
        <canvas
          ref={fabricCanvasRef}
          style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'all', zIndex: 1 }}
        />
        {/* Form field HTML overlay — above Fabric so inputs are always clickable */}
        {pageReady && (
          <div style={{ position: 'absolute', top: 0, left: 0, zIndex: 2 }}>
            <FormFieldOverlay
              pdfPage={pageReady.page}
              viewport={pageReady.viewport}
              pageIndex={pageIndex}
              formValues={formValues[pageIndex]}
              formStyles={formStyles[pageIndex]}
              formFieldFocused={formFieldFocused}
              toolOptions={toolOptions}
              onValueChange={onValueChange}
              onFocus={onFieldFocus}
              onBlur={onFieldBlur}
            />
          </div>
        )}
      </div>
    </div>
  )
}
