import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EditorProvider } from '../../context/EditorContext'
import ColorPicker from '../../components/toolbar/ColorPicker'

function renderColorPicker() {
  return render(
    <EditorProvider>
      <ColorPicker />
    </EditorProvider>
  )
}

describe('ColorPicker', () => {
  it('renders 8 preset color swatches', () => {
    renderColorPicker()
    // Each swatch is a button with a title that is a hex color
    const swatches = screen.getAllByRole('button').filter(b => b.title?.startsWith('#'))
    expect(swatches).toHaveLength(8)
  })

  it('renders an opacity slider', () => {
    renderColorPicker()
    const slider = screen.getByRole('slider')
    expect(slider).toBeInTheDocument()
    expect(slider).toHaveAttribute('min', '0.1')
    expect(slider).toHaveAttribute('max', '1')
  })

  it('shows opacity label', () => {
    renderColorPicker()
    expect(screen.getByText('Opacity')).toBeInTheDocument()
  })

  it('changing opacity slider updates displayed percentage', () => {
    renderColorPicker()
    const slider = screen.getByRole('slider')
    fireEvent.change(slider, { target: { value: '0.5' } })
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('clicking a preset swatch does not throw', () => {
    renderColorPicker()
    const swatches = screen.getAllByRole('button').filter(b => b.title?.startsWith('#'))
    expect(() => fireEvent.click(swatches[0])).not.toThrow()
  })

  it('has a custom color input of type color', () => {
    renderColorPicker()
    const colorInput = document.querySelector('input[type="color"]')
    expect(colorInput).toBeInTheDocument()
  })
})
