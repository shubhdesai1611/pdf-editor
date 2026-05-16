// Minimal pdfjs-dist mock

export const GlobalWorkerOptions = { workerSrc: '' }

function makeMockPage(pageNum) {
  return {
    pageNumber: pageNum,
    getViewport: vi.fn(({ scale = 1, rotation = 0 } = {}) => ({
      width: 612 * scale,
      height: 792 * scale,
      rotation,
    })),
    render: vi.fn(() => ({
      promise: Promise.resolve(),
      cancel: vi.fn(),
    })),
  }
}

export function getDocument({ data } = {}) {
  const numPages = 3
  return {
    promise: Promise.resolve({
      numPages,
      getPage: vi.fn(async (n) => makeMockPage(n)),
    }),
  }
}
