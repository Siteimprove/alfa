---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R129 is available. It checks that a data table does not fake a caption by merging its first row into a single cell spanning every column.

Applies to a `<table>` with the `table` role, at least two rows and columns, no title from `<caption>`, `aria-label`, `aria-labelledby` or a `<figcaption>`, and that is a data table by axe-core's heuristics. Layout tables, including those with ten or fewer cells and no header markup, are not applicable.
