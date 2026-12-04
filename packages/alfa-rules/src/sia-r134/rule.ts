import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { DOM } from "@siteimprove/alfa-aria";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { EAA } from "@siteimprove/alfa-eaa";
import { Predicate } from "@siteimprove/alfa-predicate";
import { None } from "@siteimprove/alfa-option";
import { Ok } from "@siteimprove/alfa-result";
import { Criterion } from "@siteimprove/alfa-wcag";
import type { Page } from "@siteimprove/alfa-web";

import { expectation } from "../common/act/expectation.ts";

import { Scope, Stability } from "../tags/index.ts";

const { hasNonEmptyAccessibleName, isIncludedInTheAccessibilityTree } = DOM;
const { hasAttribute, hasNamespace } = Element;
const { and, or } = Predicate;
const { getElementDescendants } = Query;

const isNonEmpty = (value: string) => value.trim() !== "";

/**
 * Braille-specific ARIA attributes only refine an equivalent that also exists
 * for non-braille output.
 *
 * `aria-braillelabel` is a braille rendering of the accessible name, so the
 * element needs an accessible name; `aria-brailleroledescription` is a
 * braille rendering of `aria-roledescription`, so that attribute must be
 * present and non-empty.
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r134",
  requirements: [Criterion.of("4.1.2"), EAA.of("9.4.1.2")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            hasNamespace(Namespace.HTML),
            or(
              hasAttribute("aria-braillelabel", isNonEmpty),
              hasAttribute("aria-brailleroledescription", isNonEmpty),
            ),
            isIncludedInTheAccessibilityTree(device),
          ),
        );
      },

      expectations(target) {
        const hasBrailleLabel = hasAttribute(
          "aria-braillelabel",
          isNonEmpty,
        )(target);
        const hasBrailleRole = hasAttribute(
          "aria-brailleroledescription",
          isNonEmpty,
        )(target);

        return {
          1: expectation(
            !hasBrailleLabel || hasNonEmptyAccessibleName(device)(target),
            () => Outcomes.HasName,
            () => None,
          ),
          2: expectation(
            !hasBrailleRole ||
              hasAttribute("aria-roledescription", isNonEmpty)(target),
            () => Outcomes.HasRoleDescription,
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
  export const HasName = Ok.of(
    Diagnostic.of(
      `The element either has no \`aria-braillelabel\` or has an accessible name`,
    ),
  );

  export const HasRoleDescription = Ok.of(
    Diagnostic.of(
      `The element either has no \`aria-brailleroledescription\` or has a non-empty \`aria-roledescription\``,
    ),
  );
}
