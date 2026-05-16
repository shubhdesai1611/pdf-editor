# Folio — PDF Editor

Client-side PDF editor. No backend. React 18 + Vite + PDF.js + pdf-lib + Fabric.js.

## Stack
| Layer | Library |
|-------|---------|
| UI | React 18 + Vite |
| PDF render | pdfjs-dist ^3.x |
| PDF export | pdf-lib |
| Annotation canvas | Fabric.js ^5.3 |
| Styling | Tailwind CSS v3 |
| Testing | Vitest + @testing-library/react |

## Scripts
```bash
npm run dev           # localhost:5173
npm run build
npm run test          # 124 tests
npm run test:coverage
```

## Core Invariants (non-obvious)
- **Three-layer stack per page:** PDF.js canvas → Fabric canvas (z:1, absolute) → FormFieldOverlay div (z:2, absolute). Fabric `.wrapperEl` forced `position:absolute` or DOM gaps appear between pages.
- **PDF render + Fabric init in ONE effect** in `useFabricCanvas.js` — avoids sizing race.
- **Annotations stored as 0–1 fractions** (not pixels) via `normalizeAnnotations`/`denormalizeAnnotations` in `fabricHelpers.js` — scale-independent.
- **`undoVersion` counter** triggers canvas reload on undo/redo (effect dependency), avoiding direct Fabric↔React state sync.
- **`fabricCanvasMap`** lives in context as `useRef` (not state) — Fabric instances can't serialize.
- **pdf-lib export:** use `instanceof PDFTextField` not `field.constructor.name` — Vite minifies class names. Must `save()` + `PDFDocument.load()` after `flatten()` before `copyPages`.

## Key Files
```
src/context/EditorContext.jsx           state + reducer
src/hooks/useFabricCanvas.js            PDF render + Fabric + tool modes
src/components/viewer/PageCanvas.jsx    three-layer page
src/components/viewer/FormFieldOverlay.jsx  HTML form fields over PDF
src/utils/pdfExport.js                  pdf-lib export pipeline
src/utils/fabricHelpers.js              Fabric factories + coord normalization
src/components/layout/AppShell.jsx      keyboard shortcuts
src/components/layout/Sidebar.jsx       tool buttons
src/constants/tools.js                  TOOLS enum + TOOL_GROUPS
```

## Design Tokens
```
Cream bg:          #FAF6F0   Brown sidebar:    #3D2B1F
Parchment panel:   #EDE0CC   Terracotta accent:#C15F3C
Amber hover:       #D48B3A   Ink text:         #2C1810
Canvas bg:         #E8DDD0
```
