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

const {
  hasExplicitRole,
  hasNonEmptyAccessibleName,
  hasRole,
  isIncludedInTheAccessibilityTree,
} = DOM;
const { hasName, hasNamespace } = Element;
const { and, not, or } = Predicate;
const { getElementDescendants } = Query;

/**
 * The role is named by author only (ARIA 1.2), so text content such as "50%"
 * never becomes the name: the name must come from `aria-label`,
 * `aria-labelledby`, `title` or, for a native `<meter>`, an associated
 * `<label>`. Without it, the reported value has no subject.
 *
 * Remediation: add a `<label>` for the `<meter>`, or `aria-label` or
 * `aria-labelledby` naming what is measured.
 *
 * @remarks
 * Two workarounds for alfa-aria, to be removed when it catches up: `<meter>`
 * is matched by name because alfa-aria gives it no implicit role, and a
 * non-empty `<label>` associated with a native `<meter>` counts as a name
 * because alfa-aria has no name-from-label step for it.
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r132",
  requirements: [Criterion.of("1.1.1"), EAA.of("9.1.1.1")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    const isLabelled = isNamedByLabel(document, device);

    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            hasNamespace(Namespace.HTML),
            or(
              hasRole(device, "meter"),
              // A `<meter>` keeps its implicit role unless a valid explicit
              // role replaces it.
              and(hasName("meter"), not(hasExplicitRole())),
            ),
            isIncludedInTheAccessibilityTree(device),
          ),
        );
      },

      expectations(target) {
        return {
          1: expectation(
            hasNonEmptyAccessibleName(device)(target) ||
              (hasName("meter")(target) && isLabelled(target)),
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
    Diagnostic.of(`The meter has an accessible name`),
  );

  export const HasNoName = Err.of(
    Diagnostic.of(`The meter does not have an accessible name`),
  );
}
