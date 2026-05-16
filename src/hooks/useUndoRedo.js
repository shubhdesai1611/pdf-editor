import { useEditor } from '../context/EditorContext'

export function useUndoRedo() {
  const { state, dispatch } = useEditor()
  const canUndo = state.historyIndex > 0
  const canRedo = state.historyIndex < state.history.length - 1

  const undo = () => dispatch({ type: 'UNDO' })
  const redo = () => dispatch({ type: 'REDO' })

  return { canUndo, canRedo, undo, redo }
}
