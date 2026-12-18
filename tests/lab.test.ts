import assert from "node:assert/strict";
import test from "node:test";
import { benchmark, circuitComparison, comparisons, flipRate, offsets, scales } from "../lib/lab/benchmark";
import { add, affinePoints, cycle, fields, mod, negate, pointText, type Point } from "../lib/lab/curve";
import listings from "../lib/lab/listings.json";
import { compareWalks, planRoute } from "../lib/lab/routes";
import { evaluateRequest, roles, sessions, type RequestCase } from "../lib/lab/secureops";
import { textCell } from "../lib/lab/kernel";
import { streets, vertices } from "../public/maps/athens.json";
import {
  commitment, commitRound, conflict, detectionChance, nextColor, valid, verifyEdge, wheel, type Color,
} from "../lib/lab/coloring";

test("the matched circuit comparison uses the published 40-bit depth-3 measurements", () => {
  assert.deepEqual(circuitComparison.map(row => [row.name, row.ordinary, row.boundary, row.medianMs]), [
    ["Balanced", 0, 74, 16.32], ["Serial", 0, 68, 24.53],
  ]);
});

test("walk comparison accounts for closures, dead ends and disconnected endpoints", () => {
  const walk = compareWalks(streets, 22, 6, []);
  assert.deepEqual([walk.oneWay, walk.circuit, walk.outbound, walk.extra], [425, 864, 425, 14]);
  const detour = compareWalks(streets, 22, 6, [31]);
  assert.deepEqual([detour.oneWay, detour.circuit, detour.extra], [439, 1050, 172]);
  assert.equal(compareWalks(streets, 22, 4, []).extra, null);
  assert.equal(compareWalks(streets, 22, 4, [7]).extra, null);
});

test("SecureOps checks identity before the database and requires an explicit role grant", () => {
  const assignments: RequestCase["roles"][] = [[], ["Admin"], ["Auditor"], [...roles]];
  for (const session of sessions) {
    for (const route of ["Users", "Audit logs"] as const) {
      for (const assigned of assignments) {
        for (const offline of [true, false]) {
          const result = evaluateRequest({ session, route, roles: assigned, offline });
          const permitted = assigned.includes("Admin") || (route === "Audit logs" && assigned.includes("Auditor"));
          const code = session !== "Valid" ? 401 : offline ? 500 : permitted ? 200 : 403;
          assert.equal(parseInt(result.status), code);
          assert.equal(result.allowed, code === 200);
          assert.equal(result.steps[3].passed, result.allowed ? true : null);
          assert.equal(result.steps[1].passed, code === 401 ? null : !offline);
          if (code === 401 || code === 500) assert.equal(result.steps[2].passed, null);
        }
      }
    }
  }
});

test("VGA writes address the correct two bytes of each screen cell", () => {
  const first = textCell(0, 0, "H", "Aqua");
  assert.deepEqual(first, { index: 0, address: 0xb8000, character: 0x48, attribute: 0x0b, word: 0x0b48 });
  assert.equal(textCell(1, 0, "A", "White").address - first.address, 160);
  const end = textCell(24, 79, "!", "Gold");
  assert.equal(end.address, 0xb8f9e);
  assert.equal(end.word, 0x0e21);
  for (const [row, col] of [[-1, 0], [0, 80], [25, 0], [0, 0.5]]) {
    assert.throws(() => textCell(row, col, "A", "White"), RangeError);
  }
  assert.throws(() => textCell(0, 0, "AA", "White"), RangeError);
});

test("CKKS boundary slices match the published balanced, depth-3 table", () => {
  assert.equal(comparisons, 160);
  assert.deepEqual(scales.map(bits => offsets.map(k => benchmark[bits].flips[k])), [
    [0, 86, 79, 87], [0, 0, 74, 82], [0, 0, 0, 38],
  ]);
  assert.deepEqual(scales.map(bits => benchmark[bits].ordinaryMAE), [3.27e-4, 6.71e-7, 2.64e-9]);
  assert.equal(flipRate(74), "46.25%");
  assert.equal(flipRate(0), "0%");
  assert.equal(flipRate(38), "23.75%");
});

test("recorded source and Kuna results agree with each function on the displayed inputs", () => {
  const expected = {
    days: (n: number) => 7 * n,
    cap: (n: number) => Math.min(n, 100),
    even: (n: number) => Number(n % 2 === 0),
    total: (n: number) => Array.from({ length: n }, (_, i) => i).reduce((a, b) => a + b, 0),
  };
  let checks = 0;
  for (const name of Object.keys(listings) as (keyof typeof listings)[]) {
    const sample = listings[name];
    assert.deepEqual(sample.outputs, sample.inputs.map(expected[name]));
    for (const level of ["O0", "O2"] as const) {
      assert.ok(sample[level].kuna.includes(name + "("));
      assert.ok(sample[level].assembly.includes("ret"));
      assert.deepEqual(sample[level].outputs, sample.outputs);
      checks += sample.inputs.length;
    }
  }
  assert.equal(checks, 46);
});

test("known addition, doubling, tangent and vertical cases", () => {
  const P = { x: 6, y: 3 };
  const Q = { x: 13, y: 7 };
  assert.deepEqual(add(P, Q, 17).result, { x: 7, y: 11 });
  assert.deepEqual(add({ x: 5, y: 1 }, { x: 5, y: 1 }, 17).result, P);
  assert.equal(add(P, negate(P,17), 17).result, null);
  assert.deepEqual(add({ x: 14, y: 0 }, { x: 14, y: 0 }, 19), { kind: "vertical", result: null });
  assert.deepEqual(cycle(null, 17), [null]);
});

