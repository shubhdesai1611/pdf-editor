import { useEditor } from './context/EditorContext'
import DropZone from './components/upload/DropZone'
import AppShell from './components/layout/AppShell'

export default function App() {
  const { state } = useEditor()
  return state.pdfDoc ? <AppShell /> : <DropZone />
}
