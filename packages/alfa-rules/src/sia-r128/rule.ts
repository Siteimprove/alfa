import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { DOM } from "@siteimprove/alfa-aria";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { EAA } from "@siteimprove/alfa-eaa";
import { None } from "@siteimprove/alfa-option";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err } from "@siteimprove/alfa-result";
import { Criterion } from "@siteimprove/alfa-wcag";
import type { Page } from "@siteimprove/alfa-web";

import { Scope, Stability } from "../tags/index.ts";

const { isProgrammaticallyHidden } = DOM;
const { hasAttribute, hasName, hasNamespace, isElement } = Element;
const { and, not } = Predicate;
const { getElementDescendants } = Query;

const isLink = and(
  hasNamespace(Namespace.HTML),
  hasName("a"),
  hasAttribute("href"),
);

const mapLink = (img: Element) =>
  img.ancestors(Node.fullTree).filter(isElement).find(isLink);

/**
 * Server-side image maps are not keyboard operable.
 *
 * An `<img ismap>` inside a link sends the pointer coordinates to the server
 * on click; there is no way to pick a region from the keyboard. `ismap` has
 * no effect outside an `<a href>`, so only those images are applicable.
 *
 * WCAG accepts a server-side map when redundant text links offer the same
 * destinations. Whether nearby links are equivalent cannot be decided
 * statically, so a map whose link sits beside two or more other links in the
 * same container is reported for review rather than failed.
 *
 * This rule has no passed outcome.
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r128",
  requirements: [Criterion.of("2.1.1"), EAA.of("9.2.1.1")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            hasNamespace(Namespace.HTML),
            hasName("img"),
            hasAttribute("ismap"),
            (img) => mapLink(img).isSome(),
            not(isProgrammaticallyHidden(device)),
          ),
        );
      },

      expectations(target) {
        // The image has a link ancestor by construction of the applicability.
        const link = mapLink(target).getUnsafe();

        const siblingLinks = link
          .parent(Node.flatTree)
          .filter(isElement)
          .map(
            (container) =>
              container
                .descendants(Node.flatTree)
                .filter(isElement)
                .filter(isLink)
                .reject((candidate) => candidate.equals(link)).size,
          )
          .getOr(0);

        return {
          1: siblingLinks >= 2 ? None : Outcomes.IsServerSideMap,
        };
      },
    };
  },
});

/**
 * @public
 */
export namespace Outcomes {
  export const IsServerSideMap = Err.of(
    Diagnostic.of(
      `The image is a server-side image map, which can only be operated with a pointer; use a client-side map (\`<map>\` and \`<area>\`) or separate links instead`,
    ),
  );
}
