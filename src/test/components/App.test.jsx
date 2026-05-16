import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

// pdfjs-dist and fabric are aliased to mocks in vitest.config.js

import { EditorProvider, useEditor } from '../../context/EditorContext'
import App from '../../App'
import { useEffect } from 'react'

describe('App', () => {
  it('shows DropZone when no PDF is loaded', () => {
    render(
      <EditorProvider>
        <App />
      </EditorProvider>
    )
    expect(screen.getByText('Folio')).toBeInTheDocument()
    expect(screen.getByText(/Drop your PDF here/i)).toBeInTheDocument()
  })

  it('shows AppShell once a PDF is loaded', () => {
    function LoadPdf() {
      const { dispatch } = useEditor()
      useEffect(() => {
        dispatch({
          type: 'SET_PDF',
          pdfFile: { name: 'test.pdf' },
          pdfDoc: { numPages: 2, getPage: vi.fn(async () => ({
            getViewport: vi.fn(() => ({ width: 612, height: 792 })),
            render: vi.fn(() => ({ promise: Promise.resolve(), cancel: vi.fn() })),
          })) },
          pageCount: 2,
        })
      }, [])
      return <App />
    }
    render(
      <EditorProvider>
        <LoadPdf />
      </EditorProvider>
    )
    // AppShell renders the Topbar which shows the brand name + filename
    expect(screen.getAllByText('Folio').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('test.pdf')).toBeInTheDocument()
  })
})
