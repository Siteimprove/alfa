---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R130 is available. It checks that a short paragraph visually set apart from the paragraph that follows it, the way a heading is, is marked up as a heading.

Applies to a `<p>` without a heading role whose text has fewer than two sentence terminators and that is followed by another `<p>` in the same parent. It fails when its font is markedly heavier, larger or slanted compared with the following paragraph and its text is shorter. Bold at body size alone never fails. Paragraphs inside a `<blockquote>`, after a short paragraph in the same styling, or longer than half the following paragraph are reported for review.
