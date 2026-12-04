import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { DOM } from "@siteimprove/alfa-aria";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { EAA } from "@siteimprove/alfa-eaa";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err, Ok } from "@siteimprove/alfa-result";
import { Criterion } from "@siteimprove/alfa-wcag";
import type { Page } from "@siteimprove/alfa-web";

import { expectation } from "../common/act/expectation.ts";
import { isNamedByLabel } from "../common/predicate/is-named-by-label.ts";

import { Scope, Stability } from "../tags/index.ts";

const { hasNonEmptyAccessibleName, hasRole, isIncludedInTheAccessibilityTree } =
  DOM;
const { hasName, hasNamespace } = Element;
const { and, or } = Predicate;
const { getElementDescendants } = Query;

/**
 * Progress bars must have an accessible name.
 *
 * The role is named by author only (ARIA 1.2), so text content such as
 * "Uploading" never becomes the name: the name must come from `aria-label`,
 * `aria-labelledby`, `title` or, for a native `<progress>`, an associated
 * `<label>`.
 *
 * Remediation: add a `<label>` for the `<progress>`, or `aria-label` or
 * `aria-labelledby` naming the task in progress.
 *
 * @remarks
 * Workaround for alfa-aria, to be removed when it catches up: a non-empty
 * `<label>` associated with a native `<progress>` counts as a name because
 * alfa-aria has no name-from-label step for it.
 *
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r136",
  requirements: [Criterion.of("1.1.1"), EAA.of("9.1.1.1")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    const isLabelled = isNamedByLabel(document, device);

    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            hasNamespace(Namespace.HTML),
            or(hasRole(device, "progressbar"), hasName("progress")),
            isIncludedInTheAccessibilityTree(device),
          ),
        );
      },

      expectations(target) {
        return {
          1: expectation(
            hasNonEmptyAccessibleName(device)(target) ||
              (hasName("progress")(target) && isLabelled(target)),
            () => Outcomes.HasName,
            () => Outcomes.HasNoName,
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
  export const HasName = Ok.of(
    Diagnostic.of(`The progress bar has an accessible name`),
  );

  export const HasNoName = Err.of(
    Diagnostic.of(`The progress bar does not have an accessible name`),
  );
}
