import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Salom City Development',
    short_name: 'Salom City',
    description: 'Zamonaviy turar-joy majmualari',
    start_url: '/',
    display: 'standalone',
    background_color: '#fdfcf9',
    theme_color: '#065f46',
    lang: 'uz',
    orientation: 'portrait',
    icons: [
      {
        src: '/assets/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/assets/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
