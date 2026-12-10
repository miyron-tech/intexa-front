import type { ServiceId } from './generation-types';
export const serviceVisuals: Record<ServiceId, { image: string; label: string; number: string; tagline: string }> = {
  content_optimization: { image: '/media/editorial/workspace-still-life.webp', label: 'Content optimization', number: '03', tagline: 'The right words for your next post.' },
  character_swap: { image: '/media/editorial/workspace-architecture.webp', label: 'Replace character', number: '05', tagline: 'A new character. The same performance.' },
  marketplace_card: { image: '/media/editorial/workspace-headphones.webp', label: 'Listing cards', number: '01', tagline: 'Make the first impression count.' },
  product_shot: { image: '/media/editorial/workspace-perfume.webp', label: 'Product photography', number: '02', tagline: 'Your product. A new perspective.' },
  video_ad: { image: '/media/editorial/workspace-jellyfish.webp', label: 'Video ads', number: '02', tagline: 'Give your next idea a little motion.' },
  avatar: { image: '/media/editorial/workspace-portrait.webp', label: 'Portraits & avatars', number: '04', tagline: 'A fresh way to show up.' },
};
