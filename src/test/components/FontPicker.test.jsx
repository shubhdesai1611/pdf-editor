import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EditorProvider } from '../../context/EditorContext'
import FontPicker from '../../components/toolbar/FontPicker'
import { FONTS } from '../../constants/fonts'

function renderFontPicker() {
  return render(
    <EditorProvider>
      <FontPicker />
    </EditorProvider>
  )
}

describe('FontPicker', () => {
  it('renders a font family select', () => {
    renderFontPicker()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('select has all defined fonts as options', () => {
    renderFontPicker()
    const select = screen.getByRole('combobox')
    const options = Array.from(select.options).map(o => o.value)
    FONTS.forEach(f => expect(options).toContain(f.value))
  })

  it('default font is Georgia', () => {
    renderFontPicker()
    const select = screen.getByRole('combobox')
    expect(select.value).toBe('Georgia')
  })

  it('has a font size number input', () => {
    renderFontPicker()
    const input = screen.getByRole('spinbutton')
    expect(input).toBeInTheDocument()
    expect(input.value).toBe('16')
  })

  it('has Bold and Italic toggle buttons', () => {
    renderFontPicker()
    expect(screen.getByText('B')).toBeInTheDocument()
    expect(screen.getByText('I')).toBeInTheDocument()
  })

  it('bold button toggles active state on click', () => {
    renderFontPicker()
    const boldBtn = screen.getByText('B')
    // Initially not bold → bg is parchment
    expect(boldBtn).not.toHaveClass('bg-terracotta')
    fireEvent.click(boldBtn)
    expect(boldBtn).toHaveClass('bg-terracotta')
    fireEvent.click(boldBtn)
    expect(boldBtn).not.toHaveClass('bg-terracotta')
  })

  it('italic button toggles active state on click', () => {
    renderFontPicker()
    const italicBtn = screen.getByText('I')
    fireEvent.click(italicBtn)
    expect(italicBtn).toHaveClass('bg-terracotta')
  })

  it('changing font size updates the input', () => {
    renderFontPicker()
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: '24' } })
    expect(input.value).toBe('24')
  })
})
