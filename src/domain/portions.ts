/** Portions: how many batches of a recipe are cooked (1, 1.5, 2...). */
export const DEFAULT_PORTIONS = 1

/** True when `value` can be used as a number of portions. Pure, no framework or browser access. */
export function isValidPortions(value: number): boolean {
  return Number.isFinite(value) && value > 0
}
