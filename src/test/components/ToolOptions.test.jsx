import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EditorProvider, useEditor } from '../../context/EditorContext'
import ToolOptions from '../../components/toolbar/ToolOptions'
import { TOOLS } from '../../constants/tools'
import { useEffect } from 'react'

// Helper: renders ToolOptions and dispatches SET_TOOL before mount
function renderWithTool(tool) {
  function Inner() {
    const { dispatch } = useEditor()
    useEffect(() => { dispatch({ type: 'SET_TOOL', tool }) }, [])
    return <ToolOptions />
  }
  return render(
    <EditorProvider>
      <Inner />
    </EditorProvider>
  )
}

describe('ToolOptions – select tool', () => {
  it('shows a fallback hint for select tool', () => {
    renderWithTool(TOOLS.SELECT)
    expect(screen.getByText(/select tool selected/i)).toBeInTheDocument()
  })
})

describe('ToolOptions – text tool', () => {
  it('shows FontPicker components', () => {
    renderWithTool(TOOLS.TEXT)
    expect(screen.getByRole('combobox')).toBeInTheDocument()     // font select
    expect(screen.getByText('B')).toBeInTheDocument()
    expect(screen.getByText('I')).toBeInTheDocument()
  })

  it('shows ColorPicker', () => {
    renderWithTool(TOOLS.TEXT)
    expect(screen.getByText('Opacity')).toBeInTheDocument()
  })

  it('does not show stroke slider', () => {
    renderWithTool(TOOLS.TEXT)
    expect(screen.queryByText('Stroke')).not.toBeInTheDocument()
  })
})

describe('ToolOptions – pen tool', () => {
  it('shows stroke slider', () => {
    renderWithTool(TOOLS.PEN)
    expect(screen.getByText('Stroke')).toBeInTheDocument()
  })

  it('shows ColorPicker', () => {
    renderWithTool(TOOLS.PEN)
    expect(screen.getByText('Opacity')).toBeInTheDocument()
  })

  it('does not show FontPicker', () => {
    renderWithTool(TOOLS.PEN)
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })
})

describe('ToolOptions – rect/ellipse/line/arrow tools', () => {
  ;[TOOLS.RECT, TOOLS.ELLIPSE, TOOLS.LINE, TOOLS.ARROW].forEach(tool => {
    it(`shows stroke slider for ${tool}`, () => {
      renderWithTool(tool)
      expect(screen.getByText('Stroke')).toBeInTheDocument()
    })
  })
})

describe('ToolOptions – highlight/underline/strikethrough', () => {
  ;[TOOLS.HIGHLIGHT, TOOLS.UNDERLINE, TOOLS.STRIKETHROUGH].forEach(tool => {
    it(`shows ColorPicker for ${tool} but not stroke slider`, () => {
      renderWithTool(tool)
      expect(screen.getByText('Opacity')).toBeInTheDocument()
      expect(screen.queryByText('Stroke')).not.toBeInTheDocument()
    })
  })
})

describe('ToolOptions – whiteout/image/signature tools', () => {
  ;[TOOLS.WHITEOUT, TOOLS.IMAGE, TOOLS.SIGNATURE].forEach(tool => {
    it(`shows fallback hint for ${tool}`, () => {
      renderWithTool(tool)
      expect(screen.getByText(new RegExp(`${tool} tool selected`, 'i'))).toBeInTheDocument()
    })
  })
})
