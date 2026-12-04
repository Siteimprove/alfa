---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R123 is available. It checks that a `<video>` that plays automatically can be paused, stopped or hidden.

A video with `autoplay` and native `controls` passes. One with `loop` and no `controls` fails, since looping motion always exceeds the five-second threshold of Success Criterion 2.2.2. One with neither is reported for review, because its duration cannot be read from markup. `muted` does not change the outcome, and `<marquee>` and `<blink>` are left to SIA-R70.
