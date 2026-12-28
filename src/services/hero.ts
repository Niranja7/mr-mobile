import { api } from '../lib/api';

export const DEFAULT_HERO = {
  badge: 'New Flagship Drop 2026',
  title: 'THE FUTURE IS IN',
  highlight: 'YOUR HANDS',
  description:
    'Discover the latest smartphones and technology. Authentic devices, instant exchange offers, and lightning-fast delivery straight to your doorstep.',
  image: '/products/banner-iphone16pro.webp',
  featuredName: 'iPhone 16 Pro Max',
  featuredLink: '/products/iphone-16-pro-max',
  dealTitle: 'Hot Deals',
  dealSubtitle: 'Best prices on new phones',
  dealImage: '',
};

export type Hero = typeof DEFAULT_HERO;

export const heroService = {
  get: async (): Promise<Hero> => {
    const saved = (await api.get<{ data: { hero: Hero | null } }>('/hero')).data.data.hero;
    return { ...DEFAULT_HERO, ...saved };
  },
  save: async (hero: Hero) => (await api.put('/hero', hero)).data,
};
