---
trigger: editing pdfExport.js or export pipeline
summary: pdf-lib export pipeline gotchas
---

# PDF Export Rules

**Pipeline order:**
1. `PDFDocument.load(originalBytes)`
2. Fill form fields → `form.flatten()`
3. `srcDoc.save()` → `PDFDocument.load(savedBytes)` ← **required or flattened content won't transfer via copyPages**
4. Copy pages in `pageOrder`, apply rotations (`degrees()` from pdf-lib)
5. Embed Fabric PNG (`canvas.toDataURL('png')`) and draw over each page

**Field type checks:** Always `instanceof PDFTextField / PDFCheckBox / PDFRadioGroup / PDFDropdown` — never `field.constructor.name` (Vite minifies class names, breaks in production).

**Checkbox values:** `'Off'` = unchecked, `exportValue` (e.g. `'Yes'`) = checked.
