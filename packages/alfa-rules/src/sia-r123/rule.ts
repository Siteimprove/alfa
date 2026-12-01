import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err, Ok } from "@siteimprove/alfa-result";
import { Criterion } from "@siteimprove/alfa-wcag";
import { EAA } from "@siteimprove/alfa-eaa";
import type { Page } from "@siteimprove/alfa-web";

import { expectation } from "../common/act/expectation.ts";
import { Question } from "../common/act/question.ts";

import { Scope, Stability } from "../tags/index.ts";

const { hasAttribute, hasName, hasNamespace } = Element;
const { and } = Predicate;
const { getElementDescendants } = Query;

const isAutoplayVideo = and(
  hasNamespace(Namespace.HTML),
  hasName("video"),
  hasAttribute("autoplay"),
);

/**
 * Native controls are the pause mechanism a static engine can recognise.
 */
const hasControls = hasAttribute("controls");

/**
 * Autoplaying video needs a way to pause, stop, or hide non-essential motion
 * lasting more than five seconds alongside other content.
 *
 * Native controls provide the recognised pause mechanism. Without them, ask
 * whether the requirement is met: markup alone cannot establish actual motion,
 * duration, essentialness, parallel content, or working custom controls.
 * An unanswered question does not establish a failure.
 */
export default Rule.Atomic.of<Page, Element, Question.Metadata>({
  uri: "https://alfa.siteimprove.com/rules/sia-r123",
  requirements: [Criterion.of("2.2.2"), EAA.of("9.2.2.2")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ document }) {
    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          isAutoplayVideo,
        );
      },

      expectations(target) {
        return {
          1: hasControls(target)
            ? Outcomes.HasPauseMechanism
            : Question.of(
                "does-video-meet-pause-stop-hide-requirements",
                target,
              ).map((meetsRequirement) =>
                expectation(
                  meetsRequirement,
                  () => Outcomes.MeetsPauseStopHideRequirement,
                  () => Outcomes.CannotBePaused,
                ),
              ),
        };
      },
    };
  },
});

/**
 * @public
 */
export namespace Outcomes {
  export const HasPauseMechanism = Ok.of(
    Diagnostic.of(
      `The \`<video>\` element declares native controls that provide a pause mechanism`,
    ),
  );

  export const MeetsPauseStopHideRequirement = Ok.of(
    Diagnostic.of(
      `Manual review confirmed that the video meets the pause, stop, or hide requirement`,
    ),
  );

  export const CannotBePaused = Err.of(
    Diagnostic.of(
      `The video requires a pause, stop, or hide mechanism, but no usable mechanism is available`,
    ),
  );
}
