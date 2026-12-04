import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { DOM } from "@siteimprove/alfa-aria";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err, Ok } from "@siteimprove/alfa-result";
import { Sequence } from "@siteimprove/alfa-sequence";
import { String } from "@siteimprove/alfa-string";
import { Style } from "@siteimprove/alfa-style";
import type { Page } from "@siteimprove/alfa-web";

import { expectation } from "../common/act/expectation.ts";
import { labelsOf } from "../common/predicate/is-named-by-label.ts";
import { BestPractice } from "../requirements/index.ts";

import { Scope, Stability } from "../tags/index.ts";

const { isIncludedInTheAccessibilityTree } = DOM;
const { hasAttribute, hasInputType, hasName, hasNamespace } = Element;
const { and, not } = Predicate;
const { getElementDescendants, getElementIdMap } = Query;
const { innerText, isVisible } = Style;

/**
 * Placeholder is not the only label of a form field.
 *
 * A placeholder disappears as soon as the user types, so a field labeled only
 * by it loses its instruction exactly when it is needed. Accessible name
 * computation accepts the placeholder as a name, which is why this rule
 * deliberately does not use it: it looks for a label source whose visible text
 * remains, a `<label>` whose labeled control is the field or an element the
 * field references with `aria-labelledby`. `aria-label` and `title` are not
 * visible and therefore do not count.
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r125",
  requirements: [BestPractice.of("placeholder-not-only-label")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    const labels = labelsOf(document);

    /**
     * The elements referenced by the `aria-labelledby` attribute of a field,
     * resolving each id to the first element with it, in tree order.
     */
    const referencedBy = (field: Element): Sequence<Element> => {
      const ids = getElementIdMap(field.root());

      return field
        .attribute("aria-labelledby")
        .map((attribute) => attribute.tokens())
        .getOr(Sequence.empty<string>())
        .collect((id) => ids.get(id));
    };

    const hasVisibleText = (element: Element): boolean =>
      !String.isWhitespace(innerText(device, isVisible)(element));

    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            hasNamespace(Namespace.HTML),
            hasName("input", "textarea"),
            not(hasInputType("hidden", "submit", "reset", "button", "image")),
            isIncludedInTheAccessibilityTree(device),
            hasAttribute("placeholder", not(String.isWhitespace)),
          ),
        );
      },

      expectations(target) {
        return {
          1: expectation(
            labels(target).concat(referencedBy(target)).some(hasVisibleText),
            () => Outcomes.HasVisibleLabel,
            () => Outcomes.HasOnlyPlaceholder,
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
  export const HasVisibleLabel = Ok.of(
    Diagnostic.of(
      `The form field has a label source with visible text other than its placeholder`,
    ),
  );

  export const HasOnlyPlaceholder = Err.of(
    Diagnostic.of(
      `The form field has no label source with visible text, so its placeholder is its only label`,
    ),
  );
}
