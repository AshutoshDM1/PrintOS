import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  platform: 'node',
  outDir: 'dist',
  clean: true,
  dts: false,
  fixedExtension: false,
  noExternal: ['@print-os/api-contract'],
});
