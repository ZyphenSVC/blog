// Tiny teaching fields for y² = x³ + 2x + 2. None divides 4·2³ + 27·2² = 140.
export const fields = [11, 17, 19, 23] as const;
export type Field = (typeof fields)[number];
export type Affine = { x: number; y: number };
export type Point = Affine | null; // null denotes the point at infinity.

export function mod(n: number, p: Field) {
  return ((n % p) + p) % p;
}

export function affinePoints(p: Field) {
  const points: Affine[] = [];
  for (let x = 0; x < p; x++) {
    for (let y = 0; y < p; y++) {
      if (mod(y * y - x ** 3 - 2 * x - 2, p) === 0) points.push({ x, y });
    }
  }
  return points;
}

export function pointText(point: Point) {
  return point ? `(${point.x}, ${point.y})` : "∞";
}

export function negate(point: Point, p: Field): Point {
  return point && { x: point.x, y: mod(-point.y, p) };
}

function inverse(value: number, p: Field) {
  for (let i = 1; i < p; i++) {
    if (mod(i * value, p) === 1) return i;
  }
  throw new Error("Division by zero in the field");
}

type Addition =
  | { kind: "identity"; result: Point }
  | { kind: "vertical"; result: null }
  | { kind: "double" | "chord"; result: Affine; rise: number; run: number; reciprocal: number; slope: number };

export function add(P: Point, Q: Point, p: Field): Addition {
  if (!P || !Q) return { kind: "identity", result: P ?? Q };
  if (P.x === Q.x && mod(P.y + Q.y, p) === 0) return { kind: "vertical", result: null };
  const doubling = P.x === Q.x;
  const rise = mod(doubling ? 3 * P.x ** 2 + 2 : Q.y - P.y, p);
  const run = mod(doubling ? 2 * P.y : Q.x - P.x, p);
  const reciprocal = inverse(run, p);
  const slope = mod(rise * reciprocal, p);
  const x = mod(slope ** 2 - P.x - Q.x, p);
  const y = mod(slope * (P.x - x) - P.y, p);
  return { kind: doubling ? "double" : "chord", result: { x, y }, rise, run, reciprocal, slope };
}

// One full cycle, indexed by k, starting with 0P. The next step would be ∞ again.
export function cycle(P: Point, p: Field) {
  const points: Point[] = [null];
  for (let current = P; current; current = add(current, P, p).result) {
    points.push(current);
  }
  return points;
}
