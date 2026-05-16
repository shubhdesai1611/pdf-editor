import { useState, useRef, useEffect, useCallback } from 'react'
import { fabric } from 'fabric'
import { useEditor } from '../../context/EditorContext'
import { TOOLS } from '../../constants/tools'
import { SIGNATURE_FONTS } from '../../constants/fonts'

export default function SignatureTool({ onClose }) {
  const { state, fabricCanvasMap } = useEditor()
  const [tab, setTab] = useState('type')
  const [typedText, setTypedText] = useState('Your Signature')
  const [selectedFont, setSelectedFont] = useState(SIGNATURE_FONTS[0].value)
  const [color, setColor] = useState('#2C1810')

  const drawCanvasRef = useRef(null)
  const drawFabricRef = useRef(null)
  const fileInputRef = useRef(null)

  // Init draw canvas
  useEffect(() => {
    if (tab !== 'draw' || !drawCanvasRef.current) return
    const el = drawCanvasRef.current
    el.width = 400
    el.height = 150
    const fc = new fabric.Canvas(el, {
      width: 400,
      height: 150,
      backgroundColor: '#fff',
      isDrawingMode: true,
    })
    if (fc.wrapperEl) {
      fc.wrapperEl.style.width = '400px'
      fc.wrapperEl.style.height = '150px'
    }
    fc.freeDrawingBrush.color = color
    fc.freeDrawingBrush.width = 2.5
    drawFabricRef.current = fc
    return () => { fc.dispose(); drawFabricRef.current = null }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab])

  useEffect(() => {
    if (drawFabricRef.current) {
      drawFabricRef.current.freeDrawingBrush.color = color
    }
  }, [color])

  const getSignatureDataUrl = useCallback(() => {
    if (tab === 'type') {
      const canvas = document.createElement('canvas')
      canvas.width = 400
      canvas.height = 120
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, 400, 120)
      ctx.font = `64px ${selectedFont}`
      ctx.fillStyle = color
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      ctx.fillText(typedText, 200, 60)
      return canvas.toDataURL('image/png')
    } else if (tab === 'draw' && drawFabricRef.current) {
      return drawFabricRef.current.toDataURL({ format: 'png' })
    }
    return null
  }, [tab, typedText, selectedFont, color])

  function placeOnCanvas(dataUrl) {
    const activePageIndex = state.pageOrder[state.currentPage] ?? state.pageOrder[0] ?? 0
    const fc = fabricCanvasMap.current[activePageIndex]
    if (!fc || !dataUrl) return
    fabric.Image.fromURL(dataUrl, (img) => {
      img.set({
        left: fc.width / 2 - 100,
        top: fc.height / 2 - 30,
        scaleX: 0.5,
        scaleY: 0.5,
        selectable: true,
      })
      fc.add(img)
      fc.setActiveObject(img)
      fc.renderAll()
    })
  }

  function handleUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      placeOnCanvas(ev.target.result)
      onClose()
    }
    reader.readAsDataURL(file)
  }

  function handleConfirm() {
    const dataUrl = getSignatureDataUrl()
    if (dataUrl) placeOnCanvas(dataUrl)
    onClose()
  }

  function clearDraw() {
    drawFabricRef.current?.clear()
    drawFabricRef.current?.setBackgroundColor('#fff', () => drawFabricRef.current?.renderAll())
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-sm">
      <div className="bg-cream rounded-2xl shadow-warm-lg w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-parchment-dark">
          <h2 className="font-serif text-lg text-ink">Add Signature</h2>
          <button onClick={onClose} className="text-brown-light hover:text-ink transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-parchment-dark">
          {['type', 'draw', 'upload'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 text-sm capitalize transition-colors ${
                tab === t
                  ? 'text-terracotta border-b-2 border-terracotta font-medium'
                  : 'text-brown-light hover:text-brown-mid'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'type' && (
            <div className="space-y-4">
              <input
                type="text"
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                className="w-full border border-parchment-dark rounded-lg px-3 py-2 text-sm bg-smoke focus:outline-none focus:border-amber"
                placeholder="Type your signature"
              />
              <div className="flex gap-2 flex-wrap">
                {SIGNATURE_FONTS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setSelectedFont(f.value)}
                    className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      selectedFont === f.value
                        ? 'border-terracotta bg-terracotta/10 text-terracotta'
                        : 'border-parchment-dark text-brown-mid hover:border-amber'
                    }`}
                    style={{ fontFamily: f.value }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div
                className="w-full h-20 rounded-lg border border-parchment-dark flex items-center justify-center"
                style={{ background: '#fff' }}
              >
                <span style={{ fontFamily: selectedFont, fontSize: 36, color }}>
                  {typedText}
                </span>
              </div>
            </div>
          )}

          {tab === 'draw' && (
            <div className="space-y-3">
              <div className="rounded-lg overflow-hidden border border-parchment-dark" style={{ width: 400, height: 150 }}>
                <canvas ref={drawCanvasRef} /></div>
              <button
                onClick={clearDraw}
                className="text-xs text-brown-light hover:text-terracotta transition-colors"
              >
                Clear
              </button>
            </div>
          )}

          {tab === 'upload' && (
            <div className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-28 rounded-xl border-2 border-dashed border-parchment-dark flex flex-col items-center justify-center cursor-pointer hover:border-amber transition-colors"
              >
                <p className="text-sm text-brown-mid">Click to upload image</p>
                <p className="text-xs text-brown-light mt-1">PNG, JPG supported</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUpload}
              />
            </div>
          )}

          {/* Color picker (type + draw) */}
          {tab !== 'upload' && (
            <div className="flex items-center gap-2 mt-4">
              <span className="text-xs text-brown-light">Color</span>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)}
                className="w-6 h-6 rounded cursor-pointer border border-parchment-dark" />
            </div>
          )}
        </div>

        {tab !== 'upload' && (
          <div className="flex justify-end gap-3 px-6 pb-6">
            <button onClick={onClose} className="px-4 py-2 text-sm text-brown-mid hover:text-ink transition-colors">
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="px-5 py-2 bg-terracotta text-cream rounded-lg text-sm font-medium hover:bg-terracotta-dark transition-colors"
            >
              Place Signature
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
