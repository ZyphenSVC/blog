export type Street = { a: number; b: number; meters: number };
export type Step = { from: number; to: number; id: number };
type Arc = Step & { cost: number };
export type RouteMode = "Loop" | "Shortest path";

function shortest(arcs: Arc[], size: number, start: number, end: number) {
  const distance = Array<number>(size).fill(Infinity);
  const previous: (Arc | undefined)[] = [];
  const visited = new Set<number>();
  distance[start] = 0;

  // Finish Dijkstra even after reaching the destination. The second pass
  // needs distances to every reachable vertex as its potential function.
  for (;;) {
    let u = -1;
    for (let i = 0; i < size; i++) {
      if (!visited.has(i) && distance[i] < (u < 0 ? Infinity : distance[u])) u = i;
    }
    if (u < 0) break;
    visited.add(u);
    for (const arc of arcs) {
      if (arc.from !== u) continue;
      const candidate = distance[u] + arc.cost;
      if (candidate < distance[arc.to]) {
        distance[arc.to] = candidate;
        previous[arc.to] = arc;
      }
    }
  }

  const path: Arc[] = [];
  for (let arc = previous[end]; arc; arc = previous[arc.from]) path.push(arc);
  return { path: path.reverse(), distance };
}

// Walk each selected undirected edge once, splicing closed walks (Hierholzer).
function circuit(selected: Map<number, Step>, start: number): Step[] {
  const stack: Step[] = [];
  const walk: Step[] = [];
  let current = start;
  while (stack.length || selected.size) {
    const edge = [...selected.values()].find(e => e.from === current || e.to === current);
    if (edge) {
      selected.delete(edge.id);
      const to = current === edge.from ? edge.to : edge.from;
      stack.push({ from: current, to, id: edge.id });
      current = to;
    } else {
      const last = stack.pop();
      if (!last) throw new Error("Disconnected circuit");
      walk.push(last);
      current = last.from;
    }
  }
  return walk.reverse();
}

export function planRoute(streets: Street[], start: number, end: number, mode: RouteMode, blocked: number[] = []) {
  const arcs: Arc[] = [];
  let size = Math.max(start, end) + 1;
  streets.forEach(({ a, b, meters }, id) => {
    if (blocked.includes(id)) return;
    size = Math.max(size, a + 1, b + 1);
    arcs.push({ from: a, to: b, cost: meters, id }, { from: b, to: a, cost: meters, id });
  });
  const { path, distance } = shortest(arcs, size, start, end);
  if (!path.length) return [];
  if (mode === "Shortest path") return path.map(({ from, to, id }) => ({ from, to, id }));

  // Find a minimum-length pair of edge-disjoint paths. A used street can
  // only be traversed backwards to cancel it (zero reduced cost). This lets
  // the second pass revise the first path even if a greedy return gets stuck.
  const selected = new Map<number, Step>(path.map(e => [e.id, e]));
  const residual: Arc[] = [];
  for (const arc of arcs) {
    if (!Number.isFinite(distance[arc.from])) continue;
    const used = selected.get(arc.id);
    if (used?.from === arc.from) continue;
    const cost = used ? 0 : arc.cost + distance[arc.from] - distance[arc.to];
    residual.push({ ...arc, cost });
  }
  const second = shortest(residual, size, start, end).path;
  if (!second.length) return [];
  for (const edge of second) {
    if (!selected.delete(edge.id)) selected.set(edge.id, edge);
  }
  return circuit(selected, start);
}

export function compareWalks(streets: Street[], a: number, b: number, blocked: number[]) {
  const path = planRoute(streets, a, b, "Shortest path", blocked);
  const loop = planRoute(streets, a, b, "Loop", blocked);
  const length = (steps: Step[]) => steps.reduce((sum, edge) => sum + streets[edge.id].meters, 0);
  const turn = loop.findIndex(edge => edge.to === b) + 1;
  const oneWay = length(path);
  const circuit = length(loop);
  const outbound = length(loop.slice(0, turn));
  return { path, loop, oneWay, circuit, outbound, extra: loop.length ? circuit - 2 * oneWay : null };
}
