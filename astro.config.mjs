// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  i18n: {
    defaultLocale: 'ca',
    locales: ['ca', 'es', 'en'],
  },
  vite: {
    plugins: [tailwindcss()]
  }
});