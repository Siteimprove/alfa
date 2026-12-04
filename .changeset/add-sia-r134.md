---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R134 is available. It checks that `aria-braillelabel` and `aria-brailleroledescription` only refine an equivalent that exists for non-braille output.

An element with a non-empty `aria-braillelabel` needs an accessible name, and one with a non-empty `aria-brailleroledescription` needs a non-empty `aria-roledescription`. A missing equivalent is reported for review rather than failed.