for (const p of fields) {
  test(`all points and multiples form a group modulo ${p}`, () => {
    const points: Point[] = [...affinePoints(p), null];
    assert.equal(points.length, { 11: 9, 17: 19, 19: 24, 23: 20 }[p]);
    const names = new Set(points.map(pointText));
    assert.equal(names.size, points.length);
    function sum(P: Point, Q: Point) { return add(P, Q, p).result; }
    for (const P of points) {
      if (P) assert.equal(mod(P.y ** 2 - P.x ** 3 - 2 * P.x - 2, p), 0);
      assert.deepEqual(sum(P, null), P);
      assert.deepEqual(sum(P, negate(P, p)), null);
      const orbit = cycle(P, p);
      assert.equal(points.length % orbit.length, 0);
      assert.equal(new Set(orbit.map(pointText)).size, orbit.length);
      assert.equal(orbit[0], null);
      for (let i = 0; i < orbit.length; i++) {
        assert.deepEqual(sum(orbit[i], P), orbit[(i + 1) % orbit.length]);
      }
      for (const Q of points) {
        const R = sum(P, Q);
        assert.ok(names.has(pointText(R)));
        assert.deepEqual(R, sum(Q, P));
        for (const S of points) assert.deepEqual(sum(R, S), sum(P, sum(Q, S)));
      }
    }
  });
}
test("Athens shortest paths agree with Floyd–Warshall and loops never reuse a block", () => {
  const distances = vertices.map((_, a) => vertices.map((_, b) => a === b ? 0 : Infinity));
  for (const { a, b, meters } of streets) distances[a][b] = distances[b][a] = meters;
  for (const k of vertices.keys()) {
    for (const row of distances) {
      for (const j of vertices.keys()) row[j] = Math.min(row[j], row[k] + distances[k][j]);
    }
  }
  const deadEnd = vertices.findIndex(v => v.name === "Thomas & Dougherty");
  for (const a of vertices.keys()) {
    for (const b of vertices.keys()) {
      if (a === b) continue;
      const path = planRoute(streets, a, b, "Shortest path");
      assert.equal(path.reduce((sum, e) => sum + streets[e.id].meters, 0), distances[a][b]);
      const loop = planRoute(streets, a, b, "Loop");
      assert.equal(loop.length === 0, a === deadEnd || b === deadEnd);
      for (const walk of [path, loop]) {
        if (!walk.length) continue;
        assert.equal(new Set(walk.map(e => e.id)).size, walk.length);
        let here = a;
        for (const { id, from, to } of walk) {
          assert.equal(from, here);
          const street = streets[id];
          assert.ok((from === street.a && to === street.b) || (from === street.b && to === street.a));
          here = to;
        }
        assert.ok(walk.some(edge => edge.to === b));
        assert.equal(here, walk === path ? b : a);
      }
    }
  }
});

test("closing a block reroutes the walk or disconnects a dead end", () => {
  for (const mode of ["Shortest path", "Loop"] as const) {
    assert.ok(planRoute(streets, 22, 6, mode).some(e => e.id === 31));
    const detour = planRoute(streets, 22, 6, mode, [31]);
    assert.ok(detour.length && detour.every(e => e.id !== 31));
    assert.deepEqual(planRoute(streets, 4, 6, mode, [7]), []);
  }
});

test("a loop can undo the shortest path's middle edge to make a return possible", () => {
  const diamond = [
    { a: 0, b: 1, meters: 1 }, { a: 1, b: 2, meters: 1 }, { a: 2, b: 3, meters: 1 },
    { a: 0, b: 2, meters: 3 }, { a: 1, b: 3, meters: 3 },
  ];
  assert.deepEqual(planRoute(diamond, 0, 3, "Shortest path").map(e => e.id), [0, 1, 2]);
  assert.deepEqual(planRoute(diamond, 0, 3, "Loop").map(e => e.id).sort(), [0, 2, 3, 4]);
});

test("each round has fresh salted commitments and only A–G fails for the conflict preset", async () => {
  for (const coloring of [valid, conflict]) {
    const { hashes, openings } = await commitRound(coloring);
    assert.notDeepEqual(hashes, (await commitRound(coloring)).hashes);
    assert.equal(new Set(openings.map(o => o.salt)).size, 7);
    for (const hash of hashes) assert.match(hash, /^[a-f0-9]{64}$/);
    for (const { salt } of openings) assert.match(salt, /^[a-f0-9]{32}$/);
    for (const [a, b] of wheel) {
      const verdict = await verifyEdge(hashes, [a, b], openings[a], openings[b]);
      assert.ok(verdict.matchA && verdict.matchB);
      assert.equal(verdict.accepted, !(coloring === conflict && a === 0 && b === 6));
    }
  }
  assert.ok(Math.abs(detectionChance(1) - 1 / 12) < 1e-12);
  assert.equal(detectionChance(12).toFixed(4), "0.6480");
});

test("the verifier rejects changed colors, salts, nonedges and invalid colors", async () => {
  const { hashes, openings } = await commitRound(valid);
  const [left, right] = openings;
  const changed = { ...left, color: nextColor(left.color) };
  assert.equal((await verifyEdge(hashes, [0, 1], changed, right)).matchA, false);
  assert.equal((await verifyEdge(hashes, [0, 1], { ...left, salt: right.salt }, right)).accepted, false);
  assert.equal((await verifyEdge(hashes, [0, 3], left, openings[3])).accepted, false);
  const illegal = { ...left, color: 3 as Color };
  hashes[0] = await commitment(0, illegal);
  assert.equal((await verifyEdge(hashes, [0, 1], illegal, right)).accepted, false);
});
