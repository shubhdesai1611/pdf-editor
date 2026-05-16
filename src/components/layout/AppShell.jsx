import { useEffect } from 'react'
import Topbar from './Topbar'
import Sidebar from './Sidebar'
import PageList from '../viewer/PageList'
import PageThumbnails from '../pages/PageThumbnails'
import ToolOptions from '../toolbar/ToolOptions'
import { useUndoRedo } from '../../hooks/useUndoRedo'

export default function AppShell() {
  const { undo, redo, canUndo, canRedo } = useUndoRedo()

  useEffect(() => {
    function onKeyDown(e) {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault()
        if (e.shiftKey) { if (canRedo) redo() }
        else { if (canUndo) undo() }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undo, redo, canUndo, canRedo])

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: 'var(--bg-app)' }}>
      <Topbar />
      <ToolOptions />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <PageList />
        <PageThumbnails />
      </div>
    </div>
  )
}
