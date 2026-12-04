import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R132, { Outcomes } from "../../src/sia-r132/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { failed, inapplicable, passed } from "../common/outcome.ts";

test("evaluate() passes a meter with an aria-labelledby", async (t) => {
  const target = <div role="meter" aria-valuenow="6" aria-labelledby="l"></div>;

  const document = h.document([target, <span id="l">Fuel</span>]);

  t.deepEqual(await evaluate(R132, { document }), [
    passed(R132, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() fails a meter whose only text is its content", async (t) => {
  const target = <div role="meter">Half</div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() passes a <meter> named by a <label for>", async (t) => {
  const target = <meter id="m" value="0.6"></meter>;

  const document = h.document([<label for="m">Disk usage</label>, target]);

  t.deepEqual(await evaluate(R132, { document }), [
    passed(R132, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() passes a <meter> wrapped in a <label>", async (t) => {
  const target = <meter value="0.5"></meter>;

  const document = h.document([<label>Strength {target}</label>]);

  t.deepEqual(await evaluate(R132, { document }), [
    passed(R132, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() passes a <meter> with an aria-label", async (t) => {
  const target = <meter value="0.5" aria-label="Strength"></meter>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R132, { document }), [
    passed(R132, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

// alfa-aria maps the <meter> element to no role; the rule matches it by name.
test("evaluate() fails a <meter> element with no name", async (t) => {
  const target = <meter value="0.6"></meter>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() fails a <meter> whose associated <label> is empty", async (t) => {
  const target = <meter id="m" value="0.6"></meter>;

  const document = h.document([<label for="m"> </label>, target]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() fails a <meter> inside a <label> that labels another control", async (t) => {
  const target = <meter value="0.6"></meter>;

  const document = h.document([
    <label for="other">Disk usage {target}</label>,
    <input id="other" />,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() is inapplicable to a progress bar", async (t) => {
  const document = h.document([
    <div role="progressbar"></div>,
    <progress></progress>,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [inapplicable(R132)]);
});

test("evaluate() is inapplicable to a hidden meter", async (t) => {
  const document = h.document([<div role="meter" hidden></div>]);

  t.deepEqual(await evaluate(R132, { document }), [inapplicable(R132)]);
});

test("evaluate() passes a <meter> named by hidden text referenced through aria-labelledby", async (t) => {
  const target = (
    <meter aria-labelledby="disk-label" value="0.6">
      60%
    </meter>
  );

  const document = h.document([
    <span id="disk-label" hidden>
      Disk usage
    </span>,
    target,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [
    passed(R132, target, { 1: Outcomes.HasName }),
  ]);
});

test("evaluate() fails a <meter> whose <label> has its only text in a hidden child", async (t) => {
  const target = (
    <meter id="disk" value="0.6">
      60%
    </meter>
  );

  const document = h.document([
    <label for="disk">
      <span hidden>Disk usage</span>
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a <div> with role meter that a <label for> points at, since it is not labelable", async (t) => {
  const target = (
    <div
      id="disk"
      role="meter"
      aria-valuenow="60"
      aria-valuemin="0"
      aria-valuemax="100"
    ></div>
  );

  const document = h.document([<label for="disk">Disk usage</label>, target]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a <meter> whose associated <label> is hidden", async (t) => {
  const target = (
    <meter id="disk" value="0.6">
      60%
    </meter>
  );

  const document = h.document([
    <label for="disk" hidden>
      Disk usage
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a <meter> whose associated <label> has visibility: hidden", async (t) => {
  const target = (
    <meter id="disk" value="0.6">
      60%
    </meter>
  );

  const document = h.document([
    <label for="disk" style={{ visibility: "hidden" }}>
      Disk usage
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a <meter> whose associated <label> has display: none", async (t) => {
  const target = (
    <meter id="disk" value="0.6">
      60%
    </meter>
  );

  const document = h.document([
    <label for="disk" style={{ display: "none" }}>
      Disk usage
    </label>,
    target,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a <meter> whose aria-labelledby does not resolve", async (t) => {
  const target = (
    <meter aria-labelledby="missing" value="0.6">
      60%
    </meter>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a <meter> whose aria-label is only whitespace", async (t) => {
  const target = (
    <meter aria-label=" " value="0.6">
      60%
    </meter>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R132, { document }), [
    failed(R132, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() is inapplicable to a hidden <meter>", async (t) => {
  const document = h.document([
    <meter value="0.6" hidden>
      60%
    </meter>,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [inapplicable(R132)]);
});

test("evaluate() passes a <meter> named by its title", async (t) => {
  const target = (
    <meter title="Disk usage" value="0.6">
      60%
    </meter>
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R132, { document }), [
    passed(R132, target, { 1: Outcomes.HasName }),
  ]);
});

test("evaluate() is inapplicable to a <meter> whose explicit role is not meter", async (t) => {
  const document = h.document([
    <meter role="progressbar" aria-label="Upload" value="0.6">
      60%
    </meter>,
  ]);

  t.deepEqual(await evaluate(R132, { document }), [inapplicable(R132)]);
});
