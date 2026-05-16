---
trigger: any code change
summary: Core dev constraints for Folio
---

# Development Rules

**Do:** Stay in task scope — no bonus features.

**fabricHelpers.js changes:** Update `normalizeAnnotations` AND `denormalizeAnnotations` symmetrically. Run tests after.

**Adding a tool:**
1. Add to `constants/tools.js` TOOLS enum + TOOL_GROUPS
2. Add case in `useFabricCanvas.js` `setupToolMode`
3. Add test in `ToolOptions.test.jsx`

**pdfjs-dist:** Must stay in `optimizeDeps.include` in `vite.config.js` (worker bundling). After version update: `cp node_modules/pdfjs-dist/build/pdf.worker.min.js public/`
