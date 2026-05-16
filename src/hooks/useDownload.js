import { useCallback } from 'react'
import { useEditor } from '../context/EditorContext'
import { exportPdf } from '../utils/pdfExport'

export function useDownload() {
  const { state, fabricCanvasMap } = useEditor()

  const download = useCallback(async () => {
    if (!state.pdfFile) return
    await exportPdf({
      pdfFile: state.pdfFile,
      pageOrder: state.pageOrder,
      pageRotations: state.pageRotations,
      fabricCanvasMap: fabricCanvasMap.current,
      formValues: state.formValues,
      formStyles: state.formStyles,
      filename: state.pdfFile.name.replace(/\.pdf$/i, '-edited.pdf'),
    })
  }, [state.pdfFile, state.pageOrder, state.pageRotations, state.formValues, state.formStyles, fabricCanvasMap])

  return { download }
}
