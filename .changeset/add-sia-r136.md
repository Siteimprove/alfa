---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R136 is available. It checks that each progress bar, an element with the `progressbar` role or a native `<progress>`, has an accessible name.

A native `<progress>` associated with a non-empty `<label>` counts as named, as a workaround until alfa-aria computes that name itself.
