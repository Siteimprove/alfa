import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R126, { Outcomes } from "../../src/sia-r126/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { cantTell, failed, inapplicable, passed } from "../common/outcome.ts";

test("evaluate() fails a <div> with onclick, no role and no tabindex", async (t) => {
  const target = <div onclick="go()">Go</div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", ["no role", "no tabindex"]),
    }),
  ]);
});

test("evaluate() fails a <span> with onmousedown", async (t) => {
  const target = <span onmousedown="go()">Go</span>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("span", ["no role", "no tabindex"]),
    }),
  ]);
});

test("evaluate() fails a <div> with onmouseup", async (t) => {
  const target = <div onmouseup="go()">Go</div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", ["no role", "no tabindex"]),
    }),
  ]);
});

test('evaluate() fails a <div> with onclick and role="button" but no tabindex', async (t) => {
  const target = (
    <div onclick="go()" role="button">
      Go
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", ["no tabindex"]),
    }),
  ]);
});

test('evaluate() fails a <div> with onclick and tabindex="0" but no role', async (t) => {
  const target = (
    <div onclick="go()" tabindex="0">
      Go
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", ["no role"]),
    }),
  ]);
});

test('evaluate() fails a <div> with onclick, a non-interactive role and tabindex="-1"', async (t) => {
  const target = (
    <div onclick="go()" role="presentation" tabindex="-1">
      Go
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", [
        'role="presentation" is not an interactive role',
        'tabindex="-1"',
      ]),
    }),
  ]);
});

test('evaluate() can\'t tell for a <div> with onclick, role="button" and tabindex="0"', async (t) => {
  const target = (
    <div onclick="go()" role="button" tabindex="0">
      Go
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [cantTell(R126, target)]);
});

test("evaluate() can't tell for a modal backdrop with onclick", async (t) => {
  const target = <div class="modal-backdrop" onclick="close()" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [cantTell(R126, target)]);
});

test('evaluate() can\'t tell for an overlay with onclick, role="button" and tabindex', async (t) => {
  const target = (
    <div class="overlay" onclick="close()" role="button" tabindex="0" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [cantTell(R126, target)]);
});

test('evaluate() fails an overlay-classed <div> that has a role but tabindex="-1"', async (t) => {
  const target = (
    <div class="overlay" onclick="close()" role="button" tabindex="-1" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", ['tabindex="-1"']),
    }),
  ]);
});

test("evaluate() is inapplicable to a <button> with onclick", async (t) => {
  const document = h.document([<button onclick="go()">Go</button>]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() is inapplicable to an <a> with href and onclick", async (t) => {
  const document = h.document([
    <a href="#x" onclick="go()">
      Go
    </a>,
  ]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() fails an <a> without href but with onclick", async (t) => {
  const target = <a onclick="go()">Go</a>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("a", ["no role", "no tabindex"]),
    }),
  ]);
});

test("evaluate() is inapplicable to other natively interactive elements with onclick", async (t) => {
  const document = h.document([
    <input type="checkbox" onclick="go()" />,
    <select onclick="go()">
      <option onclick="go()">One</option>
    </select>,
    <textarea onclick="go()" />,
    <summary onclick="go()">More</summary>,
    <label onclick="go()">Name</label>,
  ]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() is inapplicable to an element hidden from the accessibility tree", async (t) => {
  const document = h.document([
    <div aria-hidden="true">
      <div onclick="go()">Go</div>
    </div>,
  ]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() is inapplicable to elements without a click handler", async (t) => {
  const document = h.document([<div onkeydown="go()">Go</div>]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() passes a custom control with an interactive role, a tabindex and a key handler", async (t) => {
  const target = (
    <div onclick="go()" onkeydown="go()" role="button" tabindex="0">
      Go
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    passed(R126, target, {
      1: Outcomes.IsKeyboardOperable,
    }),
  ]);
});

test("evaluate() is inapplicable to a container that delegates clicks from the buttons inside it", async (t) => {
  const document = h.document([
    <div onclick="pick(event)">
      <button>Small</button>
      <button>Large</button>
    </div>,
  ]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() is inapplicable to a container that delegates clicks from a custom control inside it", async (t) => {
  const document = h.document([
    <div onclick="pick(event)">
      <span role="button" tabindex="0">
        Small
      </span>
    </div>,
  ]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() still fails a container with a role of its own that contains a control", async (t) => {
  const target = (
    <div onclick="go()" role="presentation">
      <button>Go</button>
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", [
        'role="presentation" is not an interactive role',
        "no tabindex",
      ]),
    }),
  ]);
});

test("evaluate() fails an element with onclick and a non-interactive role", async (t) => {
  const target = (
    <div role="listitem" onclick="select(this)">
      Option A
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", [
        'role="listitem" is not an interactive role',
        "no tabindex",
      ]),
    }),
  ]);
});

test("evaluate() is inapplicable to an element with display: none", async (t) => {
  const document = h.document([
    <div onclick="openMenu()" style={{ display: "none" }}>
      Menu
    </div>,
  ]);

  t.deepEqual(await evaluate(R126, { document }), [inapplicable(R126)]);
});

test("evaluate() fails a backdrop whose class does not match the recognised names", async (t) => {
  const target = <div class="modal-background" onclick="closeDialog()" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R126, { document }), [
    failed(R126, target, {
      1: Outcomes.IsNotKeyboardOperable("div", ["no role", "no tabindex"]),
    }),
  ]);
});
