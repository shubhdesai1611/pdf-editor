import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EditorProvider, useEditor } from '../../context/EditorContext'
import PageContextMenu from '../../components/pages/PageContextMenu'
import { useEffect } from 'react'

function renderMenu({ orderIndex = 0, pageIndex = 0, onClose = vi.fn() } = {}) {
  // Pre-load a 3-page PDF so pageOrder is [0,1,2]
  function Inner() {
    const { dispatch } = useEditor()
    useEffect(() => {
      dispatch({ type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 })
    }, [])
    return <PageContextMenu orderIndex={orderIndex} pageIndex={pageIndex} x={100} y={100} onClose={onClose} />
  }
  return render(
    <EditorProvider>
      <Inner />
    </EditorProvider>
  )
}

describe('PageContextMenu', () => {
  it('renders rotate CW, rotate CCW, and delete options', () => {
    renderMenu()
    expect(screen.getByText(/Rotate CW/i)).toBeInTheDocument()
    expect(screen.getByText(/Rotate CCW/i)).toBeInTheDocument()
    expect(screen.getByText(/Delete Page/i)).toBeInTheDocument()
  })

  it('calls onClose after rotating CW', async () => {
    const onClose = vi.fn()
    renderMenu({ onClose })
    fireEvent.click(screen.getByText(/Rotate CW/i))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('calls onClose after rotating CCW', () => {
    const onClose = vi.fn()
    renderMenu({ onClose })
    fireEvent.click(screen.getByText(/Rotate CCW/i))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('calls onClose after deleting', () => {
    const onClose = vi.fn()
    renderMenu({ onClose })
    fireEvent.click(screen.getByText(/Delete Page/i))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('rotating CW sets rotation to 90 in state', () => {
    // Verify via state after click: rotate page 1 CW should make pageRotations[1] === 90
    let editorState = null
    function StateCapture() {
      const { state } = useEditor()
      editorState = state
      return null
    }
    function Inner() {
      const { dispatch } = useEditor()
      useEffect(() => { dispatch({ type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 }) }, [])
      return (
        <>
          <StateCapture />
          <PageContextMenu orderIndex={0} pageIndex={1} x={0} y={0} onClose={vi.fn()} />
        </>
      )
    }
    render(<EditorProvider><Inner /></EditorProvider>)
    fireEvent.click(screen.getByText(/Rotate CW/i))
    expect(editorState.pageRotations[1]).toBe(90)
  })

  it('rotating CCW sets rotation to 270 in state', () => {
    let editorState = null
    function StateCapture() { const { state } = useEditor(); editorState = state; return null }
    function Inner() {
      const { dispatch } = useEditor()
      useEffect(() => { dispatch({ type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 2 }) }, [])
      return (
        <>
          <StateCapture />
          <PageContextMenu orderIndex={0} pageIndex={0} x={0} y={0} onClose={vi.fn()} />
        </>
      )
    }
    render(<EditorProvider><Inner /></EditorProvider>)
    fireEvent.click(screen.getByText(/Rotate CCW/i))
    expect(editorState.pageRotations[0]).toBe(270)
  })

  it('deleting a page removes it from pageOrder', () => {
    let editorState = null
    function StateCapture() { const { state } = useEditor(); editorState = state; return null }
    function Inner() {
      const { dispatch } = useEditor()
      useEffect(() => { dispatch({ type: 'SET_PDF', pdfFile: {}, pdfDoc: {}, pageCount: 3 }) }, [])
      return (
        <>
          <StateCapture />
          <PageContextMenu orderIndex={2} pageIndex={2} x={0} y={0} onClose={vi.fn()} />
        </>
      )
    }
    render(<EditorProvider><Inner /></EditorProvider>)
    fireEvent.click(screen.getByText(/Delete Page/i))
    expect(editorState.pageOrder).toEqual([0, 1])
  })
})
