import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R136, { Outcomes } from "../../src/sia-r136/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { failed, inapplicable, passed } from "../common/outcome.ts";

test("evaluate() passes a progressbar with an aria-label", async (t) => {
  const target = <div role="progressbar" aria-label="Upload"></div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R136, { document }), [
    passed(R136, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() fails a progressbar whose only text is its content", async (t) => {
  const target = <div role="progressbar">Uploading</div>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R136, { document }), [
    failed(R136, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() passes a <progress> named by a <label for>", async (t) => {
  const target = <progress id="p"></progress>;

  const document = h.document([<label for="p">Upload</label>, target]);

  t.deepEqual(await evaluate(R136, { document }), [
    passed(R136, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() passes a <progress> with an aria-label", async (t) => {
  const target = <progress aria-label="Upload"></progress>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R136, { document }), [
    passed(R136, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() passes a <progress> with a title", async (t) => {
  const target = <progress title="Upload"></progress>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R136, { document }), [
    passed(R136, target, {
      1: Outcomes.HasName,
    }),
  ]);
});

test("evaluate() fails a <progress> with no name", async (t) => {
  const target = <progress></progress>;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R136, { document }), [
    failed(R136, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() fails a <progress> with adjacent text but no association", async (t) => {
  const target = <progress value="30" max="100"></progress>;

  const document = h.document([<span>Upload</span>, target]);

  t.deepEqual(await evaluate(R136, { document }), [
    failed(R136, target, {
      1: Outcomes.HasNoName,
    }),
  ]);
});

test("evaluate() is inapplicable to a meter", async (t) => {
  const document = h.document([
    <div role="meter"></div>,
    <meter value="0.5"></meter>,
  ]);

  t.deepEqual(await evaluate(R136, { document }), [inapplicable(R136)]);
});

test("evaluate() is inapplicable to a hidden progressbar", async (t) => {
  const document = h.document([<div role="progressbar" hidden></div>]);

  t.deepEqual(await evaluate(R136, { document }), [inapplicable(R136)]);
});
