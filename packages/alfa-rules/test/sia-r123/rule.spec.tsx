import { Outcome } from "@siteimprove/alfa-act";
import { h, Namespace, type Element } from "@siteimprove/alfa-dom";
import { None, Option } from "@siteimprove/alfa-option";
import { test } from "@siteimprove/alfa-test";
import type { Page } from "@siteimprove/alfa-web";

import R123, { Outcomes } from "../../src/sia-r123/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { oracle } from "../common/oracle.ts";
import { cantTell, failed, inapplicable, passed } from "../common/outcome.ts";

test("evaluate() asks for review for a looping autoplay video without controls", async (t) => {
  const target = <video autoplay loop src="foo.mp4" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [cantTell(R123, target)]);
});

test("evaluate() asks for review for a muted looping autoplay video without controls", async (t) => {
  const target = <video autoplay loop muted src="foo.mp4" />;

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [cantTell(R123, target)]);
});

test("evaluate() asks for review for a video with a custom pause button", async (t) => {
  const target = <video id="clip" autoplay loop muted src="foo.mp4" />;

  const document = h.document([
    target,
    <button onclick="document.getElementById('clip').pause()">
      Pause video
    </button>,
  ]);

  // Alfa does not execute the handler, so its presence cannot prove the control works.
  t.deepEqual(await evaluate(R123, { document }), [cantTell(R123, target)]);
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

test("evaluate() passes a custom pause control after manual confirmation", async (t) => {
  const target = <video id="clip" autoplay loop muted src="foo.mp4" />;

  const control = <button>Pause video</button>;
  const document = h.document([target, control]);

  t.deepEqual(
    await evaluate(
      R123,
      { document },
      oracle({
        "does-video-require-pause-stop-hide": true,
        "video-pause-control": Option.of(control),
      }),
    ),
    [
      passed(
        R123,
        target,
        { 1: Outcomes.MeetsPauseStopHideRequirement },
        Outcome.Mode.SemiAuto,
      ),
    ],
  );
});

test("evaluate() fails only after review confirms a required pause mechanism is missing", async (t) => {
  const target = <video autoplay loop muted src="foo.mp4" />;

  const document = h.document([
    target,
    <p>Read this while the video plays.</p>,
  ]);

  t.deepEqual(
    await evaluate(
      R123,
      { document },
      oracle({
        "does-video-require-pause-stop-hide": true,
        "video-pause-control": None,
      }),
    ),
    [
      failed(
        R123,
        target,
        { 1: Outcomes.CannotBePaused },
        Outcome.Mode.SemiAuto,
      ),
    ],
  );
});

test("evaluate() asks for review when a script is intended to stop playback", async (t) => {
  const target = (
    <video autoplay loop muted src="foo.mp4" onloadeddata="this.pause()" />
  );

  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [cantTell(R123, target)]);
});

test("evaluate() passes a non-looping video after confirmation", async (t) => {
  const target = <video autoplay muted src="short.mp4" />;
  const document = h.document([target, <p>Other content</p>]);

  t.deepEqual(
    await evaluate(
      R123,
      { document },
      oracle({ "does-video-require-pause-stop-hide": false }),
    ),
    [
      passed(
        R123,
        target,
        { 1: Outcomes.DoesNotRequirePauseMechanism },
        Outcome.Mode.SemiAuto,
      ),
    ],
  );
});

test("evaluate() fails a non-looping video after confirmation", async (t) => {
  const target = <video autoplay muted src="long.mp4" />;
  const document = h.document([target, <p>Other content</p>]);

  t.deepEqual(
    await evaluate(
      R123,
      { document },
      oracle({
        "does-video-require-pause-stop-hide": true,
        "video-pause-control": None,
      }),
    ),
    [
      failed(
        R123,
        target,
        { 1: Outcomes.CannotBePaused },
        Outcome.Mode.SemiAuto,
      ),
    ],
  );
});

test("evaluate() recognises the presence of boolean autoplay and controls attributes", async (t) => {
  const target = <video autoplay="false" controls="false" src="foo.mp4" />;
  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [
    passed(R123, target, { 1: Outcomes.HasPauseMechanism }),
  ]);
});

test("evaluate() is inapplicable to video elements outside the HTML namespace", async (t) => {
  const target = h.element("video", { autoplay: "" }, [], [], Namespace.SVG);
  const document = h.document([target]);

  t.deepEqual(await evaluate(R123, { document }), [inapplicable(R123)]);
});

test("evaluate() asks for the control only after confirming one is required", async (t) => {
  const target = <video autoplay loop src="long.mp4" />;
  const document = h.document([target]);
  const questions: string[] = [];
  const answer = oracle<Page, Element, Element>({
    "does-video-require-pause-stop-hide": true,
  });

  t.deepEqual(
    await evaluate(R123, { document }, (rule, question) => {
      questions.push(question.uri);
      return answer(rule, question);
    }),
    [cantTell(R123, target, undefined, Outcome.Mode.SemiAuto)],
  );
  t.deepEqual(questions, [
    "does-video-require-pause-stop-hide",
    "video-pause-control",
  ]);
});

test("evaluate() never asks for a control when one is not required", async (t) => {
  const target = <video autoplay src="short.mp4" />;
  const document = h.document([target]);
  const questions: string[] = [];
  const answer = oracle<Page, Element, Element>({
    "does-video-require-pause-stop-hide": false,
  });

  t.deepEqual(
    await evaluate(R123, { document }, (rule, question) => {
      questions.push(question.uri);
      return answer(rule, question);
    }),
    [
      passed(
        R123,
        target,
        { 1: Outcomes.DoesNotRequirePauseMechanism },
        Outcome.Mode.SemiAuto,
      ),
    ],
  );
  t.deepEqual(questions, ["does-video-require-pause-stop-hide"]);
});

test("evaluate() does not use a selected control without the first answer", async (t) => {
  const target = <video autoplay loop src="long.mp4" />;
  const control = <button>Pause video</button>;
  const document = h.document([target, control]);

  t.deepEqual(
    await evaluate(
      R123,
      { document },
      oracle({ "video-pause-control": Option.of(control) }),
    ),
    [cantTell(R123, target)],
  );
});
