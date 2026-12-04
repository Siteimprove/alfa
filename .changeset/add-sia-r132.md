---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R132 is available. It checks that each meter, a native `<meter>` or an element with `role="meter"`, has an accessible name.

A native `<meter>` associated with a non-empty `<label>` counts as named, as a workaround until alfa-aria computes that name itself. A hidden `<label>` does not name the meter, following HTML-AAM.
