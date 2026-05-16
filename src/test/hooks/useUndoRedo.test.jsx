import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EditorProvider, useEditor } from '../../context/EditorContext'
import { useUndoRedo } from '../../hooks/useUndoRedo'

// Test component that exercises the hook
function UndoRedoHarness() {
  const { dispatch } = useEditor()
  const { canUndo, canRedo, undo, redo } = useUndoRedo()

  function addAnnotation(id) {
    dispatch({ type: 'UPDATE_ANNOTATIONS', pageIndex: 0, json: { objects: [{ id }] } })
  }

  return (
    <div>
      <button onClick={() => addAnnotation('a')}>add-a</button>
      <button onClick={() => addAnnotation('b')}>add-b</button>
      <button onClick={undo} disabled={!canUndo}>undo</button>
      <button onClick={redo} disabled={!canRedo}>redo</button>
      <span data-testid="can-undo">{String(canUndo)}</span>
      <span data-testid="can-redo">{String(canRedo)}</span>
    </div>
  )
}

function renderHarness() {
  return render(
    <EditorProvider>
      <UndoRedoHarness />
    </EditorProvider>
  )
}

describe('useUndoRedo', () => {
  it('canUndo is false initially', () => {
    renderHarness()
    expect(screen.getByTestId('can-undo').textContent).toBe('false')
  })

  it('canRedo is false initially', () => {
    renderHarness()
    expect(screen.getByTestId('can-redo').textContent).toBe('false')
  })

  it('canUndo becomes true after adding an annotation', () => {
    renderHarness()
    fireEvent.click(screen.getByText('add-a'))
    expect(screen.getByTestId('can-undo').textContent).toBe('true')
  })

  it('canRedo becomes true after undo', () => {
    renderHarness()
    fireEvent.click(screen.getByText('add-a'))
    fireEvent.click(screen.getByText('undo'))
    expect(screen.getByTestId('can-redo').textContent).toBe('true')
  })

  it('canUndo is false after undoing to start', () => {
    renderHarness()
    fireEvent.click(screen.getByText('add-a'))
    fireEvent.click(screen.getByText('undo'))
    expect(screen.getByTestId('can-undo').textContent).toBe('false')
  })

  it('undo button is disabled when canUndo is false', () => {
    renderHarness()
    expect(screen.getByText('undo')).toBeDisabled()
  })

  it('redo button is disabled when canRedo is false', () => {
    renderHarness()
    expect(screen.getByText('redo')).toBeDisabled()
  })

  it('undo and redo buttons cycle through history', () => {
    renderHarness()
    fireEvent.click(screen.getByText('add-a'))
    fireEvent.click(screen.getByText('add-b'))
    // undo back to after add-a
    fireEvent.click(screen.getByText('undo'))
    expect(screen.getByTestId('can-undo').textContent).toBe('true')
    expect(screen.getByTestId('can-redo').textContent).toBe('true')
    // redo back to add-b
    fireEvent.click(screen.getByText('redo'))
    expect(screen.getByTestId('can-redo').textContent).toBe('false')
  })
})
