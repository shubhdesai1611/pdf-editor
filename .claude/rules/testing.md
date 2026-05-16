---
trigger: writing or editing tests
summary: Testing constraints for Folio
---

# Testing Rules

- Test EditorContext via real dispatch + state inspection — do NOT mock reducer internals.
- `vi.fn()` for callbacks, `fireEvent` for interactions, `waitFor` only when async.
- One behavior per test.
- `fabric` and `pdfjs-dist` are globally aliased in `vitest.config.js` — no per-file `vi.mock()`.
