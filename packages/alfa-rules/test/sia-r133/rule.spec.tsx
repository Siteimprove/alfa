import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R133, { Outcomes } from "../../src/sia-r133/rule.ts";
import { Group } from "../../src/common/act/group.ts";

import { evaluate } from "../common/evaluate.ts";
import { cantTell, failed, inapplicable } from "../common/outcome.ts";

test("evaluate() fails a group whose members differ in text, referenced by aria-labelledby", async (t) => {
  const first = <span id="x">Name</span>;
  const second = <span id="x">Other</span>;

  const document = h.document([
    first,
    second,
    <div aria-labelledby="x">Content</div>,
  ]);

  const target = Group.of([first, second]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, target, {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});

test("evaluate() fails a group whose first member is hidden, referenced by <label for>", async (t) => {
  const first = <input id="x" style={{ display: "none" }} />;
  const second = <input id="x" />;

  const document = h.document([<label for="x">Email</label>, first, second]);

  const target = Group.of([first, second]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, target, {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});

test("evaluate() fails a group whose first member is not in the accessibility tree", async (t) => {
  const first = (
    <span id="x" aria-hidden="true">
      Name
    </span>
  );
  const second = <span id="x">Name</span>;

  const document = h.document([
    first,
    second,
    <button aria-labelledby="x">Go</button>,
  ]);

  const target = Group.of([first, second]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, target, {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});

test("evaluate() fails a group whose members differ in element name", async (t) => {
  const first = <datalist id="colors"></datalist>;
  const second = <div id="colors"></div>;

  const document = h.document([<input list="colors" />, first, second]);

  const target = Group.of([first, second]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, target, {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});

test("evaluate() asks for review of identical visible clones", async (t) => {
  const first = <span id="x">Name</span>;
  const second = <span id="x">Name</span>;

  const document = h.document([
    first,
    second,
    <button aria-labelledby="x">Go</button>,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [
    cantTell(R133, Group.of([first, second])),
  ]);
});

test("evaluate() fails a group whose later clone is hidden but whose first member differs", async (t) => {
  const first = <span id="x">Name</span>;
  const second = (
    <span id="x" style={{ display: "none" }}>
      Other
    </span>
  );

  const document = h.document([
    first,
    second,
    <div aria-labelledby="x">Content</div>,
  ]);

  const target = Group.of([first, second]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, target, {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});

test("evaluate() reports one outcome for many clones of one id", async (t) => {
  const clones = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
    <span id="x">Clone {`${n}`}</span>
  ));

  const document = h.document([
    ...clones,
    <div aria-describedby="x">Content</div>,
  ]);

  const target = Group.of(clones);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, target, {
      1: Outcomes.IsDuplicated(clones),
    }),
  ]);
});

test("evaluate() checks each token of an id reference list separately", async (t) => {
  const a = <p id="a">First</p>;
  const b1 = <p id="b">Second</p>;
  const b2 = <p id="b">Third</p>;

  const document = h.document([
    <div aria-describedby="a b">Content</div>,
    a,
    b1,
    b2,
  ]);

  const target = Group.of([b1, b2]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, target, {
      1: Outcomes.IsDuplicated([b1, b2]),
    }),
  ]);
});

test("evaluate() is inapplicable to a unique id referenced by <label for>", async (t) => {
  const document = h.document([
    <label for="email">Email</label>,
    <input id="email" />,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [inapplicable(R133)]);
});

test("evaluate() is inapplicable to a duplicate id nothing references", async (t) => {
  const document = h.document([
    <span id="x">Name</span>,
    <span id="x">Other</span>,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [inapplicable(R133)]);
});

test("evaluate() is inapplicable to an id referenced only by a fragment link", async (t) => {
  const document = h.document([
    <a href="#x">Jump</a>,
    <span id="x">Name</span>,
    <span id="x">Other</span>,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [inapplicable(R133)]);
});

test("evaluate() is inapplicable to an id that is repeated only in another tree", async (t) => {
  const shadow = h.shadow([<span id="x">PDF, 120 KB</span>]);

  const document = h.document([
    <span id="x">Download invoice</span>,
    <button aria-labelledby="x">Download</button>,
    <div>{shadow}</div>,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [inapplicable(R133)]);
});

test("evaluate() leaves header cells sharing an id referenced by headers to sia-r45", async (t) => {
  const document = h.document([
    <table>
      <tr>
        <th id="h">Item</th>
        <th id="h">Price</th>
      </tr>
      <tr>
        <td headers="h">Pen</td>
        <td headers="h">1</td>
      </tr>
    </table>,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [inapplicable(R133)]);
});

test("evaluate() asks for review of two identical visible inputs sharing an id referenced by <label for>", async (t) => {
  const first = <input id="qty" type="number" />;
  const second = <input id="qty" type="number" />;

  const document = h.document([
    <label for="qty">Quantity</label>,
    first,
    second,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [
    cantTell(R133, Group.of([first, second])),
  ]);
});

test("evaluate() fails when the first element with the id is hidden and differs in text", async (t) => {
  const first = (
    <span id="save-label" hidden>
      Submit
    </span>
  );
  const second = <span id="save-label">Save changes</span>;

  const document = h.document([
    first,
    second,
    <button aria-labelledby="save-label">Save</button>,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, Group.of([first, second]), {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});

test("evaluate() fails when the first element with the id is a hidden input", async (t) => {
  const first = <input id="email" type="hidden" value="" />;
  const second = <input id="email" type="email" />;

  const document = h.document([
    first,
    <label for="email">Email</label>,
    second,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, Group.of([first, second]), {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});

test("evaluate() fails elements that differ in name, referenced by a form attribute", async (t) => {
  const first = <div id="booking"></div>;
  const second = <form id="booking"></form>;

  const document = h.document([
    first,
    second,
    <button type="submit" form="booking">
      Book
    </button>,
  ]);

  t.deepEqual(await evaluate(R133, { document }), [
    failed(R133, Group.of([first, second]), {
      1: Outcomes.IsDuplicated([first, second]),
    }),
  ]);
});
