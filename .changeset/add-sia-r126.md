---
"@siteimprove/alfa-rules": minor
---

**Added:** A new experimental rule SIA-R126 is available. It checks that an element with an inline click handler can be reached and activated from the keyboard.

Applies to elements with an `onclick`, `onmousedown` or `onmouseup` attribute that are not natively interactive, are not programmatically hidden, and do not merely delegate clicks from controls inside them. A target passes with an interactive role, a `tabindex` other than `-1` and an inline key handler. One with role and `tabindex` but no key handler, or one whose class marks it as a modal backdrop, is reported for review. Listeners attached with script are not visible to the rule.
