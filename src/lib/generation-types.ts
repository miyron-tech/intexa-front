// Types and constants without server-only: client components import these too

export type ServiceId =
  | "text_to_image" | "marketplace_card" | "product_shot" | "avatar" | "social_cover" | "ad_creative" | "presentation_visual"
  | "video_ad" | "character_swap" | "content_optimization";
export type JobStatus = "queued" | "running" | "succeeded" | "failed";

export interface Preset {
  id: string;
  title: string;
  description: string;
  /** The mode needs the product photo (video: Product demo, Unboxing) */
  requiresImage?: boolean;
  /** Starter prompts shown in the chat for this mode */
  suggestions?: string[];
}

export interface MarketplaceSpec {
  id: string;
  title: string;
  width: number;
  height: number;
  note: string;
}

export interface VideoModelOption {
  id: string;
  title: string;
  description: string;
  resolution: string;
  durations: number[];
  totalDurations?: number[];
  durationPrices?: Record<number,number>;
  /** One price rule: credits per second, billed in whole steps, with a minimum per video */
  creditsPerSecond: number;
  stepSeconds: number;
  minCredits: number;
}

export interface ServiceDefinition {
  id: ServiceId;
  title: string;
  description: string;
  kind: "image" | "video" | "text";
  inputImages: { min: number; max: number; label: string };
  presets: Preset[];
  maxOutputs: number;
  /** Ad creatives start at 2 variations for an A/B test */
  minOutputs?: number;
  creditsPerImage: number;
  suggestions?: string[];
  pricingVersion: string;
  marketplaces?: MarketplaceSpec[];
  videoModels?: VideoModelOption[];
  aspectRatios?: { id: string; title: string }[];
  requiresConsent?: boolean;
  voiceReferenceConfigured?: boolean;
  voiceReferenceReady?: boolean;
}

export interface JobOutput {
  index: number;
  mimeType: string;
  width: number | null;
  height: number | null;
  bytes: number;
}

export interface Job {
  id: string;
  service: ServiceId;
  preset: string;
  status: JobStatus;
  params: Record<string, unknown>;
  prompt: string | null;
  creditsReserved: number;
  creditsCharged: number;
  billingStatus: "legacy" | "reserved" | "charged" | "refunded";
  error: string | null;
  createdAt: string;
  finishedAt: string | null;
  outputs: JobOutput[];
}

export const STATUS_LABELS: Record<JobStatus, string> = {
  queued: "Queued",
  running: "Generating",
  succeeded: "Ready",
  failed: "Failed",
};
