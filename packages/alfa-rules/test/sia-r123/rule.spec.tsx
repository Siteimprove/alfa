import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R123, { Outcomes } from "../../src/sia-r123/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { cantTell, failed, inapplicable, passed } from "../common/outcome.ts";

test("evaluate() fails a looping autoplay video without controls", async (t) => {
  const target = <video autoplay loop src="foo.mp4" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [
    failed(R123, target, { 1: Outcomes.CannotBePaused }),
  ]);
});

test("evaluate() fails a muted looping autoplay video without controls", async (t) => {
  const target = <video autoplay loop muted src="foo.mp4" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [
    failed(R123, target, { 1: Outcomes.CannotBePaused }),
  ]);
});

test("evaluate() passes a looping autoplay video with controls", async (t) => {
  const target = <video autoplay loop controls src="foo.mp4" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [
    passed(R123, target, { 1: Outcomes.HasPauseMechanism }),
  ]);
});

test("evaluate() passes an autoplay video with controls that does not loop", async (t) => {
  const target = <video autoplay controls src="foo.mp4" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [
    passed(R123, target, { 1: Outcomes.HasPauseMechanism }),
  ]);
});

test("evaluate() can't tell for an autoplay video without controls that does not loop", async (t) => {
  const target = <video autoplay src="foo.mp4" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [cantTell(R123, target)]);
});

test("evaluate() is inapplicable to a video without autoplay", async (t) => {
  const document = h.document([<video loop src="foo.mp4" />]);

  t.deepEqual(await evaluate(R123, { document }), [inapplicable(R123)]);
});

test("evaluate() leaves <marquee> and <blink> to SIA-R70", async (t) => {
  const document = h.document([
    <marquee>Breaking news</marquee>,
    <blink>Look here</blink>,
  ]);

  t.deepEqual(await evaluate(R123, { document }), [inapplicable(R123)]);
});

test("evaluate() passes a muted looping autoplay video with controls", async (t) => {
  const target = (
    <video autoplay loop muted controls src="/media/ambient.mp4" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [
    passed(R123, target, { 1: Outcomes.HasPauseMechanism }),
  ]);
});

test("evaluate() can't tell for a muted autoplay video without controls or loop, whatever its length", async (t) => {
  // The spec lists a four-second clip as Passed and a six-second clip as
  // Failed, and says both are likely to be reported for review: the length
  // cannot be read from markup, so the rule can only ask.
  const target = (
    <video autoplay muted src="/media/this_video_is_four_seconds_long.mp4" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [cantTell(R123, target)]);
});

test("evaluate() is inapplicable to a video with controls but no autoplay", async (t) => {
  const document = h.document([<video controls src="/media/talk.mp4" />]);

  t.deepEqual(await evaluate(R123, { document }), [inapplicable(R123)]);
});
