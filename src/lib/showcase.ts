/**
 * Real results made in the intexa-ai.com workspace, shown on the home page under "MADE WITH INTEXA".
 *
 * Made on 2026-12-14 through the production workspace (account support+showcase@intexa-ai.com, free credits).
 * Each prompt is exactly what was typed; the product photos used as input were generated there too.
 * Only add results that were really generated here: they are labelled "Made with <mode>".
 * Portraits & avatars has no entries yet: add 3 when portraits can be generated.
 *
 * While the list has no videos, the home page keeps the stock clips and says so ("Illustrative stock footage"),
 * and while it has no images, the "Made with intexa-ai.com" gallery is not shown at all.
 */
export type ShowcaseMode =
  | "Listing cards"
  | "Product photography"
  | "Portraits & avatars"
  | "Text to image"
  | "Social covers"
  | "Ad creatives"
  | "Presentation visuals"
  | "Video";

export type ShowcaseItem = {
  kind: "image" | "video";
  mode: ShowcaseMode;
  /** Path under public/, e.g. "/media/showcase/listing-1.webp" or ".mp4" */
  src: string;
  /** Still frame for a video (required for videos: it is what loads first) */
  poster?: string;
  /** The prompt exactly as it was written in the workspace */
  prompt: string;
  /** What the picture shows, for screen readers */
  alt: string;
  width: number;
  height: number;
};

