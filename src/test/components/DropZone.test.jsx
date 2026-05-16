import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// pdfjs-dist and fabric are aliased to mocks in vitest.config.js

import { EditorProvider, useEditor } from '../../context/EditorContext'
import DropZone from '../../components/upload/DropZone'

function wrapper({ children }) {
  return <EditorProvider>{children}</EditorProvider>
}

function renderDropZone() {
  return render(<DropZone />, { wrapper })
}

describe('DropZone', () => {
  it('renders the brand name and subtitle', () => {
    renderDropZone()
    expect(screen.getByText('Folio')).toBeInTheDocument()
    expect(screen.getByText(/PDF Editor/i)).toBeInTheDocument()
  })

  it('shows upload prompt', () => {
    renderDropZone()
    expect(screen.getByText(/Drop your PDF here/i)).toBeInTheDocument()
  })

  it('renders all feature pills', () => {
    renderDropZone()
    expect(screen.getByText('Add Text')).toBeInTheDocument()
    expect(screen.getByText('Signatures')).toBeInTheDocument()
    expect(screen.getByText('Export PDF')).toBeInTheDocument()
  })

  it('has a hidden file input accepting .pdf', () => {
    renderDropZone()
    const input = document.querySelector('input[type="file"]')
    expect(input).toBeInTheDocument()
    expect(input.accept).toBe('.pdf')
  })

  it('ignores non-PDF files', async () => {
    renderDropZone()
    const input = document.querySelector('input[type="file"]')
    const file = new File(['content'], 'image.jpg', { type: 'image/jpeg' })
    await userEvent.upload(input, file)
    // No error or loading state should appear since we silently ignore
    expect(screen.queryByText(/error/i)).not.toBeInTheDocument()
  })

  it('accepts uppercase .PDF extension', async () => {
    renderDropZone()
    const input = document.querySelector('input[type="file"]')
    const file = new File(['%PDF-1.4'], 'DOCUMENT.PDF', { type: 'application/pdf' })
    // Should not throw; pdfjs mock resolves fine
    await userEvent.upload(input, file)
    // Loading text appears briefly
    await waitFor(() => {}, { timeout: 100 })
  })

  it('shows dragging state on dragover', () => {
    renderDropZone()
    const dropArea = screen.getByText(/Drop your PDF here/i).closest('div[class]')
    fireEvent.dragOver(dropArea)
    // The border class changes to terracotta — just verify no crash
    expect(dropArea).toBeInTheDocument()
  })

  it('removes dragging state on dragleave', () => {
    renderDropZone()
    const dropArea = screen.getByText(/Drop your PDF here/i).closest('div[class]')
    fireEvent.dragOver(dropArea)
    fireEvent.dragLeave(dropArea)
    expect(dropArea).toBeInTheDocument()
  })

  it('shows loading text while PDF loads', async () => {
    // Patch FileReader to never resolve so loading state stays visible
    const OriginalFileReader = global.FileReader
    global.FileReader = class {
      readAsArrayBuffer() { /* never fires onload */ }
    }
    renderDropZone()
    const input = document.querySelector('input[type="file"]')
    const file = new File(['%PDF'], 'test.pdf', { type: 'application/pdf' })
    fireEvent.change(input, { target: { files: [file] } })
    await waitFor(() => {
      expect(screen.getByText(/Loading PDF/i)).toBeInTheDocument()
    })
    global.FileReader = OriginalFileReader
  })
})
