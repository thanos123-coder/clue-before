# Clue Before

Find routes through a branching manuscript where a scene relies on information the reader has yet to learn.

As an interactive fiction editor, you let readers bypass the cellar and go straight to the trial. A witness then mentions a key that only the cellar scene introduced. You need a reproducible path to that line before deciding where to add an alternative discovery.

## Find the first missing clue

A repair list now includes every choice that can cause a first unmet requirement, alongside the shortest witness paths. Hurry to court in row 3 reaches Trial without Key. Search the cellar needs no repair.

Each first missing clue now includes a shortest route through the specific choice that exposed it.

![Clue Before offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `repairs` in Results. Review each choice that can lead to the first unmet requirement for a clue. Follow the choice row when labels repeat. A blank choice row with an opening action means the reader needs that clue before the story begins.

Follow routeRows in repairs from the opening, using the numbered choices to reproduce the gap even if several choices share a label.

Choices are assumed available and knowledge permanent. The list identifies its cutoff if it exceeds 50,000 repairs. Repair previews share 200,000 steps. When a path does not fit, its length and final choice remain visible.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Readers skip straight to the ending** — A new choice leads directly from Entry to Draft ending. Readers can arrive without Verdict in one step, alongside the existing Key gap at Trial.

Choose **Compare examples** to load the second case and inspect `gaps`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Use the choice row numbers to replay a missed clue. Two choices with identical wording in the same scene can lead to different destinations.

## Input reference

- **`scenes`** · Each unique scene has requires and teaches lists of clue identifiers separated by pipes. Blank lists mean none. Requirements apply before teachings.
  
  Headers — `scene`, `requires`, `teaches`
- **`choices`** · Each row links a from scene to a to scene and gives its choice label. Cycles are allowed.
  
  Headers — `from`, `to`, `label`
- **`settings`** · One row gives the start scene and a pipe-separated known list of clues available on entry, optionally blank.
  
  Headers — `start`, `known`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `gaps` · 1 sample rows
- `reachability` · 4 sample rows
- `duplicateLabels` · 0 sample rows
- `repairs` · 1 sample rows

First row of `repairs` from the included example

```json
{
  "clue": "Key",
  "steps": 1,
  "routeRows": "3",
  "choiceRow": 3,
  "from": "Entry",
  "choice": "Hurry to court",
  "destination": "Trial",
  "action": "Introduce clue on this choice or earlier"
}
```

Use gaps to replay the listed choices and find the missing clue. Reachability lists isolated scenes. Add an earlier teaching or remove a shortcut and rerun to see which routes survive.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv repairs
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace scenes=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `clue-before --demo`. Remove it with `npm uninstall --global clue-before`.

## Method and limits

Search paths separately for each required clue. Start at the opening and follow choices breadth first, stopping that path when the clue is taught. Track visited scenes for this clue to terminate cycles. Save one shortest witness per unmet requirement and check reachability independently. Cap the product of clues and graph size at one million.

All choices are considered available. Conditions, forgetting and hidden flags need explicit scene variants.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
