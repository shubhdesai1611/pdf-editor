import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fileToArrayBuffer, dataUrlToUint8Array, downloadBlob } from '../../utils/fileUtils'

describe('fileToArrayBuffer', () => {
  it('resolves with an ArrayBuffer', async () => {
    const content = new Uint8Array([1, 2, 3])
    const file = new File([content], 'test.pdf', { type: 'application/pdf' })
    const result = await fileToArrayBuffer(file)
    expect(result).toBeInstanceOf(ArrayBuffer)
    expect(new Uint8Array(result)).toEqual(content)
  })

  it('rejects when FileReader errors', async () => {
    // Create a file-like object whose FileReader will error
    const file = { name: 'bad.pdf' }
    // Override global FileReader to simulate error
    const OriginalFileReader = global.FileReader
    global.FileReader = class {
      readAsArrayBuffer() { setTimeout(() => this.onerror(new Error('read failed')), 0) }
    }
    await expect(fileToArrayBuffer(file)).rejects.toBeTruthy()
    global.FileReader = OriginalFileReader
  })
})

describe('dataUrlToUint8Array', () => {
  it('converts a simple base64 data URL', () => {
    // "abc" in base64 is "YWJj"
    const dataUrl = 'data:text/plain;base64,YWJj'
    const result = dataUrlToUint8Array(dataUrl)
    expect(result).toBeInstanceOf(Uint8Array)
    expect(result[0]).toBe('a'.charCodeAt(0))
    expect(result[1]).toBe('b'.charCodeAt(0))
    expect(result[2]).toBe('c'.charCodeAt(0))
  })

  it('returns correct length', () => {
    const text = 'Hello'
    const encoded = btoa(text)
    const result = dataUrlToUint8Array(`data:text/plain;base64,${encoded}`)
    expect(result.length).toBe(text.length)
  })
})

describe('downloadBlob', () => {
  beforeEach(() => {
    vi.spyOn(document.body, 'appendChild').mockImplementation(() => {})
    vi.spyOn(document.body, 'removeChild').mockImplementation(() => {})
  })

  it('creates an anchor and triggers click', () => {
    const clickSpy = vi.fn()
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: clickSpy,
      style: {},
    })
    const blob = new Blob(['test'], { type: 'application/pdf' })
    downloadBlob(blob, 'output.pdf')
    expect(URL.createObjectURL).toHaveBeenCalledWith(blob)
    expect(clickSpy).toHaveBeenCalled()
    createElementSpy.mockRestore()
  })

  it('sets the filename on the anchor', () => {
    let anchor = null
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'a') {
        anchor = { href: '', download: '', click: vi.fn() }
        return anchor
      }
    })
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    downloadBlob(blob, 'my-file.pdf')
    expect(anchor.download).toBe('my-file.pdf')
    vi.restoreAllMocks()
  })
})
