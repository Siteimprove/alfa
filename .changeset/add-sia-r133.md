---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R133 is available. It checks that an `id` referenced by ARIA relationship attributes, `<label for>`, `<output for>`, `list` or `form` is carried by only one element in its tree.

Each group of elements sharing a referenced `id` in one document or shadow root is a test target. It fails when the first element in tree order, the one every reference resolves to, is not visible, is programmatically hidden, or differs from a later element in name or text. Identical visible clones are reported for review. Ids referenced only by `headers` attributes are left to SIA-R45, and fragment links are not references.
