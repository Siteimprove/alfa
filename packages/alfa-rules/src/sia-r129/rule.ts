import { Diagnostic, Rule } from "@siteimprove/alfa-act";
import { DOM } from "@siteimprove/alfa-aria";
import { Element, Namespace, Node, Query } from "@siteimprove/alfa-dom";
import { EAA } from "@siteimprove/alfa-eaa";
import { Predicate } from "@siteimprove/alfa-predicate";
import { Err, Ok } from "@siteimprove/alfa-result";
import { Table } from "@siteimprove/alfa-table";
import { Criterion } from "@siteimprove/alfa-wcag";
import type { Page } from "@siteimprove/alfa-web";

import { expectation } from "../common/act/expectation.ts";

import { Scope, Stability } from "../tags/index.ts";

const { hasRole, isProgrammaticallyHidden } = DOM;
const { hasAttribute, hasName, hasNamespace, isElement } = Element;
const { and, not, or } = Predicate;
const { getElementDescendants } = Query;

const isNonEmpty = (value: string) => value.trim() !== "";

/**
 * Whether a table is a data table, for the steps a static
 * engine can evaluate:
 *
 * 1. Data when editable, when it has an explicit `grid`, `treegrid` or
 *    `table` role, a `summary`, a `<thead>`, `<tfoot>`, `<caption>`,
 *    `<colgroup>` or `<col>`, a header cell, or a cell with `scope`,
 *    `headers`, `abbr` or a `columnheader`/`rowheader` role.
 * 2. Layout when it contains a nested table, has fewer than two rows or
 *    columns, has 10 or fewer cells, or contains embedded content.
 * 3. Otherwise data.
 */
function isDataTable(table: Element, model: Table): boolean {
  const descendants = table.descendants(Node.flatTree).filter(isElement);

  const isEditable = table
    .inclusiveAncestors(Node.flatTree)
    .filter(isElement)
    .some(hasAttribute("contenteditable", (value) => value.trim() !== "false"));

  const hasDataRole = table
    .attribute("role")
    .some((attribute) =>
      ["grid", "treegrid", "table"].includes(
        attribute.value.trim().toLowerCase(),
      ),
    );

  const hasStructure = table
    .children()
    .filter(isElement)
    .some(hasName("thead", "tfoot", "caption", "colgroup", "col"));

  const cells = descendants.filter(hasName("td", "th"));

  const hasHeaderMarkup =
    model.cells.some((cell) => cell.isHeader()) ||
    cells.some(
      or(
        hasAttribute("scope"),
        hasAttribute("headers"),
        hasAttribute("abbr"),
        hasAttribute("role", (value) =>
          ["columnheader", "rowheader"].includes(value.trim().toLowerCase()),
        ),
      ),
    );

  if (
    isEditable ||
    hasDataRole ||
    hasAttribute("summary")(table) ||
    hasStructure ||
    hasHeaderMarkup
  ) {
    return true;
  }

  const [columns, rows] = dimensions(model);

  if (
    descendants.some(hasName("table")) ||
    rows < 2 ||
    columns < 2 ||
    model.cells.size <= 10 ||
    descendants.some(hasName("object", "embed", "iframe", "applet"))
  ) {
    return false;
  }

  return true;
}

/**
 * Number of columns and rows a table model spans.
 */
function dimensions(table: Table): [columns: number, rows: number] {
  let columns = 0;
  let rows = 0;

  for (const cell of table.cells) {
    columns = Math.max(columns, cell.x + cell.width);
    rows = Math.max(rows, cell.y + cell.height);
  }

  return [columns, rows];
}

/**
 * A table that already has a title, from a `<caption>`, `aria-label`,
 * `aria-labelledby` or the `<figcaption>` of its `<figure>`, is not
 * applicable.
 */
const hasTitle = (table: Element) =>
  table.children().filter(isElement).some(hasName("caption")) ||
  hasAttribute("aria-label", isNonEmpty)(table) ||
  hasAttribute("aria-labelledby", isNonEmpty)(table) ||
  table
    .parent(Node.flatTree)
    .filter(isElement)
    .some(
      (parent) =>
        hasName("figure")(parent) &&
        parent.children().filter(isElement).some(hasName("figcaption")),
    );

/**
 * A data table must not fake a caption by merging its first row into a single
 * cell spanning every column.
 *
 * Sighted users read such a row as the title of the table; assistive
 * technology announces it as a data cell in a row of its own, and the
 * table has no name. `<caption>` gives the title to everyone.
 *
 */
export default Rule.Atomic.of<Page, Element>({
  uri: "https://alfa.siteimprove.com/rules/sia-r129",
  requirements: [Criterion.of("1.3.1"), EAA.of("9.1.3.1")],
  tags: [Scope.Component, Stability.Experimental],
  evaluate({ device, document }) {
    return {
      applicability() {
        return getElementDescendants(document, Node.fullTree).filter(
          and(
            hasNamespace(Namespace.HTML),
            hasName("table"),
            hasRole(device, "table"),
            not(isProgrammaticallyHidden(device)),
            not(hasTitle),
            (table) => {
              const model = Table.from(table);
              const [columns, rows] = dimensions(model);

              return columns >= 2 && rows >= 2 && isDataTable(table, model);
            },
          ),
        );
      },

      expectations(target) {
        const table = Table.from(target);
        const [columns] = dimensions(table);
        const firstRow = table.cells.filter((cell) => cell.y === 0);

        return {
          1: expectation(
            !(
              firstRow.size === 1 &&
              firstRow.every((cell) => cell.width === columns)
            ),
            () => Outcomes.FirstRowIsNotMerged,
            () => Outcomes.FirstRowIsMerged,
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
  export const FirstRowIsNotMerged = Ok.of(
    Diagnostic.of(`The first row of the table is not a single merged cell`),
  );

  export const FirstRowIsMerged = Err.of(
    Diagnostic.of(
      `The first row of the table is a single cell spanning every column and
      reads as a title; use a \`<caption>\` element instead`,
    ),
  );
}
