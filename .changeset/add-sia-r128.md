---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R128 is available. It checks that image links do not rely on a server-side image map, which can only be operated with a pointer.

Applies to an `<img ismap>` inside an `<a href>`. The target is reported for review when its link sits beside two or more other links in the same container, which may be the redundant text links WCAG accepts; otherwise it fails. The rule has no passed outcome.
