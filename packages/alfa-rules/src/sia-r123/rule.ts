import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { None } from "@siteimprove/alfa-option";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err, Ok } from "@siteimprove/alfa-result";
import { Criterion } from "@siteimprove/alfa-wcag";
import { EAA } from "@siteimprove/alfa-eaa";
import type { Page } from "@siteimprove/alfa-web";

import { expectation } from "../common/act/expectation.ts";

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
 * With `loop` the motion never ends, so it exceeds the 5-second threshold
 * whatever the clip's length.
 */
const isLooping = hasAttribute("loop");

/**
 * Content that moves, blinks or scrolls automatically for more than 5 seconds
 * must have a way to pause, stop or hide it.
 *
 * The rule applies to every `<video>` with `autoplay`:
 *
 * - with `controls` it passes, since native controls can pause it;
 * - with `loop` and no `controls` it fails: looping makes the motion
 *   indefinite, so the 5-second threshold is always exceeded;
 * - with neither, its duration is unknowable from markup, since Alfa cannot
 *   read media duration, so it is reported for review.
 *
 * `muted` does not change the outcome: 2.2.2 is about motion, not sound, which
 * is 1.4.2.
 *
 * `<marquee>` and `<blink>` are not checked here. SIA-R70 already reports both
 * as obsolete elements, and reporting them again would flag one defect twice.
 *
 * @remarks
 * Known false positive, accepted and documented: a looping autoplay video
 * paused by custom script controls instead of native `controls` fails, since
 * a static engine cannot see script-attached controls.
 */
export default Rule.Atomic.of<Page, Element>({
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
            : expectation(
                isLooping(target),
                () => Outcomes.CannotBePaused,
                () => None,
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
      `The \`<video>\` element plays automatically and has native controls to pause it`,
    ),
  );

  export const CannotBePaused = Err.of(
    Diagnostic.of(
      `The \`<video>\` element plays automatically in a loop and has no control to pause, stop or hide it`,
    ),
  );
}
