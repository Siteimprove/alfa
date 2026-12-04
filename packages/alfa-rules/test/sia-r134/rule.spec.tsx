import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R134, { Outcomes } from "../../src/sia-r134/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { cantTell, inapplicable, passed } from "../common/outcome.ts";

test("evaluate() passes a named element with aria-braillelabel", async (t) => {
  const target = <button aria-braillelabel="⠃">Save</button>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R134, { document }), [
    passed(R134, target, {
      1: Outcomes.HasName,
      2: Outcomes.HasRoleDescription,
    }),
  ]);
});

test("evaluate() asks for review of an unnamed element with aria-braillelabel", async (t) => {
  const target = <div role="img" aria-braillelabel="⠃"></div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R134, { document }), [cantTell(R134, target)]);
});

test("evaluate() passes aria-brailleroledescription alongside aria-roledescription", async (t) => {
  const target = (
    <div
      role="button"
      aria-roledescription="slide"
      aria-brailleroledescription="⠎"
    >
      x
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R134, { document }), [
    passed(R134, target, {
      1: Outcomes.HasName,
      2: Outcomes.HasRoleDescription,
    }),
  ]);
});

test("evaluate() asks for review of aria-brailleroledescription without aria-roledescription", async (t) => {
  const target = (
    <div role="button" aria-brailleroledescription="⠎">
      x
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R134, { document }), [cantTell(R134, target)]);
});

test("evaluate() asks for review of aria-brailleroledescription with an empty aria-roledescription", async (t) => {
  const target = (
    <div role="button" aria-roledescription="" aria-brailleroledescription="⠎">
      x
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R134, { document }), [cantTell(R134, target)]);
});

test("evaluate() is inapplicable to empty or whitespace-only braille attributes", async (t) => {
  const document = h.document([
    <button aria-braillelabel="">Save</button>,
    <div role="button" aria-brailleroledescription="  ">
      x
    </div>,
  ]);

  t.deepEqual(await evaluate(R134, { document }), [inapplicable(R134)]);
});

test("evaluate() is inapplicable to an element not in the accessibility tree", async (t) => {
  const document = h.document([
    <div aria-hidden="true">
      <div role="img" aria-braillelabel="⠃"></div>
    </div>,
  ]);

  t.deepEqual(await evaluate(R134, { document }), [inapplicable(R134)]);
});

test("evaluate() passes an <img> whose alt its aria-braillelabel abbreviates", async (t) => {
  const target = (
    <img src="logo.png" alt="Siteimprove" aria-braillelabel="SI" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R134, { document }), [
    passed(R134, target, {
      1: Outcomes.HasName,
      2: Outcomes.HasRoleDescription,
    }),
  ]);
});

test("evaluate() asks for review of aria-brailleroledescription with a whitespace-only aria-roledescription", async (t) => {
  const target = (
    <div
      role="region"
      aria-roledescription=" "
      aria-brailleroledescription="sld"
      aria-label="Welcome"
    >
      Welcome to the tour
    </div>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R134, { document }), [cantTell(R134, target)]);
});

test("evaluate() is inapplicable to a hidden element with aria-braillelabel", async (t) => {
  const document = h.document([
    <span role="img" aria-braillelabel="SI" hidden></span>,
  ]);

  t.deepEqual(await evaluate(R134, { document }), [inapplicable(R134)]);
});
