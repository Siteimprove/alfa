import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { DOM } from "@siteimprove/alfa-aria";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { None } from "@siteimprove/alfa-option";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err, Ok } from "@siteimprove/alfa-result";
import { Criterion } from "@siteimprove/alfa-wcag";
import { EAA } from "@siteimprove/alfa-eaa";
import type { Page } from "@siteimprove/alfa-web";

import { Scope, Stability } from "../tags/index.ts";

const { isProgrammaticallyHidden } = DOM;
const { hasAttribute, hasName, hasNamespace, isElement } = Element;
const { and, not, or } = Predicate;
const { getElementDescendants } = Query;

/**
 * Inline handler attributes that mark an element as click-activated.
 */
const handlers = ["onclick", "onmousedown", "onmouseup"] as const;

/**
 * Inline handler attributes that show the author also handles the keyboard.
 */
const keyHandlers = ["onkeydown", "onkeyup", "onkeypress"] as const;

/**
 * Elements that are keyboard operable by construction. `<a>` is only
 * interactive (a link, focusable) when it has an `href`.
 */
const isNativelyInteractive = or(
  hasName(
    "button",
    "input",
    "select",
    "textarea",
    "summary",
    "option",
    "label",
  ),
  and(hasName("a"), hasAttribute("href")),
);

/**
 * Roles that imply the author deliberately took on the keyboard contract
 * (focus management plus Enter/Space activation).
 */
const interactiveRoles = new Set([
  "button",
  "link",
  "checkbox",
  "radio",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "option",
  "switch",
  "tab",
  "treeitem",
  "gridcell",
  "slider",
  "spinbutton",
  "searchbox",
  "textbox",
  "combobox",
]);

/**
 * Class names that conventionally mark a modal backdrop.
 */
const backdrop = /\b(backdrop|overlay|scrim|mask|dialog-bg|modal-bg)\b/i;

const roleOf = (element: Element): string =>
  element
    .attribute("role")
    .map((attribute) => attribute.value.trim().toLowerCase())
    .getOr("");

const hasInteractiveRoleAttribute = (element: Element) =>
  interactiveRoles.has(roleOf(element));

/**
 * A click handler on an element with no role of its own that contains a real
 * control is event delegation: the handler acts on clicks bubbling up from
 * the control, which is keyboard operable in its own right. The container is
 * not a control and needs neither role nor `tabindex`.
 */
const isDelegating = (element: Element) =>
  roleOf(element) === "" &&
  element
    .descendants(Node.flatTree)
    .filter(isElement)
    .some(or(isNativelyInteractive, hasInteractiveRoleAttribute));

/**
 * Elements with a click handler are keyboard operable.
 *
 * @remarks
 * Applicability uses `isProgrammaticallyHidden` rather than
 * `isIncludedInTheAccessibilityTree`: a bare `<div>` with no role, no ARIA
 * attributes and no `tabindex` is a Container in alfa's accessibility tree
 * and counts as ignored, which is exactly the shape this rule must catch.
 * Hidden elements (`display: none`, `aria-hidden="true"` ancestors, `inert`)
 * are still excluded.
 *
 * A container whose only click handling is event delegation (no role of its
 * own, a native control or an element with an interactive role inside it) is
 * not applicable: the control inside is what the user operates.
 *
 * 1. An element with an interactive ARIA role and a `tabindex` other than
 *    `-1` is reachable and announced. If it also carries an inline key
 *    handler (`onkeydown`, `onkeyup`, `onkeypress`) it passes; otherwise
 *    whether it responds to Enter and Space cannot be verified statically,
 *    so the outcome is cantTell.
 *
 * 2. An element with no interactive role and no focusability whose `class`
 *    marks it as a modal backdrop is cantTell rather than failed: a backdrop
 *    click is a mouse convenience and does not violate 2.1.1 as long as the
 *    same dismissal is reachable by Escape and a visible Close button, which
 *    this rule cannot see. Reporting it as failed once made an automated fix
 *    delete working dismiss behaviour to reach zero findings, and "fixing" a
 *    backdrop by adding `role="button"` and `tabindex` puts a meaningless stop
 *    in the tab order in front of the dialog content.
 *
 * 3. Everything else fails: a keyboard user cannot reach or activate the
 *    element, and no role is announced. The diagnostic names what is missing
 *    (no role or a non-interactive role; no `tabindex` or `tabindex="-1"`).
 *
 * The rule is Experimental because of a recall limitation. alfa's browser
 * capture (`packages/alfa-dom/src/native.ts`) serialises attributes only, so
 * listeners attached with `addEventListener` are invisible to it. This rule
 * therefore only sees inline handler attributes (`onclick`, `onmousedown`,
 * `onmouseup`), which is what si-a11y's framework transform emits for React
 * `onClick`, Vue `@click`, Angular `(click)` and Svelte `on:click`. On
 * browser-captured pages recall stays low until the scraper records
 * listeners; on transformed component source it is the most common defect
 * in AI-generated code.
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r126",
  requirements: [Criterion.of("2.1.1"), EAA.of("9.2.1.1")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            hasNamespace(Namespace.HTML),
            or(...handlers.map((handler) => hasAttribute(handler))),
            not(isNativelyInteractive),
            not(isDelegating),
            not(isProgrammaticallyHidden(device)),
          ),
        );
      },

      expectations(target) {
        const role = roleOf(target);
        const tabindex = target
          .attribute("tabindex")
          .map((attribute) => attribute.value);

        const hasInteractiveRole = interactiveRoles.has(role);
        const isFocusable = tabindex.some((value) => value.trim() !== "-1");
        const hasKeyHandler = keyHandlers.some((handler) =>
          target.attribute(handler).isSome(),
        );

        return {
          1: (() => {
            // (i) Reachable and announced. With an inline key handler the
            // keyboard contract is visibly honoured; without one, Enter/Space
            // handling cannot be verified statically.
            if (hasInteractiveRole && isFocusable) {
              return hasKeyHandler ? Outcomes.IsKeyboardOperable : None;
            }

            // (ii) Modal backdrop: legitimate if Escape and a visible button
            // also dismiss, which cannot be seen statically.
            if (
              !hasInteractiveRole &&
              !isFocusable &&
              target
                .attribute("class")
                .some((attribute) => backdrop.test(attribute.value))
            ) {
              return None;
            }

            // (iii) Not keyboard operable.
            const missing: Array<string> = [];

            if (!hasInteractiveRole) {
              missing.push(
                role === ""
                  ? "no role"
                  : `role="${role}" is not an interactive role`,
              );
            }

            if (!isFocusable) {
              missing.push(
                tabindex
                  .map((value) => `tabindex="${value}"`)
                  .getOr("no tabindex"),
              );
            }

            return Outcomes.IsNotKeyboardOperable(target.name, missing);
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
  export const IsKeyboardOperable = Ok.of(
    Diagnostic.of(
      `The element has an interactive role, is focusable and handles key events`,
    ),
  );

  export const IsNotKeyboardOperable = (
    name: string,
    missing: Iterable<string>,
  ) =>
    Err.of(
      Diagnostic.of(
        `The \`<${name}>\` element has a click handler but is not keyboard
        operable (${[...missing].join(", ")})`,
      ),
    );
}
