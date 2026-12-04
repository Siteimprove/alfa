import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { Attribute, DOM } from "@siteimprove/alfa-aria";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { EAA } from "@siteimprove/alfa-eaa";
import type { Iterable } from "@siteimprove/alfa-iterable";
import { None } from "@siteimprove/alfa-option";
import { Err } from "@siteimprove/alfa-result";
import { Sequence } from "@siteimprove/alfa-sequence";
import { Style } from "@siteimprove/alfa-style";
import { Criterion } from "@siteimprove/alfa-wcag";
import type { Page } from "@siteimprove/alfa-web";

import { Group } from "../common/act/group.ts";
import { WithBadElements } from "../common/diagnostic/with-bad-elements.ts";

import { Scope, Stability } from "../tags/index.ts";

const { isProgrammaticallyHidden } = DOM;
const { hasNamespace } = Element;
const { isVisible } = Style;
const { getElementDescendants } = Query;

/**
 * HTML attributes that take id references, by the elements they apply to.
 *
 * `headers` is left out: duplicate ids referenced from `headers` are reported
 * by sia-r45.
 */
const htmlReferences: Array<[names: Array<string>, attribute: string]> = [
  [["label", "output"], "for"],
  [["input"], "list"],
  [
    ["input", "button", "select", "textarea", "output", "fieldset", "object"],
    "form",
  ],
];

/**
 * Whether a DOM attribute name is an ARIA attribute taking one or more id
 * references.
 */
function isIdReferenceAttribute(name: string): boolean {
  if (!Attribute.isName(name)) {
    return false;
  }

  const type = Attribute.of(name, "").type;

  return type === "id-reference" || type === "id-reference-list";
}

/**
 * An id that ARIA relationship attributes or a `<label for>` point at must be
 * unique within its tree.
 *
 * `aria-labelledby`, `aria-describedby`, `aria-controls`, `<label for>` and
 * friends resolve their target by id; with a duplicate, the browser picks the
 * first match in tree order and the author's intended relationship can be
 * silently lost.
 *
 * @remarks
 * A group has no passed outcome: a referenced id that occurs once is not
 * applicable.
 */
export default Rule.Atomic.of<Page, Group<Element>>({
  uri: "https://alfa.siteimprove.com/rules/sia-r133",
  requirements: [Criterion.of("4.1.2"), EAA.of("9.4.1.2")],
  tags: [Scope.Page, Stability.Experimental],
  evaluate({ device, document }) {
    const elements = getElementDescendants(document, Node.fullTree);

    // Id references resolve within the tree (document or shadow root) of the
    // referencing element, so the same id in another tree is not a duplicate.
    // Key: tree root, value: the ids referenced from that tree.
    const referenced = new Map<Node, Set<string>>();

    const reference = (from: Element, value: string) => {
      const root = from.root();
      const ids = referenced.get(root) ?? new Set<string>();

      for (const token of value.trim().split(/\s+/)) {
        if (token !== "") {
          ids.add(token);
        }
      }

      referenced.set(root, ids);
    };

    for (const element of elements) {
      for (const attribute of element.attributes) {
        if (isIdReferenceAttribute(attribute.name)) {
          reference(element, attribute.value);
        }
      }

      if (hasNamespace(Namespace.HTML)(element)) {
        for (const [names, attribute] of htmlReferences) {
          if (names.includes(element.name)) {
            for (const value of element.attribute(attribute)) {
              reference(element, value.value);
            }
          }
        }
      }
    }

    const isReferenced = (element: Element, id: string) =>
      referenced.get(element.root())?.has(id) ?? false;

    return {
      applicability() {
        // Key: tree root, then id; value: the elements carrying that id in
        // that tree, in tree order.
        const byTree = new Map<Node, Map<string, Array<Element>>>();

        for (const element of elements) {
          for (const id of element.id) {
            if (id !== "" && isReferenced(element, id)) {
              const root = element.root();
              const byId =
                byTree.get(root) ?? new Map<string, Array<Element>>();
              const members = byId.get(id) ?? [];

              members.push(element);
              byId.set(id, members);
              byTree.set(root, byId);
            }
          }
        }

        return Sequence.from(byTree.values())
          .flatMap((byId) => Sequence.from(byId.values()))
          .filter((members) => members.length > 1)
          .map((members) => Group.of(members));
      },

      expectations(target) {
        // Groups have at least two members by construction, in tree order.
        const [first, ...rest] = Sequence.from(target).toArray();

        const resolvesToEquivalent =
          isVisible(device)(first) &&
          !isProgrammaticallyHidden(device)(first) &&
          rest.every(
            (element) =>
              element.name === first.name && text(element) === text(first),
          );

        return {
          1: resolvesToEquivalent ? None : Outcomes.IsDuplicated(target),
        };
      },
    };
  },
});

function text(element: Element): string {
  return element.textContent(Node.flatTree).trim().replace(/\s+/g, " ");
}

/**
 * @public
 */
export namespace Outcomes {
  export const IsDuplicated = (elements: Iterable<Element>) =>
    Err.of(
      WithBadElements.of(
        `The referenced id is shared by several elements and the first one,
        which every reference resolves to, is hidden or differs from the
        others, so the reference does not resolve to the intended element`,
        elements,
      ),
    );
}
