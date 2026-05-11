import {
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config';

export default defineConfig({
  headLinkOptions: {
    preset: '2023',
  },
  preset: {
    ...minimal2023Preset,
    transparent: {
      ...minimal2023Preset.transparent,
      sizes: [64, 192, 512],
      favicons: [[64, 'favicon.ico']],
    },
    maskable: {
      ...minimal2023Preset.maskable,
      sizes: [512],
      padding: 0.3,
      resizeOptions: { background: '#10b981', fit: 'contain' },
    },
    apple: {
      ...minimal2023Preset.apple,
      sizes: [180],
      padding: 0.3,
      resizeOptions: { background: '#10b981', fit: 'contain' },
    },
  },
  images: ['public/app-icon.svg'],
});
