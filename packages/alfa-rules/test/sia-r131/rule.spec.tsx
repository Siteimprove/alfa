import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R131, { Outcomes } from "../../src/sia-r131/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { failed, inapplicable, passed } from "../common/outcome.ts";

test("evaluate() passes a tab named by its content", async (t) => {
  const target = <div role="tab">Home</div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() fails an empty tab", async (t) => {
  const target = <div role="tab"></div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R131, { document }), [
    failed(R131, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() passes a tab with an aria-label", async (t) => {
  const target = <div role="tab" aria-label="Home"></div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() passes a <button> with role tab named by its content", async (t) => {
  const target = <button role="tab">Settings</button>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() passes a tab named by aria-labelledby", async (t) => {
  const target = <div role="tab" aria-labelledby="l"></div>;

  const document = h.document([target, <span id="l">Home</span>]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() fails a tab whose content is whitespace only", async (t) => {
  const target = <div role="tab"> </div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R131, { document }), [
    failed(R131, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() is inapplicable to a tooltip", async (t) => {
  const document = h.document([<div role="tooltip"></div>]);

  t.deepEqual(await evaluate(R131, { document }), [inapplicable(R131)]);
});

test("evaluate() is inapplicable to a hidden tab", async (t) => {
  const document = h.document([
    <div role="tab" hidden>
      Home
    </div>,
  ]);

  t.deepEqual(await evaluate(R131, { document }), [inapplicable(R131)]);
});

test("evaluate() is inapplicable to an element with another role", async (t) => {
  const document = h.document([<div role="button"></div>]);

  t.deepEqual(await evaluate(R131, { document }), [inapplicable(R131)]);
});

test("evaluate() passes an icon-only tab named by aria-label", async (t) => {
  const target = (
    <button role="tab" aria-selected="true" aria-label="Settings">
      <svg aria-hidden="true" viewBox="0 0 10 10">
        <circle cx="5" cy="5" r="4" />
      </svg>
    </button>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, { 1: Outcomes.HasName }),
  ]);
});

test("evaluate() passes a tab named by hidden text referenced by aria-labelledby", async (t) => {
  const target = (
    <button
      role="tab"
      aria-labelledby="tab-label"
      aria-selected="true"
    ></button>
  );

  const document = h.document([
    <span id="tab-label" hidden>
      Overview
    </span>,
    <div role="tablist">{target}</div>,
  ]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, { 1: Outcomes.HasName }),
  ]);
});

test("evaluate() passes a tab named by the alternative text of its image", async (t) => {
  const target = (
    <button role="tab" aria-selected="true">
      <img src="settings.svg" alt="Settings" />
    </button>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, { 1: Outcomes.HasName }),
  ]);
});

test("evaluate() passes a disabled tab that has a name", async (t) => {
  const target = (
    <button role="tab" aria-selected="false" aria-disabled="true">
      Billing
    </button>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    passed(R131, target, { 1: Outcomes.HasName }),
  ]);
});

test("evaluate() fails a tab whose only content is hidden", async (t) => {
  const target = (
    <button role="tab" aria-selected="true">
      <span hidden>Overview</span>
    </button>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    failed(R131, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a tab with an empty aria-label whose only text is aria-hidden", async (t) => {
  const target = (
    <div role="tab" tabindex="0" aria-label="">
      <span aria-hidden="true">*</span>
    </div>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    failed(R131, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails a tab whose only image has an empty alternative", async (t) => {
  const target = (
    <button role="tab" aria-selected="true">
      <img src="settings.svg" alt="" />
    </button>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    failed(R131, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails an icon-only tab whose graphic is aria-hidden and that has no other name", async (t) => {
  const target = (
    <button role="tab" aria-selected="true">
      <svg aria-hidden="true" viewBox="0 0 10 10">
        <circle cx="5" cy="5" r="4" />
      </svg>
    </button>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    failed(R131, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() fails an empty tab whose aria-labelledby does not resolve", async (t) => {
  const target = (
    <button role="tab" aria-selected="true" aria-labelledby="missing"></button>
  );

  const document = h.document([<div role="tablist">{target}</div>]);

  t.deepEqual(await evaluate(R131, { document }), [
    failed(R131, target, { 1: Outcomes.HasNoName }),
  ]);
});

test("evaluate() is inapplicable to a tab inside a hidden tablist", async (t) => {
  const document = h.document([
    <div role="tablist" hidden>
      <div role="tab" tabindex="0"></div>
    </div>,
  ]);

  t.deepEqual(await evaluate(R131, { document }), [inapplicable(R131)]);
});
