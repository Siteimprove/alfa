import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { DOM } from "@siteimprove/alfa-aria";
import type { Device } from "@siteimprove/alfa-device";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { EAA } from "@siteimprove/alfa-eaa";
import { None, Option } from "@siteimprove/alfa-option";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err, Ok } from "@siteimprove/alfa-result";
import { Style } from "@siteimprove/alfa-style";
import { Criterion } from "@siteimprove/alfa-wcag";
import type { Page } from "@siteimprove/alfa-web";

import { Scope, Stability } from "../tags/index.ts";

const { hasRole, isProgrammaticallyHidden } = DOM;
const { hasName, hasNamespace, isElement } = Element;
const { and, not } = Predicate;
const { getElementDescendants } = Query;

/**
 * A run of sentence terminators. A paragraph with two or more of these runs
 * is prose, not a heading.
 */
const terminators = /[.!?:;]+/g;

function text(element: Element): string {
  return element.textContent(Node.flatTree).trim();
}

const isParagraph = and(hasNamespace(Namespace.HTML), hasName("p"));

const hasText = (element: Element) => text(element).length > 0;

/**
 * The element carrying all of the paragraph's text: descend while a single
 * element child holds the whole text (`<p><strong>Title</strong></p>`).
 */
function textContainer(element: Element): Element {
  let current = element;

  while (true) {
    const whole = text(current);
    const carrier = current
      .children(Node.flatTree)
      .filter(isElement)
      .find((child) => text(child) === whole);

    if (!carrier.isSome()) {
      return current;
    }

    current = carrier.get();
  }
}

interface Font {
  readonly weight: number;
  readonly size: number;
  readonly italic: boolean;
}

function font(element: Element, device: Device): Font {
  const style = Style.from(textContainer(element), device);

  return {
    weight: style.computed("font-weight").value.value,
    size: style.computed("font-size").value.value,
    italic: style.computed("font-style").value.value !== "normal",
  };
}

/**
 * Whether `a` is visually set apart from `b` the way a heading is set apart
 * from its body text: markedly heavier, larger, or slanted.
 */
function isHeadingLike(a: Font, b: Font): boolean {
  const heavier = a.weight - b.weight > 150;
  const slanted = a.italic && !b.italic;
  const ratio = a.size / b.size;

  return (
    (heavier && slanted) ||
    (heavier && ratio > 1.15) ||
    (slanted && ratio > 1.15) ||
    ratio > 1.4
  );
}

/**
 *
 * A short `<p>` that is much bolder, larger or slanted compared to the
 * paragraph that follows it looks like a heading but is not exposed as one,
 * so assistive technology users cannot navigate to it. This is a visual
 * heuristic and reports cantTell where emphasis is plausibly deliberate.
 *
 * @remarks
 * Risk: this rule infers author intent from computed style, and short bold
 * or enlarged paragraphs that are not headings are common in real content
 * (lead-ins, captions, pull quotes, form section labels, call-outs).
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r130",
  requirements: [Criterion.of("1.3.1"), EAA.of("9.1.3.1")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    // The paragraph a heading-like paragraph introduces is the next element
    // in the same parent. A list, a table or the end of the container means
    // there is no body text to compare against.
    const nextParagraph = (element: Element): Option<Element> =>
      element
        .following(Node.flatTree)
        .filter(isElement)
        .first()
        .filter(
          and(isParagraph, hasText, (next) =>
            next.parent(Node.flatTree).equals(element.parent(Node.flatTree)),
          ),
        );

    // `preceding()` yields the closest node first, so the nearest preceding
    // paragraph is the first match, not the last.
    const previousParagraph = (element: Element): Option<Element> =>
      element.preceding(Node.flatTree).filter(isElement).find(isParagraph);

    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            isParagraph,
            not(isProgrammaticallyHidden(device)),
            not(hasRole(device, "heading")),
            hasText,
            (element) => (text(element).match(terminators) ?? []).length < 2,
            (element) => nextParagraph(element).isSome(),
          ),
        );
      },

      expectations(target) {
        // The target has a next paragraph by construction of the applicability.
        const next = nextParagraph(target).getUnsafe();

        const targetText = text(target);
        const nextText = text(next);
        const targetFont = font(target, device);
        const nextFont = font(next, device);

        return {
          1: (() => {
            if (targetText.length > nextText.length) {
              return Outcomes.IsNotStyledAsHeading;
            }

            if (!isHeadingLike(targetFont, nextFont)) {
              return Outcomes.IsNotStyledAsHeading;
            }

            // Quotations are conventionally set apart from body text.
            if (
              target
                .ancestors(Node.flatTree)
                .filter(isElement)
                .some(hasName("blockquote"))
            ) {
              return None;
            }

            // A short previous paragraph in the same styling: a run of
            // emphasised lines, not a heading. A long previous paragraph in
            // the same styling says nothing about this one.
            if (
              previousParagraph(target).some(
                (previous) =>
                  text(previous).length <= 60 &&
                  !isHeadingLike(targetFont, font(previous, device)),
              )
            ) {
              return None;
            }

            if (targetText.length > 0.5 * nextText.length) {
              return None;
            }

            return Outcomes.IsStyledAsHeading;
          })(),
        };
      },
    };
  },
});

/**
 * @public
 */
export namespace Outcomes {
  export const IsNotStyledAsHeading = Ok.of(
    Diagnostic.of(`The paragraph is not styled like a heading`),
  );

  export const IsStyledAsHeading = Err.of(
    Diagnostic.of(
      `The paragraph is styled like a heading; use a heading element instead`,
    ),
  );
}
