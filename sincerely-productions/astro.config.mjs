// @ts-check
import { defineConfig } from 'astro/config';

// Static output: the whole experience is a single prerendered page.
export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'always' },
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
});
