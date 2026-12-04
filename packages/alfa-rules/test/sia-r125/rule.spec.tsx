import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R125, { Outcomes } from "../../src/sia-r125/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { failed, inapplicable, passed } from "../common/outcome.ts";

const srOnly = {
  clipPath: "inset(50%)",
  height: "1px",
  overflow: "hidden",
  position: "absolute",
  whiteSpace: "nowrap",
  width: "1px",
};

// Passed

test("evaluate() passes a field with a placeholder and a <label for> that references it", async (t) => {
  const target = (
    <input id="email" type="email" placeholder="name@example.com" />
  );

  const document = h.document([<label for="email">Email</label>, target]);

  t.deepEqual(await evaluate(R125, { document }), [
    passed(R125, target, { 1: Outcomes.HasVisibleLabel }),
  ]);
});

test("evaluate() passes a field wrapped in a <label>", async (t) => {
  const target = <input type="search" placeholder="Products, brands" />;

  const document = h.document([<label>Search {target}</label>]);

  t.deepEqual(await evaluate(R125, { document }), [
    passed(R125, target, { 1: Outcomes.HasVisibleLabel }),
  ]);
});

test("evaluate() passes a field labelled by aria-labelledby", async (t) => {
  const target = (
    <input
      type="search"
      placeholder="Products, brands"
      aria-labelledby="label1"
    />
  );

  const document = h.document([<div id="label1">Search</div>, target]);

  t.deepEqual(await evaluate(R125, { document }), [
    passed(R125, target, { 1: Outcomes.HasVisibleLabel }),
  ]);
});

test("evaluate() passes a field whose <label> is aria-hidden, since the label text is still visible", async (t) => {
  const target = (
    <input id="email" type="email" placeholder="name@example.com" />
  );

  const document = h.document([
    <label for="email" aria-hidden="true">
      Email
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    passed(R125, target, { 1: Outcomes.HasVisibleLabel }),
  ]);
});

// Failed

test("evaluate() fails a field whose only <label> is hidden", async (t) => {
  const target = <input id="name" placeholder="Name" />;

  const document = h.document([
    <label for="name" hidden>
      Name
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails fields with a missing or invalid type, which use the Text state", async (t) => {
  const missing = <input placeholder="Name" />;
  const invalid = <input type="invalid" placeholder="Name" />;

  const document = h.document([missing, invalid]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, missing, { 1: Outcomes.HasOnlyPlaceholder }),
    failed(R125, invalid, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a text field labelled only by its placeholder", async (t) => {
  const target = <input type="text" placeholder="Full name" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a password field labelled only by its placeholder", async (t) => {
  const target = (
    <input type="password" placeholder="Password: minimum 8 characters" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field with a placeholder and a title but no visible label", async (t) => {
  const target = (
    <input type="text" placeholder="Full name" title="Full name" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field with a placeholder and an aria-label but no visible label", async (t) => {
  const target = (
    <input type="search" aria-label="Search" placeholder="Search" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field whose <label for> is visually hidden", async (t) => {
  const target = (
    <input id="email" type="email" placeholder="name@example.com" />
  );

  const document = h.document([
    <label for="email" style={srOnly}>
      Email
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field whose aria-labelledby target has display: none", async (t) => {
  const target = (
    <input
      type="search"
      placeholder="Products, brands"
      aria-labelledby="label1"
    />
  );

  const document = h.document([
    <div id="label1" style={{ display: "none" }}>
      Search
    </div>,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field whose aria-labelledby target is visually hidden", async (t) => {
  const target = (
    <input
      type="search"
      placeholder="Products, brands"
      aria-labelledby="label1"
    />
  );

  const document = h.document([
    <div id="label1" style={srOnly}>
      Search
    </div>,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field whose aria-labelledby does not match any id", async (t) => {
  const target = (
    <input
      type="search"
      placeholder="Products, brands"
      aria-labelledby="label-b"
    />
  );

  const document = h.document([<div id="label-a">Search</div>, target]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field whose <label for> refers to its name rather than its id", async (t) => {
  const target = (
    <input type="search" placeholder="Products, brands" name="x" id="y" />
  );

  const document = h.document([<label for="x">Search</label>, target]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field wrapped in a <label> whose for attribute names another field", async (t) => {
  const target = <input id="target" placeholder="Email" />;

  const document = h.document([
    <label for="other">Email {target}</label>,
    <input id="other" />,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails the second field in a <label>, which only labels its first labelable descendant", async (t) => {
  const target = <input id="second" placeholder="Name" />;

  const document = h.document([
    <label>
      Name <input id="first" />
      {target}
    </label>,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails the second of two fields sharing an id, since the <label> names the first", async (t) => {
  const target = <input id="name" placeholder="Name" />;

  const document = h.document([
    <label for="name">Name</label>,
    <input id="name" />,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() fails a field when the first element with the referenced id is not labelable", async (t) => {
  const target = <input id="name" placeholder="Name" />;

  const document = h.document([
    <div id="name"></div>,
    <label for="name">Name</label>,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

// Assumptions

test("evaluate() fails a field whose visible text is a sibling, since aria-label is not a label source", async (t) => {
  // The spec lists this as a known false positive: the text stays visible, but
  // nothing associates it with the field.
  const target = <input aria-label="Name" placeholder="Name" />;

  const document = h.document([<span>Name</span>, target]);

  t.deepEqual(await evaluate(R125, { document }), [
    failed(R125, target, { 1: Outcomes.HasOnlyPlaceholder }),
  ]);
});

test("evaluate() passes a field whose <label> a script hides on input, since only the initial state is evaluated", async (t) => {
  // The spec lists this as a known false negative.
  const target = (
    <input
      id="name"
      placeholder="Name"
      oninput="document.getElementById('name-label').hidden = this.value.length > 0"
    />
  );

  const document = h.document([
    <label id="name-label" for="name">
      Name
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [
    passed(R125, target, { 1: Outcomes.HasVisibleLabel }),
  ]);
});

// Inapplicable

test("evaluate() is inapplicable to a field without a placeholder", async (t) => {
  const document = h.document([<input type="text" />]);

  t.deepEqual(await evaluate(R125, { document }), [inapplicable(R125)]);
});

test("evaluate() is inapplicable to a field whose placeholder is only whitespace", async (t) => {
  const document = h.document([
    <label for="note">Note</label>,
    <textarea id="note" placeholder=" "></textarea>,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [inapplicable(R125)]);
});

test("evaluate() is inapplicable to an inert field", async (t) => {
  const document = h.document([
    <input type="text" placeholder="Full name" inert />,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [inapplicable(R125)]);
});

test("evaluate() is inapplicable to a field with display: none", async (t) => {
  const document = h.document([
    <input type="text" placeholder="Full name" style={{ display: "none" }} />,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [inapplicable(R125)]);
});

test("evaluate() is inapplicable to an ARIA textbox", async (t) => {
  const document = h.document([
    <div id="label1">Search</div>,
    <div
      role="textbox"
      data-placeholder="Products, brands"
      aria-labelledby="label1"
    ></div>,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [inapplicable(R125)]);
});

test("evaluate() is inapplicable to input types that cannot have a placeholder", async (t) => {
  const document = h.document([
    <input type="hidden" placeholder="x" />,
    <input type="submit" placeholder="x" />,
    <input type="reset" placeholder="x" />,
    <input type="button" placeholder="x" />,
    <input type="image" placeholder="x" />,
    <select placeholder="x"></select>,
  ]);

  t.deepEqual(await evaluate(R125, { document }), [inapplicable(R125)]);
});
