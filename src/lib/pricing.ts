// Prices as the backend computes them. The server always re-quotes, the browser only shows the same numbers.
import type { CustomPackage, PackageTier, VideoPriceRule } from "./billing-types";

export const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const credits = (value: number) => `${value.toLocaleString("en-US")} credit${value === 1 ? "" : "s"}`;

/** Custom credits: from each package size on, that package's price per credit; below it the base price */
export function customPriceCents(amount: number, custom: Pick<CustomPackage, "tiers" | "baseCentsPerCredit">): number {
  const tier = [...custom.tiers].sort((a, b) => b.credits - a.credits).find(item => amount >= item.credits);
  return tier ? Math.round((amount * tier.cents) / tier.credits) : amount * custom.baseCentsPerCredit;
}

/** Which price step a custom amount falls into, for the note under the price */
export function customTier(amount: number, tiers: PackageTier[]): PackageTier | undefined {
  return [...tiers].sort((a, b) => b.credits - a.credits).find(item => amount >= item.credits);
}

export function billedSeconds(seconds: number, rule: VideoPriceRule) {
  return Math.ceil(seconds / rule.stepSeconds) * rule.stepSeconds;
}
export function videoCredits(seconds: number, rule: VideoPriceRule) {
  return Math.max(rule.minCredits, rule.creditsPerSecond * billedSeconds(seconds, rule));
}

/** The one price rule, word for word on the home page and next to the length slider */
export function videoRuleText(rule: VideoPriceRule & { title?: string }) {
  return `${rule.creditsPerSecond} credits per second, rounded up to ${rule.stepSeconds}-second steps, minimum ${rule.minCredits} credits`;
}
