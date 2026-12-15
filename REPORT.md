# Clue Before

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Find routes through a branching manuscript where a scene relies on information the reader has yet to learn.**

## Who would open it

As an interactive fiction editor, you let readers bypass the cellar and go straight to the trial. A witness then mentions a key that only the cellar scene introduced. You need a reproducible path to that line before deciding where to add an alternative discovery.

## Find the first missing clue

After finding a missing clue on one route, the writer needs to know which choices can bring an uninformed reader into the reveal. Clue Before returns a shortest witness for each gap. Repairing that witness may leave other routes broken, particularly when several choices converge or a loop reaches a scene twice.

A repair list now includes every choice that can cause a first unmet requirement, alongside the shortest witness paths.

Select `repairs` in **Results**. Review each choice that can lead to the first unmet requirement for a clue. Follow the choice row when labels repeat. A blank choice row with an opening action means the reader needs that clue before the story begins.

**Worked example** — Hurry to court in row 3 reaches Trial without Key. Search the cellar needs no repair.

## Research and comparison

* [Choice of Games on automated testing](https://www.choiceofgames.com/make-your-own-games/testing-choicescript-games-automatically/) — Quicktest attempts to cover options and conditional branches while skipping already tested lines. Branch coverage and checking a reader’s knowledge on arrival answer different questions.

* [Writing with ink](https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md) — Ink supports conditional choices and persistent variables, along with branches that rejoin. A clue can be established on a choice or checked in a scene, and authors must consider which choices are really available.

Random playthroughs and structural tests exercise the manuscript. A graph restricted to readers who have yet to learn a specific fact can identify every place where a first unmet requirement occurs.

## Design and verification for version 0.2

Add a repair list with one row per choice capable of producing the first unmet requirement for a clue. Show the choice row, label, departure and destination, plus a separate opening repair when a prerequisite is already missing at the start.

For each unknown clue, traverse from the opening, stopping at its first requirement or teaching. Record every edge entering a requirement before deduplicating visits. This preserves parallel choices, avoids enumerating complete paths and keeps cycles finite. Test the requirement before teaching. Keep the existing downstream witnesses.

**Check this case** — Only Hurry to court needs a Key repair in the example. Add a second direct Entry-to-Trial choice and both rows should appear, including duplicate labels. The route through Cellar is clear. If Entry itself requires Key, the opening becomes the first repair.

The list assumes permanent knowledge and freely available choices. It identifies places to review, without deciding whether an earlier shared scene would be a better reveal.

**Implementation limits** — Choices are assumed available and knowledge permanent. The list identifies its cutoff if it exceeds 50,000 repairs.

## Follow-up review

Each first missing clue now includes a shortest route through the specific choice that exposed it.

Follow routeRows in repairs from the opening, using the numbered choices to reproduce the gap even if several choices share a label.

**Regression case** — Two identical cellar exits lead to distinct routes 1 → 2 and 1 → 5, while the direct bypass uses row 3.

Repair previews share 200,000 steps. When a path does not fit, its length and final choice remain visible.

## Alternate example · Readers skip straight to the ending

A new choice leads directly from Entry to Draft ending. Readers can arrive without Verdict in one step, alongside the existing Key gap at Trial.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `gaps` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Use the choice row numbers to replay a missed clue. Two choices with identical wording in the same scene can lead to different destinations.

## Why build a separate tool

Return an example sequence of choices reaching each unearned reveal, including paths that skip optional scenes.

Try that task with [inkle/ink](https://github.com/inkle/ink) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`branching narrative stars:>=1000`](https://github.com/search?type=repositories&q=branching+narrative+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`branching narrative in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=branching+narrative+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`scenes`** — Each unique scene has requires and teaches lists of clue identifiers separated by pipes. Blank lists mean none. Requirements apply before teachings.

* **`choices`** — Each row links a from scene to a to scene and gives its choice label. Cycles are allowed.

* **`settings`** — One row gives the start scene and a pipe-separated known list of clues available on entry, optionally blank.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Search paths separately for each required clue. Start at the opening and follow choices breadth first, stopping that path when the clue is taught. Track visited scenes for this clue to terminate cycles. Save one shortest witness per unmet requirement and check reachability independently. Cap the product of clues and graph size at one million.

## What to do with the result

Use gaps to replay the listed choices and find the missing clue. Reachability lists isolated scenes. Add an earlier teaching or remove a shortcut and rerun to see which routes survive.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`scenes`** — `scene` (string), `requires` (string), `teaches` (string)

* **`choices`** — `from` (string), `to` (string), `label` (string)

* **`settings`** — `start` (string), `known` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`gaps`** · 1 → 2 rows. `scene`, `clue`, `steps`, `route`, `choices`, `choiceRows`.

* **`reachability`** · 4 → 4 rows. `scene`, `reachable`, `via`, `choices`.

* **`duplicateLabels`** · 0 → 0 rows. Empty in both examples.

* **`repairs`** · 1 → 2 rows. `clue`, `steps`, `routeRows`, `choiceRow`, `from`, `choice`, `destination`, `action`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

All choices are considered available. Conditions, forgetting and hidden flags need explicit scene variants.

## Acceptance cases

A clue learned on one branch leaves the bypass exposed. A scene teaching its own prerequisite still fails on first entry. A loop terminates.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Shortest bypass despite a cycle
* Removing the bypass or supplying initial knowledge closes the gap
* A scene cannot teach its prerequisite on entry
* All choice destinations must exist
* Identical labels at one scene have distinct witness row numbers
* Find every bypass including two choices with identical labels
* The opening blocks downstream repairs until the requirement is supplied
* Cycles do not duplicate the first repair and a later requirement stays a witness
* Each repair has its own shortest route through that particular edge
* Bound repeated joins inside the engine before exporting

## Pilot before broader release

Replay a released chapter with a reader. Count confirmed continuity errors and routes impossible under actual game conditions.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
