# Source Policy

Use this reference when researching vendors, building the source ledger, or checking citation quality.

## Source Tiers

Tier 1 - strongest evidence:

- Official product documentation.
- Official API documentation.
- Public release notes.
- Security and compliance documentation.
- Certification registry entries.
- Public financial filings.
- Regulator publications.
- Contractual documentation supplied internally.
- Direct RFI/RFP answers.
- Hands-on evaluation results.

Tier 2 - useful supporting evidence:

- Customer case studies.
- Cloud marketplace listings.
- Integration marketplace entries.
- Public pricing pages.
- Open-source repositories.
- Conference talks by vendor engineers.
- Reputable technical blogs.
- Public roadmap statements.

Tier 3 - contextual evidence:

- Technology media.
- Peer review sites.
- Community discussions.
- Social media posts.
- Vendor comparisons written by competitors.

Do not let Tier 3 evidence be the sole basis for high-impact scoring.

## Source Ledger Schema

Create `data/source_ledger.csv` with these columns:

```csv
source_id,vendor,market,claim_type,claim_summary,url,title,publisher,author,published_date,accessed_date,source_tier,evidence_strength,notes
```

Allowed values:

```text
claim_type: product_capability | security | compliance | pricing | customer | roadmap | financial | ecosystem | support | geography | risk | review | other
source_tier: 1 | 2 | 3
evidence_strength: high | medium | low
```

Use stable source IDs such as `S001`, `S002`, and keep IDs unique across the report.

## Citation Style

In the report body, cite compact source IDs:

```markdown
Vendor X offers SAML and OIDC support according to its product documentation [S014].
```

At the end of the report, include a source appendix that expands each source ID.

## Search Patterns

Vendor-level queries:

```text
"<vendor>" "<market>" product documentation
"<vendor>" "<market>" pricing
"<vendor>" "security" "ISO 27001" OR "SOC 2"
"<vendor>" "data residency" EU
"<vendor>" "customer story" bank OR financial services
"<vendor>" "release notes" "<product>"
"<vendor>" "API documentation" "<product>"
"<vendor>" "subprocessors" OR "sub-processors"
"<vendor>" "service level agreement" OR SLA
"<vendor>" "roadmap" "<product>"
```

Market-level queries:

```text
"<market>" enterprise platform vendors
"<market>" open source commercial support
"<market>" cloud marketplace
"<market>" financial services case study
"<market>" "G2" OR "TrustRadius" OR "PeerSpot" reviews
"<market>" "Forrester" OR "IDC" OR "ISG" public summary
```

Use public analyst summaries only as contextual sources. Do not copy their rankings, labels, or scoring logic.

## Missing Or Conflicting Evidence

When evidence is missing, write one of:

- `No public evidence found.`
- `Evidence unavailable from public sources.`
- `Vendor confirmation required.`
- `Internal SME assessment required.`

When evidence conflicts:

1. Prefer recent official sources for current product capabilities.
2. Prefer independent or regulator sources for risk events.
3. Treat vendor claims and customer stories as partial evidence.
4. Show uncertainty in the vendor profile.
5. Add RFI questions.
