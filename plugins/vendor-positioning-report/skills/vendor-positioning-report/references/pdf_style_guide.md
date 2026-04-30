# PDF, Word, And Matrix Style Guide

Use this reference when rendering the report or chart.

## IP And Trade Dress Guardrails

- Use original report layout, chart style, color palette, typography, and axis labels.
- Do not copy Gartner, Forrester, IDC, Everest, ISG, or other analyst-firm visual identities.
- Do not use analyst-firm logos, badges, titles, quadrant names, proprietary graphics, or protected text.
- Do not make the chart appear to be a licensed analyst artifact.
- Include the independent research disclaimer in the PDF.

## Matrix Rules

- Use neutral axis labels such as `Execution Strength` and `Strategic Direction Fit`, or buyer-specific alternatives.
- Use original quadrant labels, not analyst-firm labels.
- Show confidence visually when possible, for example by marker size, alpha, or separate annotation.
- Do not force even distribution. Use median thresholds, fixed thresholds, or expert-defined thresholds and disclose the method.
- If vendors cluster because scores are all high or all low, do not change the scores to fill the chart. Zoom the display axes to the observed score range and disclose that the underlying scores remain normalized to 0-100.
- Use a fixed 0-100 viewport only when absolute distance from the full scale is important to the reader.
- Keep labels legible. If labels collide, abbreviate vendor names in the chart and include a legend or table.
- Include an "as of" note in the chart.

## PDF Rules

- Use generic or organization-approved fonts, for example Arial, Helvetica, or a neutral sans-serif.
- Keep tables readable. Split wide tables or move detail to appendices.
- Put page breaks before major sections.
- Include confidentiality label and page numbers.
- Verify rendered pages, especially the matrix and wide tables.
- Keep rendered verification PNGs outside `outputs/final`; use a draft QA folder or run a no-render verification pass before delivery.

## Microsoft Word DOCX Rules

- Use DOCX when the user needs review, comments, tracked edits, internal circulation, or later manual editing in Microsoft Word.
- Build DOCX from the same rendered Markdown used for the PDF so the evidence, citations, scoring table, and source appendix remain consistent.
- Embed the matrix PNG in the DOCX and verify it is legible.
- Use readable heading styles, wrapped tables, repeated table headers where possible, and conservative fonts.
- Run `scripts/verify_docx.py` before delivery. When document rendering tools are available, render the DOCX to page images and inspect the matrix and wide tables.

## CSS Baseline

```css
@page {
  size: A4;
  margin: 20mm 16mm 18mm 16mm;
  @bottom-left { content: "Internal research"; font-size: 8pt; }
  @bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 8pt; }
}

body {
  font-family: Arial, Helvetica, sans-serif;
  font-size: 10.5pt;
  line-height: 1.45;
}

h1, h2, h3 {
  page-break-after: avoid;
}

h1 {
  font-size: 22pt;
}

h2 {
  font-size: 16pt;
  margin-top: 20pt;
}

h3 {
  font-size: 12.5pt;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 10pt 0;
  font-size: 8.5pt;
}

th, td {
  border: 0.5pt solid #999;
  padding: 4pt;
  vertical-align: top;
}

img {
  max-width: 100%;
}

.disclaimer {
  font-size: 8.5pt;
  border: 0.5pt solid #999;
  padding: 8pt;
}

.page-break {
  page-break-before: always;
}
```
