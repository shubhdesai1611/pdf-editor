---
trigger: editing FormFieldOverlay.jsx or form field behavior
summary: HTML form field overlay system
---

# Form Fields

**Positioning:** `page.getAnnotations()` → filter `subtype === 'Widget'` → `viewport.convertToViewportRectangle(a.rect)` → absolute-position HTML elements.

**Supported types:** text (Tx), multiline textarea (Tx+multiLine), checkbox (Btn+checkBox), radio (Btn+radioButton), select (Ch).

**Style flow:**
- `FOCUS_FORM_FIELD` → loads saved `formStyles[pageIndex][fieldName]` into `toolOptions`
- `SET_TOOL_OPTIONS` → auto-saves to `formStyles` when `formFieldFocused` is set
- Focused field: render with live `toolOptions`. Unfocused: render with saved `formStyles`.

**Blur guard:** Check `isInToolbar()` on blur — skip blur dispatch if user clicked toolbar (preserves focus for style changes).

**Pointer events:** Wrapper `pointerEvents:none`, inputs `pointerEvents:auto` — lets Fabric handle canvas clicks.
