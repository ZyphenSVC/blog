export const colors = ["Mint", "Apricot", "Violet"] as const;
export type Color = 0 | 1 | 2;
export type Edge = readonly [number, number];
export type Opening = { color: Color; salt: string };

export const wheel: Edge[] = [
  [0,1], [1,2], [2,3], [3,4], [4,5], [5,0],
  [0,6], [1,6], [2,6], [3,6], [4,6], [5,6],
];

export const valid: Color[] = [0,1,0,1,0,1,2];
export const conflict: Color[] = [2,1,0,1,0,1,2];

export const vertex = (i: number) => "ABCDEFG"[i];
export const edgeName = ([a,b]: Edge) => vertex(a) + "–" + vertex(b);
export const nextColor = (color: Color): Color => color === 0 ? 1 : color === 1 ? 2 : 0;

// Rejection sampling keeps the six permutations and twelve challenges uniform.
function randomIndex(length: number) {
  const byte = new Uint8Array(1);
  do { crypto.getRandomValues(byte); } while (byte[0] >= 256 - 256 % length);
  return byte[0] % length;
}

export function randomEdge() {
  return wheel[randomIndex(wheel.length)];
}

function hex(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function commitment(id: number, { color, salt }: Opening) {
  const message = new TextEncoder().encode(`zk-color-v1|${vertex(id)}|${color}|${salt}`);
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", message)));
}

export async function commitRound(coloring: Color[]) {
  const permutations: Color[][] = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]];
  const permutation = permutations[randomIndex(permutations.length)];
  const openings = coloring.map(color => ({
    color: permutation[color],
    salt: hex(crypto.getRandomValues(new Uint8Array(16))),
  }));
  const hashes = await Promise.all(openings.map((opening, id) => commitment(id, opening)));
  return { hashes, openings };
}

// The verifier gets the public hashes and only the two challenged openings.
export async function verifyEdge(hashes: string[], [a,b]: Edge, left: Opening, right: Opening) {
  const isEdge = wheel.some(([u, v]) => (a === u && b === v) || (a === v && b === u));
  const legalColors = [left, right].every(({ color }) => Number.isInteger(color) && color >= 0 && color < colors.length);
  const [digestA, digestB] = await Promise.all([commitment(a, left), commitment(b, right)]);
  const matchA = digestA === hashes[a];
  const matchB = digestB === hashes[b];
  const different = left.color !== right.color;
  return { matchA, matchB, different, accepted: isEdge && legalColors && matchA && matchB && different };
}

export function detectionChance(rounds: number) {
  return 1 - (1 - 1 / wheel.length) ** rounds;
}
