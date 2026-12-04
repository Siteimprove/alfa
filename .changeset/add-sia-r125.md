---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R125 is available. It checks that a form field with a `placeholder` also has a visible label. This is a best practice and maps to no success criterion.

A label source is a `<label>` whose labeled control is the field, following HTML's rules for `for` and for wrapping labels, or an element the field references with `aria-labelledby`. The source counts only when its visible inner text is not whitespace, so hidden or visually hidden labels do not. `aria-label` and `title` are not visible and do not count, although accessible name computation accepts them, which is the gap the rule covers. Applies to `<input>` and `<textarea>` except hidden, submit, reset, button and image inputs.
