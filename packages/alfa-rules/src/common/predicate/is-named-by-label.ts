import { DOM } from "@siteimprove/alfa-aria";
import type { Device } from "@siteimprove/alfa-device";
import { Element, Namespace, Node, Query, Text } from "@siteimprove/alfa-dom";
import type { Option } from "@siteimprove/alfa-option";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Sequence } from "@siteimprove/alfa-sequence";

const { isIncludedInTheAccessibilityTree } = DOM;
const { hasName, hasNamespace, isElement } = Element;
const { and } = Predicate;
const { getElementIdMap } = Query;

/**
 * Labelable elements, per HTML.
 * {@link https://html.spec.whatwg.org/multipage/forms.html#category-label}
 */
const labelable = [
  "button",
  "input",
  "meter",
  "output",
  "progress",
  "select",
  "textarea",
];

/**
 * Whether an element is a labelable element.
 * {@link https://html.spec.whatwg.org/multipage/forms.html#category-label}
 *
 * @public
 */
export function isLabelable(element: Element): boolean {
  return (
    hasNamespace(Namespace.HTML)(element) &&
    labelable.includes(element.name) &&
    !(
      element.name === "input" &&
      element
        .attribute("type")
        .some((type) => type.value.trim().toLowerCase() === "hidden")
    )
  );
}

/**
 * The control a `<label>` labels: with a `for` attribute, the first element
 * in the label's tree with that id, if labelable; without one, the label's
 * first labelable descendant.
 * {@link https://html.spec.whatwg.org/multipage/forms.html#labeled-control}
 *
 * @public
 */
export function labeledControl(label: Element): Option<Element> {
  const target = label.attribute("for");

  if (target.isSome()) {
    return getElementIdMap(label.root())
      .get(target.get().value)
      .filter(isLabelable);
  }

  return label.descendants().filter(isElement).find(isLabelable);
}

/**
 * The `<label>` elements in a document whose labeled control is the given
 * element.
 *
 * @public
 */
export function labelsOf(
  document: Node,
): (element: Element) => Sequence<Element> {
  const labels = document
    .descendants(Node.fullTree)
    .filter(isElement)
    .filter(and(hasNamespace(Namespace.HTML), hasName("label")));

  return (element) =>
    labels.filter((label) => labeledControl(label).includes(element));
}

/**
 * The text of a label that reaches the accessibility tree, leaving out the
 * text inside the control it labels.
 *
 * @remarks
 * HTML-AAM states that a `<label>` hidden from the accessibility tree does not
 * name its associated element, so text that is hidden, whether the whole label
 * or only a child of it, does not count.
 */
function labelText(device: Device, label: Element, control: Element): string {
  return label
    .descendants(Node.flatTree)
    .filter(Text.isText)
    .reject((text) =>
      text.ancestors(Node.flatTree).some((ancestor) => ancestor === control),
    )
    .filter(isIncludedInTheAccessibilityTree(device))
    .map((text) => text.data)
    .toArray()
    .join("")
    .trim();
}

/**
 * Whether a native `<meter>` or `<progress>` is named by a non-empty
 * `<label>` associated with it, wrapping it or pointing at it with `for`.
 *
 * @public
 */
export function isNamedByLabel(
  document: Node,
  device: Device,
): Predicate<Element> {
  const labels = labelsOf(document);

  return (target) =>
    labels(target).some((label) => labelText(device, label, target) !== "");
}
