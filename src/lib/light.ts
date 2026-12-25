/** Column heights from 0 to 1, stepping down from left to right. The less of the bill is left, the further they fall. */
export function lightLevels(keptShare: number, count: number): number[] {
  const end = 0.36 + 0.56 * Math.min(Math.max(keptShare, 0), 1);
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    return Number((1 - (1 - end) * t * t * (3 - 2 * t)).toFixed(4));
  });
}

/** How much of today's bill is left after the changes. */
export const keptShare = (current: number, optimised: number) => (current > 0 ? optimised / current : 1);
