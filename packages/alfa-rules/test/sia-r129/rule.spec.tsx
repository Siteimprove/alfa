import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R129, { Outcomes } from "../../src/sia-r129/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { passed, failed, inapplicable } from "../common/outcome.ts";

test("evaluate() fails a table whose first row is one cell spanning every column", async (t) => {
  const target = (
    <table>
      <tr>
        <td colspan="3">Sales</td>
      </tr>
      <tr>
        <th>Q1</th>
        <th>Q2</th>
        <th>Q3</th>
      </tr>
      <tr>
        <td>1</td>
        <td>2</td>
        <td>3</td>
      </tr>
    </table>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R129, { document }), [
    failed(R129, target, {
      1: Outcomes.FirstRowIsMerged,
    }),
  ]);
});

test("evaluate() passes a table whose first row has several cells", async (t) => {
  const target = (
    <table>
      <tr>
        <th>Q1</th>
        <th>Q2</th>
        <th>Q3</th>
      </tr>
      <tr>
        <td>1</td>
        <td>2</td>
        <td>3</td>
      </tr>
    </table>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R129, { document }), [
    passed(R129, target, {
      1: Outcomes.FirstRowIsNotMerged,
    }),
  ]);
});

test("evaluate() passes a table whose single first cell does not span every column", async (t) => {
  const target = (
    <table>
      <tr>
        <td colspan="2">Two</td>
      </tr>
      <tr>
        <th>1</th>
        <th>2</th>
        <th>3</th>
      </tr>
    </table>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R129, { document }), [
    passed(R129, target, {
      1: Outcomes.FirstRowIsNotMerged,
    }),
  ]);
});

test("evaluate() is inapplicable to a table with a <caption>", async (t) => {
  const document = h.document([
    <table>
      <caption>Sales</caption>
      <tr>
        <td colspan="3">Sales</td>
      </tr>
      <tr>
        <th>Q1</th>
        <th>Q2</th>
        <th>Q3</th>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a captioned table whose first row is a spanning group header", async (t) => {
  const document = h.document([
    <table>
      <caption>Revenue by quarter</caption>
      <tr>
        <th scope="colgroup" colspan="4">
          2025
        </th>
      </tr>
      <tr>
        <th scope="col">Q1</th>
        <th scope="col">Q2</th>
        <th scope="col">Q3</th>
        <th scope="col">Q4</th>
      </tr>
      <tr>
        <td>1</td>
        <td>2</td>
        <td>3</td>
        <td>4</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a table named by aria-label", async (t) => {
  const document = h.document([
    <table aria-label="Sales">
      <tr>
        <td colspan="3">Sales</td>
      </tr>
      <tr>
        <th>Q1</th>
        <th>Q2</th>
        <th>Q3</th>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a table named by aria-labelledby", async (t) => {
  const document = h.document([
    <h2 id="title">Sales</h2>,
    <table aria-labelledby="title">
      <tr>
        <td colspan="3">Sales</td>
      </tr>
      <tr>
        <th>Q1</th>
        <th>Q2</th>
        <th>Q3</th>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a table named by the <figcaption> of its <figure>", async (t) => {
  const document = h.document([
    <figure>
      <figcaption>Sales</figcaption>
      <table>
        <tr>
          <td colspan="3">Sales</td>
        </tr>
        <tr>
          <th>Q1</th>
          <th>Q2</th>
          <th>Q3</th>
        </tr>
      </table>
    </figure>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a presentational table", async (t) => {
  const document = h.document([
    <table role="presentation">
      <tr>
        <td colspan="3">Sales</td>
      </tr>
      <tr>
        <td>Q1</td>
        <td>Q2</td>
        <td>Q3</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a single-row table", async (t) => {
  const document = h.document([
    <table>
      <tr>
        <td>Q1</td>
        <td>Q2</td>
        <td>Q3</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a single-column table", async (t) => {
  const document = h.document([
    <table>
      <tr>
        <td>Sales</td>
      </tr>
      <tr>
        <td>Q1</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a hidden table", async (t) => {
  const document = h.document([
    <table style={{ display: "none" }}>
      <tr>
        <td colspan="3">Sales</td>
      </tr>
      <tr>
        <td>Q1</td>
        <td>Q2</td>
        <td>Q3</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a layout table with a merged banner row and no header markup", async (t) => {
  const document = h.document([
    <table>
      <tr>
        <td colspan="2">Welcome to the store</td>
      </tr>
      <tr>
        <td>Browse the catalog.</td>
        <td>Orders ship in two days.</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() fails a merged first row in a table whose only header markup is a scope attribute", async (t) => {
  const target = (
    <table>
      <tr>
        <td colspan="2">Prices</td>
      </tr>
      <tr>
        <td scope="row">Pen</td>
        <td>1</td>
      </tr>
    </table>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R129, { document }), [
    failed(R129, target, {
      1: Outcomes.FirstRowIsMerged,
    }),
  ]);
});

test("evaluate() fails a merged first row in a table with no header markup and more than 10 cells", async (t) => {
  const target = (
    <table>
      <tr>
        <td colspan="3">Sales</td>
      </tr>
      <tr>
        <td>Q1</td>
        <td>Q2</td>
        <td>Q3</td>
      </tr>
      <tr>
        <td>1</td>
        <td>2</td>
        <td>3</td>
      </tr>
      <tr>
        <td>4</td>
        <td>5</td>
        <td>6</td>
      </tr>
      <tr>
        <td>7</td>
        <td>8</td>
        <td>9</td>
      </tr>
    </table>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R129, { document }), [
    failed(R129, target, {
      1: Outcomes.FirstRowIsMerged,
    }),
  ]);
});

test("evaluate() is inapplicable to a table with no header markup that contains a nested table", async (t) => {
  const document = h.document([
    <table>
      <tr>
        <td colspan="3">Welcome</td>
      </tr>
      <tr>
        <td>
          <table>
            <tr>
              <td>Menu</td>
            </tr>
          </table>
        </td>
        <td>2</td>
        <td>3</td>
      </tr>
      <tr>
        <td>4</td>
        <td>5</td>
        <td>6</td>
      </tr>
      <tr>
        <td>7</td>
        <td>8</td>
        <td>9</td>
      </tr>
      <tr>
        <td>10</td>
        <td>11</td>
        <td>12</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});

test("evaluate() is inapplicable to a table with no header markup that contains embedded content", async (t) => {
  const document = h.document([
    <table>
      <tr>
        <td colspan="3">Welcome</td>
      </tr>
      <tr>
        <td>
          <iframe src="map.html"></iframe>
        </td>
        <td>2</td>
        <td>3</td>
      </tr>
      <tr>
        <td>4</td>
        <td>5</td>
        <td>6</td>
      </tr>
      <tr>
        <td>7</td>
        <td>8</td>
        <td>9</td>
      </tr>
      <tr>
        <td>10</td>
        <td>11</td>
        <td>12</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R129, { document }), [inapplicable(R129)]);
});
