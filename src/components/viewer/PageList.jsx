import { useEditor } from '../../context/EditorContext'
import PageCanvas from './PageCanvas'

export default function PageList() {
  const { state } = useEditor()
  const { pageOrder } = state

  return (
    <div
      className="flex-1 overflow-y-auto py-8"
      style={{ background: 'var(--canvas-bg)' }}
    >
      <div className="flex flex-col items-center gap-8 px-4">
        {pageOrder.map((pageIndex) => (
          <div key={pageIndex} className="w-full flex flex-col items-center">
            <PageCanvas pageIndex={pageIndex} />
            <p className="mt-2 text-xs text-brown-light select-none">
              Page {pageIndex + 1}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
