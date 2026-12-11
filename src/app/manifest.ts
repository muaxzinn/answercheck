import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AnswerCheck — กระดาษคำตอบไฮบริด & สแกน OMR',
    short_name: 'AnswerCheck',
    description:
      'กระดาษคำตอบออนไลน์แบบไฮบริด ปริ้นกระดาษฝน OMR สแกนตรวจคำตอบด้วยกล้อง และคลังข้อสอบทางการ ทำงานออฟไลน์ได้ 100%',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#0B0D11',
    theme_color: '#4f46e5',
    lang: 'th',
    categories: ['education', 'productivity', 'utilities'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
