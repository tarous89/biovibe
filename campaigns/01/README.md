# Campaign 01 · From first pitch to approval

[Open the reader source](Biotech-Founder-Campaign.html) · [Browse the full campaign data](Biotech-Founder-Content.json) · [General design](../../docs/game-design.md) · [Writing guide](../../docs/editorial-guidelines.md)

A first-time founder chooses a location, education and starting asset, then takes a fictional program through approval. This guided case has two endings with the same authorized scope. A quiet call and a public event tell the story differently. This campaign does not model every reason a real program can fail.

## How to explore

Download the HTML file and open it in a browser. Use **Starting profile** to change the build. In **Campaign**, choose either plan, select either job and compare all three provider quotes. Inspect the result, answer the interpretation question and open the next milestone. Use **Board cases** for longer exercises and **Debrief** to trace the decisions.

Unvisited choices default to A. You can revise earlier choices. Hype is a preview slider. Changing the starting build resets it, and reloading the page resets the preview. The reader shows the reports immediately for review.

## Campaign map

| Stage | Milestones | Uninterrupted execution | Main question |
| --- | --- | --- | --- |
| Research strategy | 1.1–1.5 | 5–10 min | Who is the product for and what would matter to them? |
| Discovery | 2.1–2.5 | 15–30 min | Which evidence is independent, and which lead deserves further work? |
| Candidate development | 3.1–3.3 | 1–12 h | Which uncertainties remain with the nominated candidate? |
| Preclinical | 4.1–4.3 | 4–24 h | What can the supplied reports tell us about response and possible harm? |
| CMC and supply | 5.1–5.3 | 4–36 h | Are supply, quality and identity records consistent? |
| Trial authorization | 6.1–6.3 | 6–48 h | Which questions remain before a study can proceed? |
| Phase I | 7.1–7.3 | 12–72 h | What can a small study with incomplete follow-up establish? |
| Phase II | 8.1–8.3 | 24–120 h | How large is the difference relative to the comparison group? |
| Phase III | 9.1–9.3 | 48–240 h | How do functional improvement and reported symptoms compare? |
| Approval | 10.1–10.3 | 24–120 h | What use does the evidence actually support? |

After 3.3, both 4.1 and 5.1 are available. The next joint milestone, 6.1, requires both 4.3 and 5.3. Four possible review holds at 7.3, 8.3, 9.3 and 10.2 require reconciling records. A payment cannot resolve an evidence conflict.

### A sample path

- Choose Lumen syndrome at 1.1 or Meridian disorder for the wider population. That choice follows the program through the filing and changes the cost of 7.2.
- At 1.2 a target founder selects a modality, while a platform founder selects a target. Compare the resulting 2.2 report.
- Select C17 or C28 at 2.5. Read the corresponding uncertainty in 3.1. Compare the two handoff paths.
- At 8.3 compare the 2.3-day estimate with the interval and the fictional benchmark. At 9.3 distinguish rates from percentage points.
- Compare the two public responses at 10.3. The authority’s evidence standard stays fixed.

## Data inventory

The JSON contains 34 milestones, 68 jobs, 204 execution quotes, 136 result variants, 34 interpretation checks and 15 additional board cases. It includes 38 workers and tools, 15 founder actions, 50 wildcard entries, six incident rules, 108 event records, 14 investor slots, 12 alternate identities and 20 pharma companies.

| JSON keys | Meaning |
| --- | --- |
| `rules`, `formulaNotes`, `referenceLinks` | Read these first for assumptions, array columns, units and sources. |
| `cities`, `education`, `assets`, `assetNotes`, `hypeBands` | 210 starting combinations and their modifiers. |
| `stages`, `stageBriefs`, `milestones` | Progression, decisions, dependencies, job quotes, reports, quizzes and earned hype. |
| `boardCases`, `reviewHolds` | Optional exercises and separately triggered evidence checks. |
| `workers`, `incidentRules`, `founderActions` | Roster availability, disruptions, timing, costs and outcomes. |
| `probabilities`, `wildcards`, `events`, `sampleReplays` | Draw odds, rewards, contextual feed entries and reference scenes. |
| `investors`, `alternateInvestors`, `financingCapsThousands`, `pharma`, `store` | Recurring firms, offer limits and hypothetical shop prices. |

Use exact string IDs. A choice points to its affected job, which can be several stages later. Answers are zero-indexed. Timers on development routes are in seconds. Investor limits are in thousands of game dollars. Some numeric values are strings. Normalize them before arithmetic. The template resolver is reference code stored as text. Never evaluate arbitrary campaign data as code.

## Editing workflow

1. Update the JSON first. Preserve stable IDs, valid dependencies and every referenced case field.
2. Run `python3 tools/check_campaign.py --sync-reader` from the repository root to refresh the embedded data. This only copies validated JSON into the existing reader. Review HTML changes and handle any new resolver logic or UI changes explicitly.
3. Run `python3 tools/check_campaign.py` and inspect the reader in a browser. Verify that edits to earlier choices propagate through the result, quiz, future quote and final file.
4. Commit both data and reader together. Maintain the original design workbook separately as a record of the design assumptions.
