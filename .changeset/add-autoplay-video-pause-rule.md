---
"@siteimprove/alfa-rules": minor
---

**Added:** Experimental rule SIA-R123 checks whether autoplaying video can be paused, stopped, or hidden.

Native controls provide an automatic pass for the pause mechanism. Other autoplaying videos ask whether the requirement is met, including actual motion lasting more than five seconds alongside other content and any working custom controls. A confirmed answer produces a pass or failure; an unanswered question remains unresolved. The rule does not detect script-started video, CSS animation, or animated images.
