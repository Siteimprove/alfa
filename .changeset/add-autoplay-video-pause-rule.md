---
"@siteimprove/alfa-rules": minor
---

**Added:** Experimental rule SIA-R123 checks whether autoplaying video can be paused, stopped, or hidden.

Native controls provide an automatic pass for the pause mechanism. Other autoplaying videos first ask whether their motion requires a pause, stop, or hide control. If so, reviewers select and test a control with the keyboard or confirm that none is usable. Unanswered questions remain unresolved. Consumers can retain a reference to the selected control and ask again when it disappears. The rule does not detect script-started video, CSS animation, or animated images.
