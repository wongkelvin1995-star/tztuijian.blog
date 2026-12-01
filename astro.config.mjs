import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tztuijian.blog',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: false,
  build: {
    format: 'directory',
  },
});
