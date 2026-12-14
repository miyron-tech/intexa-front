import {
  Camera,
  Image,
  UserRound,
  Film,
  PackageOpen,
  ShoppingBag,
  Sun,
  Clapperboard,
  Replace,
  Captions,
  Type,
  Smartphone,
  Megaphone,
  Presentation,
} from "lucide-react";
import type { ServiceDefinition, ServiceId } from "./generation-types";
export type StudioSection = "images" | "video" | "content";
export const sectionFor = (id: string): StudioSection =>
  id === "content_optimization"
    ? "content"
    : ["video_ad", "character_swap"].includes(id)
      ? "video"
      : "images";
export const sectionTitle = {
  images: "Image generation",
  video: "Video generation",
  content: "Content optimization",
};
export const modeStyle: Record<
  string,
  { icon: typeof Camera; color: string; tint: string; title: string }
> = {
  marketplace_card: {
    icon: Image,
    color: "#7b66ab",
    tint: "#eee8f7",
    title: "Listing cards",
  },
  product_shot: {
    icon: Camera,
    color: "#aa6e3e",
    tint: "#f6eadb",
    title: "Product photography",
  },
  avatar: {
    icon: UserRound,
    color: "#558c79",
    tint: "#e2efe7",
    title: "Portraits & avatars",
  },
  text_to_image: {
    icon: Type,
    color: "#5f6f2a",
    tint: "#eef2dc",
    title: "Text to image",
  },
  social_cover: {
    icon: Smartphone,
    color: "#a5576f",
    tint: "#f6e4ea",
    title: "Social covers",
  },
  ad_creative: {
    icon: Megaphone,
    color: "#b0602f",
    tint: "#f8e8da",
    title: "Ad creatives",
  },
  presentation_visual: {
    icon: Presentation,
    color: "#4f6f9e",
    tint: "#e4ecf7",
    title: "Presentation visuals",
  },
  custom: {
    icon: Film,
    color: "#7865b3",
    tint: "#ede7fa",
    title: "Video from scratch",
  },
  product_demo: {
    icon: ShoppingBag,
    color: "#b47c36",
    tint: "#f7eddb",
    title: "Product demo",
  },
  unboxing: {
    icon: PackageOpen,
    color: "#ad6958",
    tint: "#f7e6df",
    title: "Unboxing",
  },
  lifestyle: {
    icon: Sun,
    color: "#508f88",
    tint: "#dff0eb",
    title: "Lifestyle scene",
  },
  atmosphere: {
    icon: Clapperboard,
    color: "#637eaa",
    tint: "#e6edf8",
    title: "Atmospheric b-roll",
  },
  character_swap: {
    icon: Replace,
    color: "#a26796",
    tint: "#f3e5f0",
    title: "Replace character",
  },
  tiktok: {
    icon: Captions,
    color: "#477b82",
    tint: "#e0eef0",
    title: "TikTok description",
  },
};
export function studioModes(
  services: ServiceDefinition[],
  section: StudioSection,
) {
  if (section === "video")
    return [
      ...(services.find((s) => s.id === "video_ad")?.presets ?? []).map(
        (p) => ({
          id: `video_ad:${p.id}`,
          service: "video_ad" as ServiceId,
          preset: p.id,
          ...(modeStyle[p.id] ?? modeStyle.custom),
          title: p.id === "custom" ? "Video from scratch" : p.title,
        }),
      ),
    ];
  const order = ["marketplace_card", "product_shot", "avatar", "text_to_image", "social_cover", "ad_creative", "presentation_visual"];
  const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
  return services
    .filter((s) => sectionFor(s.id) === section)
    .sort((a, b) => rank(a.id) - rank(b.id))
    .map((s) => ({
      id: s.id,
      service: s.id,
      preset: s.presets[0]?.id ?? "",
      ...(modeStyle[s.id] ?? modeStyle.tiktok),
    }));
}
