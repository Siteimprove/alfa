import { h } from "@siteimprove/alfa-dom";
import { test } from "@siteimprove/alfa-test";

import R128, { Outcomes } from "../../src/sia-r128/rule.ts";

import { evaluate } from "../common/evaluate.ts";
import { cantTell, failed, inapplicable } from "../common/outcome.ts";

test("evaluate() fails an <img ismap> inside a link", async (t) => {
  const target = <img ismap src="map.png" alt="Regions" />;

  const document = h.document([<a href="/where">{target}</a>]);

  t.deepEqual(await evaluate(R128, { document }), [
    failed(R128, target, {
      1: Outcomes.IsServerSideMap,
    }),
  ]);
});

test("evaluate() fails an <img ismap> nested deeper inside a link", async (t) => {
  const target = <img ismap src="map.png" alt="Regions" />;

  const document = h.document([
    <a href="/where">
      <span>{target}</span>
    </a>,
  ]);

  t.deepEqual(await evaluate(R128, { document }), [
    failed(R128, target, {
      1: Outcomes.IsServerSideMap,
    }),
  ]);
});

test("evaluate() is inapplicable to an <img ismap> outside a link", async (t) => {
  const document = h.document([<img ismap src="map.png" alt="Regions" />]);

  t.deepEqual(await evaluate(R128, { document }), [inapplicable(R128)]);
});

test("evaluate() is inapplicable to an <img ismap> inside an <a> without href", async (t) => {
  const document = h.document([
    <a>
      <img ismap src="map.png" alt="Regions" />
    </a>,
  ]);

  t.deepEqual(await evaluate(R128, { document }), [inapplicable(R128)]);
});

test("evaluate() is inapplicable to a hidden <img ismap>", async (t) => {
  const document = h.document([
    <a href="/where" hidden>
      <img ismap src="map.png" alt="Regions" />
    </a>,
  ]);

  t.deepEqual(await evaluate(R128, { document }), [inapplicable(R128)]);
});

test("evaluate() is inapplicable to a client-side image map", async (t) => {
  const document = h.document([
    <a href="/where">
      <img usemap="#m" src="map.png" alt="Regions" />
    </a>,
    <map name="m">
      <area shape="rect" coords="0,0,10,10" href="/north" alt="North" />
    </map>,
  ]);

  t.deepEqual(await evaluate(R128, { document }), [inapplicable(R128)]);
});

test("evaluate() can't tell for a server-side map with two or more other links beside it", async (t) => {
  const target = <img ismap src="map.png" alt="Regions" />;

  const document = h.document([
    <div>
      <a href="/where">{target}</a>
      <ul>
        <li>
          <a href="/north">North</a>
        </li>
        <li>
          <a href="/south">South</a>
        </li>
      </ul>
    </div>,
  ]);

  t.deepEqual(await evaluate(R128, { document }), [cantTell(R128, target)]);
});

test("evaluate() fails a server-side map with a single other link beside it", async (t) => {
  const target = <img ismap src="map.png" alt="Regions" />;

  const document = h.document([
    <div>
      <a href="/where">{target}</a>
      <a href="/help">Help</a>
    </div>,
  ]);

  t.deepEqual(await evaluate(R128, { document }), [
    failed(R128, target, {
      1: Outcomes.IsServerSideMap,
    }),
  ]);
});

test("evaluate() can't tell for a server-side map whose link has two sibling links in the same parent", async (t) => {
  const target = <img src="regions.png" ismap alt="Map of sales regions" />;

  const document = h.document([
    <nav>
      <a href="/regions">{target}</a>
      <a href="/regions/north">North</a>
      <a href="/regions/south">South</a>
    </nav>,
  ]);

  t.deepEqual(await evaluate(R128, { document }), [cantTell(R128, target)]);
});
