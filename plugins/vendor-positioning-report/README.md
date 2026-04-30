# Vendor Positioning Report Plugin for Claude Code

Create independent, evidence-based vendor positioning matrix reports with sourced scoring, original two-axis matrices, and bank/regulatory due-diligence appendices — delivered as PDF, Microsoft Word/DOCX, or both.

## Features

- **Independent Matrix**: Produces original two-axis positioning matrices that avoid Gartner Magic Quadrant trade dress, naming, and structure
- **Evidence-led Scoring**: Every vendor score is backed by cited sources in a structured ledger — no plausible-sounding guesses
- **Report Scaffolding**: A Python script scaffolds the full report repository (config, data directories, helper scripts) in one command
- **Regulatory Due Diligence**: Includes security, resilience, data residency, outsourcing risk, exit, auditability, and contractual-control checks for financial-services contexts
- **Automated Rendering**: Scripts compute axis scores, render the matrix PNG, build the Markdown report, and verify output in PDF and/or Microsoft Word/DOCX format

## Installation

Add this plugin to your Claude Code configuration:

```bash
claude --plugin-dir /path/to/vendor-positioning-report
```

Or copy to your project's `.claude-plugin/` directory.

## Usage

### Automatic Skill Activation

The `vendor-positioning-report` skill activates automatically when you ask to:
- Create a magic quadrant style vendor comparison
- Build an analyst-style market matrix or provider landscape
- Produce a technology shortlist with a two-axis vendor chart
- Generate a sourced scoring model for vendor evaluation
- Write a vendor evaluation package as a PDF, Microsoft Word/DOCX, or Markdown report
- Compare vendors for a technology market with transparent scoring

### Example Requests

- "Create a vendor positioning report for cloud-native API gateway solutions"
- "Build a two-axis vendor matrix for identity governance platforms targeting regulated financial services"
- "Scaffold a vendor evaluation repository for our CRM shortlist"
- "Generate an independent positioning matrix comparing SIEM vendors for a Nordic bank"
- "Produce a vendor evaluation with due-diligence checklist for outsourcing risk"

## Components

- **Skill**: `vendor-positioning-report` — full workflow for independent vendor positioning reports
- **References**: `report_workflow.md` — repository structure, workflow, deliverables, and quality gates
- **References**: `scoring_model.md` — default axes, dimensions, scoring formula, confidence handling, and CSV schema
- **References**: `source_policy.md` — source tiers, source ledger schema, citation rules, and search patterns
- **References**: `templates.md` — reusable text templates for AGENTS.md, factsheets, RFI questions, disclaimer, and review checklist
- **References**: `pdf_style_guide.md` — PDF and chart style rules that avoid analyst-firm imitation
- **Scripts**: `scaffold_report.py`, `score_vendors.py`, `render_matrix.py`, `build_report.py`, `build_pdf_reportlab.py` (WeasyPrint fallback), `verify_pdf.py`, `build_docx.py`, `verify_docx.py`
- **Agent**: `agents/openai.yaml` — OpenAI agent interface definition

## License

See LICENSE.txt or check the plugin directory.
