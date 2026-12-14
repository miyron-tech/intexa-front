/**
 * Real results made in the intexa-ai.com workspace, shown on the home page under "MADE WITH INTEXA".
 *
 * TODO before boarding: fill this list with your own generations (3 per image mode and 3 videos).
 * Put the files in public/media/showcase/ and copy the prompt exactly as it was typed in the workspace.
 * Only add results that were really generated here: they are labelled "Made with <mode>".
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
  // Example of an entry (keep it commented out until the file exists):
  // { kind: "image", mode: "Listing cards", src: "/media/showcase/listing-1.webp", prompt: "Wireless headphones on a white background, headline “Noise cancelling”, badge “New”", alt: "Black wireless headphones on a white listing card", width: 2000, height: 2000 },
];

export const showcaseImages = showcase.filter(item => item.kind === "image");
export const showcaseVideos = showcase.filter(item => item.kind === "video" && item.poster);
/** Stock media is still on the page until real results replace it */
export const usesStockMedia = showcaseVideos.length === 0 || showcaseImages.length === 0;
export const caption = (item: ShowcaseItem) => `Made with ${item.mode} · Prompt: ${item.prompt}`;
