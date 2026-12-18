// Published balanced circuit, depth budget 3.
// https://murderkernel.com/research/ckks-inference/ (November 25, 2026)
export const scales = [30, 40, 50] as const;
export const offsets = [10, 18, 26, 34] as const;
export const comparisons = 32 * 5;
export type Scale = (typeof scales)[number];
export type Offset = (typeof offsets)[number];

export const benchmark = {
  30: { flips: { 10: 0, 18: 86, 26: 79, 34: 87 }, ordinaryMAE: 3.27e-4 },
  40: { flips: { 10: 0, 18: 0, 26: 74, 34: 82 }, ordinaryMAE: 6.71e-7 },
  50: { flips: { 10: 0, 18: 0, 26: 0, 34: 38 }, ordinaryMAE: 2.64e-9 },
} as const;

// Matched 256-score batches at 40 scale bits and depth budget 3.
export const circuitComparison = [
  { name: "Balanced", expression: "(z²)²", ordinary: 0, boundary: benchmark[40].flips[26], medianMs: 16.32 },
  { name: "Serial", expression: "((z²)z)z", ordinary: 0, boundary: 68, medianMs: 24.53 },
] as const;

export function flipRate(flips: number) {
  return Number((100 * flips / comparisons).toFixed(2)) + "%";
}
