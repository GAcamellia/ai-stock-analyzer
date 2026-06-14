export function sentimentLabel(value: number, positiveCutoff = 0.2): string {
  if (value > positiveCutoff) {
    return "Positive";
  }

  if (value < 0) {
    return "Negative";
  }

  return "Neutral";
}

export function riskLabel(volatility: number, maxDrawdown: number): string {
  if (volatility > 0.3 || Math.abs(maxDrawdown) > 0.3) {
    return "Elevated Risk";
  }

  return "Moderate Risk";
}