export const showcase: ShowcaseItem[] = [
  { kind: "image", mode: "Listing cards", src: "/media/showcase/listing-perfume.webp", prompt: "Amber perfume bottle on a soft peach-to-white gradient with sliced oranges and a few water droplets around it", alt: "Amber perfume bottle with sliced oranges on a peach gradient, headline “Fresh citrus” and a “New” badge", width: 1200, height: 1200 },
  { kind: "image", mode: "Text to image", src: "/media/showcase/t2i-orange.webp", prompt: "A glossy orange floating in deep space, wrapped in a flowing liquid-chrome ribbon that reflects distant nebulae, soft rim light, tiny droplets of juice suspended in zero gravity", alt: "Glossy orange floating in space, wrapped in a liquid-chrome ribbon", width: 819, height: 1024 },
  { kind: "image", mode: "Social covers", src: "/media/showcase/cover-runner.webp", prompt: "Unbranded neon-orange running shoes mid-stride on a rain-soaked city street at night, neon pink and blue reflections in the puddles, splash frozen in motion, plain shoes with no logos or stripes, signs without readable text", alt: "Vertical cover: neon-orange running shoes splashing through a rainy street at night", width: 576, height: 1024 },
  { kind: "image", mode: "Product photography", src: "/media/showcase/product-sneaker.webp", prompt: "White sneaker on a bold tangerine orange background, hard sunlight with a crisp graphic shadow, modern sneaker campaign style", alt: "White sneaker on a tangerine orange background with a hard graphic shadow", width: 819, height: 1024 },
  { kind: "image", mode: "Presentation visuals", src: "/media/showcase/slide-dunes.webp", prompt: "One continuous photograph of soft sand dunes under a pale blue sky, smooth gradients, gentle morning haze, premium and minimal, no split and no panels", alt: "Minimal sand dunes under a pale blue sky with space for a title", width: 1024, height: 576 },
  { kind: "image", mode: "Ad creatives", src: "/media/showcase/ad-sneaker-1.webp", prompt: "A white sneaker floating in space against a vivid orange backdrop, soft shadows, small paint splashes frozen in mid-air", alt: "Close-up of a white sneaker against an orange backdrop with white paint splashes", width: 819, height: 1024 },
  { kind: "image", mode: "Listing cards", src: "/media/showcase/listing-mug.webp", prompt: "Handmade speckled mug on a rustic oak table by a sunny window, steam rising, a linen napkin and a sprig of eucalyptus nearby", alt: "Speckled handmade mug on an oak table by a sunny window with a linen napkin and eucalyptus", width: 1200, height: 900 },
  { kind: "image", mode: "Social covers", src: "/media/showcase/cover-coffee.webp", prompt: "A steaming cup of coffee on a sunlit windowsill at dawn, warm light through sheer curtains, an open book and a croissant beside it, cosy slow-morning mood", alt: "Vertical cover: coffee cup, open book and croissant on a sunlit windowsill", width: 576, height: 1024 },
  { kind: "image", mode: "Text to image", src: "/media/showcase/t2i-island.webp", prompt: "A floating island city at golden hour, white stone towers and hanging gardens, waterfalls pouring off the edges into a sea of pink clouds, airships drifting between the islands", alt: "Floating island city with white towers and waterfalls above pink clouds", width: 1024, height: 576 },
  { kind: "image", mode: "Product photography", src: "/media/showcase/product-perfume.webp", prompt: "Amber perfume bottle on a travertine podium, soft golden backlight glowing through the glass, gentle reflections, luxury catalogue look", alt: "Amber perfume bottle on a travertine podium with golden backlight", width: 819, height: 1024 },
  { kind: "image", mode: "Ad creatives", src: "/media/showcase/ad-sneaker-2.webp", prompt: "A white sneaker floating in space against a vivid orange backdrop, soft shadows, small paint splashes frozen in mid-air", alt: "White sneaker floating over a deep orange backdrop with small paint splashes", width: 819, height: 1024 },
  { kind: "image", mode: "Text to image", src: "/media/showcase/t2i-moodboard.webp", prompt: "Moodboard for a summer citrus skincare brand: peach and lime tones, sunlight through frosted glass, sliced grapefruit, linen textures, water ripples and clean minimal unlabeled bottles, photos only, no text, no labels, no logos", alt: "Nine-photo moodboard in peach and lime tones: grapefruit, linen, frosted glass and glass bottles", width: 1024, height: 1024 },
  { kind: "image", mode: "Presentation visuals", src: "/media/showcase/slide-team.webp", prompt: "A diverse product team gathered around a large wooden table in a bright loft office, laptops and sticky notes, natural daylight, candid and energetic", alt: "Product team laughing around a wooden table with laptops and sticky notes in a loft office", width: 1024, height: 576 },
  { kind: "image", mode: "Listing cards", src: "/media/showcase/listing-sneaker.webp", prompt: "White leather sneaker on a pure white background, centred, soft natural contact shadow, crisp stitching detail for the main listing photo", alt: "White leather sneaker on a pure white background", width: 1200, height: 1200 },
  { kind: "image", mode: "Social covers", src: "/media/showcase/cover-travel.webp", prompt: "Travel essentials on crumpled white linen: a leather notebook, round sunglasses, a vintage film camera, a paper map and dried orange slices, soft morning light", alt: "Vertical cover: flat lay of a leather notebook, sunglasses, film camera, map and dried oranges on linen", width: 576, height: 1024 },
  { kind: "image", mode: "Product photography", src: "/media/showcase/product-mug.webp", prompt: "Speckled ceramic mug on white Carrara marble, morning window light with long soft shadows, a few coffee beans scattered nearby", alt: "Speckled ceramic mug on white marble in morning light with coffee beans", width: 1024, height: 1024 },
  { kind: "image", mode: "Presentation visuals", src: "/media/showcase/slide-growth.webp", prompt: "A small seed in dark soil growing into a tree made of glowing light, its branches forming an upward rising line, for a slide about growth", alt: "A seed in dark soil growing into a glowing tree of light", width: 1024, height: 576 },
  { kind: "image", mode: "Ad creatives", src: "/media/showcase/ad-sneaker-3.webp", prompt: "A white sneaker floating in space against a vivid orange backdrop, soft shadows, small paint splashes frozen in mid-air", alt: "White sneaker tilted mid-air on an orange backdrop with colourful paint splashes", width: 819, height: 1024 },
  { kind: "video", mode: "Video", src: "/media/showcase/video-forest.mp4", poster: "/media/showcase/video-forest.webp", prompt: "Slow aerial glide over a misty pine forest at sunrise, golden light breaking through the fog, no people", alt: "Aerial glide over a misty pine forest at sunrise", width: 960, height: 540 },
  { kind: "video", mode: "Video", src: "/media/showcase/video-sneaker.mp4", poster: "/media/showcase/video-sneaker.webp", prompt: "A slow, smooth 360° turn of the white sneaker on a clean light grey studio floor, soft reflections, premium sneaker commercial", alt: "A white sneaker turning slowly on a light grey studio floor", width: 960, height: 540 },
  { kind: "video", mode: "Video", src: "/media/showcase/video-mug.mp4", poster: "/media/showcase/video-mug.webp", prompt: "The speckled mug on a sunny kitchen table in the morning, steam rising, a hand reaches in and lifts it slowly", alt: "A hand lifts a steaming speckled mug from a sunny kitchen table", width: 960, height: 540 },
];

export const showcaseImages = showcase.filter(item => item.kind === "image");
export const showcaseVideos = showcase.filter(item => item.kind === "video" && item.poster);
/** Stock media is still on the page until real results replace it */
export const usesStockMedia = showcaseVideos.length === 0 || showcaseImages.length === 0;
export const caption = (item: ShowcaseItem) => `Made with ${item.mode} · Prompt: ${item.prompt}`;
