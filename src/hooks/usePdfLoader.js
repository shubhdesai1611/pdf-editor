import { useState, useCallback } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import { fileToArrayBuffer } from '../utils/fileUtils'

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js'

export function usePdfLoader() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadPdf = useCallback(async (file) => {
    setLoading(true)
    setError(null)
    try {
      const arrayBuffer = await fileToArrayBuffer(file)
      const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      setLoading(false)
      return { pdfDoc, pageCount: pdfDoc.numPages }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return null
    }
  }, [])

  return { loadPdf, loading, error }
}
