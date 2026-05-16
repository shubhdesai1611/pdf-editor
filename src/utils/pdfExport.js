import { PDFDocument, degrees, PDFTextField, PDFCheckBox, PDFRadioGroup, PDFDropdown, PDFOptionList } from 'pdf-lib'
import { fileToArrayBuffer, dataUrlToUint8Array, downloadBlob } from './fileUtils'

export async function exportPdf({
  pdfFile,
  pageOrder,
  pageRotations,
  fabricCanvasMap,
  formValues,
  formStyles,
  filename,
}) {
  const originalBytes = await fileToArrayBuffer(pdfFile)
  const srcDoc = await PDFDocument.load(originalBytes)

  // Fill form fields then flatten so values bake into page content
  try {
    const form = srcDoc.getForm()
    for (const fields of Object.values(formValues || {})) {
      for (const [fieldName, value] of Object.entries(fields)) {
        try {
          const field = form.getField(fieldName)
          if (field instanceof PDFTextField) field.setText(String(value))
          else if (field instanceof PDFCheckBox) {
            const on = value !== 'Off' && value !== '' && value !== false && value != null
            on ? field.check() : field.uncheck()
          }
          else if (field instanceof PDFRadioGroup) field.select(String(value))
          else if (field instanceof PDFDropdown || field instanceof PDFOptionList) field.select(String(value))
        } catch {}
      }
    }
    form.flatten()
  } catch {}

  // Save + reload ensures flattened content is fully committed before copyPages
  const filledBytes = await srcDoc.save()
  const filledDoc = await PDFDocument.load(filledBytes)

  const newDoc = await PDFDocument.create()
  const copiedPages = await newDoc.copyPages(filledDoc, pageOrder)

  for (let i = 0; i < copiedPages.length; i++) {
    const page = copiedPages[i]
    newDoc.addPage(page)

    const originalIndex = pageOrder[i]
    const rotation = pageRotations[originalIndex] || 0
    if (rotation !== 0) {
      page.setRotation(degrees(rotation))
    }

    const fabricCanvas = fabricCanvasMap[originalIndex]
    if (fabricCanvas) {
      const dataUrl = fabricCanvas.toDataURL({ format: 'png', multiplier: 1 })
      if (dataUrl && dataUrl !== 'data:,') {
        const pngBytes = dataUrlToUint8Array(dataUrl)
        const pngImage = await newDoc.embedPng(pngBytes)
        const { width, height } = page.getSize()
        page.drawImage(pngImage, { x: 0, y: 0, width, height })
      }
    }
  }

  const pdfBytes = await newDoc.save()
  const blob = new Blob([pdfBytes], { type: 'application/pdf' })
  downloadBlob(blob, filename || 'edited.pdf')
}
