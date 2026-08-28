export interface PresetAvatar {
  id: string;
  name: string;
  url: string;
  bgColor: string;
}

// Curated luxury minimalist avatar SVGs rendered as high-res data URIs
export const PRESET_AVATARS: PresetAvatar[] = [
  {
    id: 'avatar-1',
    name: 'Onyx Noir',
    bgColor: '#18181b',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-2',
    name: 'Sylvan Dusk',
    bgColor: '#27272a',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-3',
    name: 'Aura Pearl',
    bgColor: '#3f3f46',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-4',
    name: 'Slate Minimal',
    bgColor: '#1e293b',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-5',
    name: 'Amber Glow',
    bgColor: '#292524',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-6',
    name: 'Indigo Velvet',
    bgColor: '#1e1b4b',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-7',
    name: 'Emerald Sage',
    bgColor: '#064e3b',
    url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-8',
    name: 'Charcoal Minimal',
    bgColor: '#0f172a',
    url: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=200&auto=format&fit=crop&q=80',
  }
];
