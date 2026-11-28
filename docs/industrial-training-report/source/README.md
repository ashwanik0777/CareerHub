# Industrial training report – source

Builds `../CareerHub_Industrial_Training_Report.pdf` and `.docx` (25 pages, A4) from one content file.

1. Fill in your details at the top of `content.mjs` (`META`: roll number, guide, mentor, HOD, dates, session).
   Every value in square brackets is a placeholder.
2. Rebuild both files (needs Node 20+ and Google Chrome):

   ```bash
   npm install
   npm run build
   ```

The build prints the free space left on every page and flags any page that overflows.

| File | What it holds |
|---|---|
| `content.mjs` | All text, tables, figure and page layout of the report |
| `figs.mjs` | The diagrams (SVG), rendered to `figs/` |
| `build-pdf.mjs` | HTML layout, page borders, overflow check, PDF printing |
| `build-docx.mjs` | The editable Word version |
| `assets/` | GBU logo, GARA logo, app screenshots |
