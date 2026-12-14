export type BillingDetails = { email?: string; firstName: string; lastName: string; addressLine1: string; city: string; countryCode: string; postalCode: string };
export type CreditPackage = { id: string; name: string; credits: number; monthlyCents: number };
export type PackageTier = { id: string; name: string; credits: number; cents: number };
/** GET /payments/custom-package: the customer picks credits, the price follows the package steps */
export type CustomPackage = { minCredits: number; maxCredits: number; stepCredits: number; defaultCredits: number; baseCentsPerCredit: number; tiers: PackageTier[] };
/** One video price rule: credits per second, billed in whole steps, with a minimum per video */
export type VideoPriceRule = { creditsPerSecond: number; stepSeconds: number; minCredits: number };
export type VideoQualityPrice = VideoPriceRule & { id: string; title: string; resolution: string };
/** GET /generation/pricing */
export type CreditRates = { imageCredits: number; videoCreditsPerSecond: Record<string, number>; video: VideoQualityPrice[] };
