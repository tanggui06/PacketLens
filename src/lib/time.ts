export function formatMs(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)} s`;
  }
  return `${value.toFixed(0)} ms`;
}

export function formatTimestamp(value: number): string {
  return `${formatMs(value)}`;
}
