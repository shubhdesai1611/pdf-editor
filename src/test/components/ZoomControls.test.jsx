import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EditorProvider } from '../../context/EditorContext'
import ZoomControls from '../../components/viewer/ZoomControls'

function renderZoom(initialScale) {
  // Wrap in provider; override initial scale by dispatching after mount if needed
  const result = render(
    <EditorProvider>
      <ZoomControls />
    </EditorProvider>
  )
  return result
}

describe('ZoomControls', () => {
  it('shows default zoom percentage', () => {
    renderZoom()
    // Default scale is 1.5 → 150%
    expect(screen.getByText('150%')).toBeInTheDocument()
  })

  it('zoom in button increases scale', () => {
    renderZoom()
    const zoomIn = screen.getByTitle('Zoom in')
    fireEvent.click(zoomIn)
    expect(screen.getByText('175%')).toBeInTheDocument()
  })

  it('zoom out button decreases scale', () => {
    renderZoom()
    const zoomOut = screen.getByTitle('Zoom out')
    fireEvent.click(zoomOut)
    expect(screen.getByText('125%')).toBeInTheDocument()
  })

  it('reset button returns to 100%', () => {
    renderZoom()
    // Zoom in first
    fireEvent.click(screen.getByTitle('Zoom in'))
    fireEvent.click(screen.getByText('Reset'))
    expect(screen.getByText('100%')).toBeInTheDocument()
  })

  it('does not go below 50% (clamp)', () => {
    renderZoom()
    const zoomOut = screen.getByTitle('Zoom out')
    // 1.5 → 1.25 → 1.0 → 0.75 → 0.5 → try one more
    for (let i = 0; i < 5; i++) fireEvent.click(zoomOut)
    expect(screen.getByText('50%')).toBeInTheDocument()
    fireEvent.click(zoomOut)
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('does not go above 300% (clamp)', () => {
    renderZoom()
    const zoomIn = screen.getByTitle('Zoom in')
    // 1.5 + 7×0.25 = 3.25 → clamped to 3
    for (let i = 0; i < 10; i++) fireEvent.click(zoomIn)
    expect(screen.getByText('300%')).toBeInTheDocument()
  })
})
