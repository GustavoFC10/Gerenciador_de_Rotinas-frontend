export function isNotEmpty(value: string) {
  return value.trim().length > 0;
}

export function isPositiveNumber(value: number) {
  return Number.isFinite(value) && value >= 0;
}
