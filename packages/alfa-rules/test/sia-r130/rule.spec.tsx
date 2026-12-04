import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R130, { Outcomes } from "../../src/sia-r130/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { cantTell, failed, inapplicable, passed } from "../common/outcome.ts";

const headingLike = h.sheet([
  h.rule.style(".title", { fontWeight: "bold", fontSize: "1.5em" }),
]);

const body =
  "This is the body text that follows, long enough to be read as a paragraph.";

test("evaluate() fails a short bold, larger paragraph followed by a long paragraph", async (t) => {
  const target = <p class="title">Our mission</p>;

  const document = h.document([target, <p>{body}</p>], [headingLike]);

  t.deepEqual(await evaluate(R130, { document }), [
    failed(R130, target, {
      1: Outcomes.IsStyledAsHeading,
    }),
  ]);
});

test("evaluate() can't tell for a heading-like paragraph inside a <blockquote>", async (t) => {
  const target = <p class="title">Our mission</p>;

  const document = h.document(
    [
      <blockquote>
        {target}
        <p>{body}</p>
      </blockquote>,
    ],
    [headingLike],
  );

  t.deepEqual(await evaluate(R130, { document }), [cantTell(R130, target)]);
});

test("evaluate() can't tell when the previous paragraph is styled the same way", async (t) => {
  const previous = <p class="title">Quarterly results</p>;
  const target = <p class="title">Our mission</p>;

  const document = h.document([previous, target, <p>{body}</p>], [headingLike]);

  t.deepEqual(await evaluate(R130, { document }), [
    passed(R130, previous, {
      1: Outcomes.IsNotStyledAsHeading,
    }),
    cantTell(R130, target),
  ]);
});

test("evaluate() can't tell for a heading-like paragraph that is not much shorter than the next", async (t) => {
  const target = <p class="title">Our mission is to help everyone</p>;

  const document = h.document(
    [target, <p>A short paragraph follows it here</p>],
    [headingLike],
  );

  t.deepEqual(await evaluate(R130, { document }), [cantTell(R130, target)]);
});

test("evaluate() passes a plain paragraph followed by a paragraph", async (t) => {
  const target = <p>Our mission</p>;

  const document = h.document([target, <p>{body}</p>]);

  t.deepEqual(await evaluate(R130, { document }), [
    passed(R130, target, {
      1: Outcomes.IsNotStyledAsHeading,
    }),
  ]);
});

test("evaluate() passes a heading-like paragraph longer than the next paragraph", async (t) => {
  const target = <p class="title">{body}</p>;

  const document = h.document([target, <p>Short</p>], [headingLike]);

  t.deepEqual(await evaluate(R130, { document }), [
    passed(R130, target, {
      1: Outcomes.IsNotStyledAsHeading,
    }),
  ]);
});

test("evaluate() fails a paragraph whose single child carries the heading style", async (t) => {
  const target = (
    <p>
      <strong>Our mission</strong>
    </p>
  );

  const document = h.document(
    [target, <p>{body}</p>],
    [h.sheet([h.rule.style("strong", { fontSize: "1.5em" })])],
  );

  t.deepEqual(await evaluate(R130, { document }), [
    failed(R130, target, {
      1: Outcomes.IsStyledAsHeading,
    }),
  ]);
});

test("evaluate() is inapplicable to a paragraph with two sentences", async (t) => {
  const document = h.document(
    [<p class="title">We help. We care.</p>, <p>{body}</p>],
    [headingLike],
  );

  t.deepEqual(await evaluate(R130, { document }), [inapplicable(R130)]);
});

test("evaluate() is inapplicable to a paragraph with no following paragraph", async (t) => {
  const document = h.document(
    [<p class="title">Our mission</p>, <div>{body}</div>],
    [headingLike],
  );

  t.deepEqual(await evaluate(R130, { document }), [inapplicable(R130)]);
});

test("evaluate() is inapplicable to a paragraph with a heading role", async (t) => {
  const document = h.document(
    [
      <p class="title" role="heading" aria-level="2">
        Our mission
      </p>,
      <p>{body}</p>,
    ],
    [headingLike],
  );

  t.deepEqual(await evaluate(R130, { document }), [inapplicable(R130)]);
});

test("evaluate() is inapplicable to a hidden paragraph", async (t) => {
  const document = h.document(
    [
      <p class="title" hidden>
        Our mission
      </p>,
      <p>{body}</p>,
    ],
    [headingLike],
  );

  t.deepEqual(await evaluate(R130, { document }), [inapplicable(R130)]);
});

test("evaluate() passes a short bold paragraph at body size followed by a long paragraph", async (t) => {
  // Bold alone never fails (A11Y-12696).
  const target = (
    <p>
      <b>Returns</b>
    </p>
  );

  const document = h.document([target, <p>{body}</p>]);

  t.deepEqual(await evaluate(R130, { document }), [
    passed(R130, target, {
      1: Outcomes.IsNotStyledAsHeading,
    }),
  ]);
});

test("evaluate() is inapplicable to a bold label followed by a list", async (t) => {
  const document = h.document([
    <p>
      <b>In the box</b>
    </p>,
    <ul>
      <li>Speaker</li>
      <li>Cable</li>
    </ul>,
    <p>{body}</p>,
  ]);

  t.deepEqual(await evaluate(R130, { document }), [inapplicable(R130)]);
});

test("evaluate() fails a heading-like paragraph after a long paragraph in the same styling", async (t) => {
  const previous = <p class="title">{body}</p>;
  const target = <p class="title">Our mission</p>;

  const document = h.document([previous, target, <p>{body}</p>], [headingLike]);

  t.deepEqual(await evaluate(R130, { document }), [
    passed(R130, previous, {
      1: Outcomes.IsNotStyledAsHeading,
    }),
    failed(R130, target, {
      1: Outcomes.IsStyledAsHeading,
    }),
  ]);
});

test("evaluate() compares against the nearest preceding paragraph, not the first on the page", async (t) => {
  const title = <p class="title">Page title</p>;
  const between = <p>{body}</p>;
  const target = <p class="title">Our mission</p>;

  const document = h.document(
    [title, between, target, <p>{body}</p>],
    [headingLike],
  );

  t.deepEqual(await evaluate(R130, { document }), [
    failed(R130, title, {
      1: Outcomes.IsStyledAsHeading,
    }),
    passed(R130, between, {
      1: Outcomes.IsNotStyledAsHeading,
    }),
    failed(R130, target, {
      1: Outcomes.IsStyledAsHeading,
    }),
  ]);
});
