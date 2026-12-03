/// <reference types="vitest/config" />
import { readdirSync, rmSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { bossFrameBounds } from './scripts/boss-frame-bounds.mjs';
import { isShippedAsset } from './src/config/shippedAssets';

function removeUnshippedAssets(): Plugin {
  let outDir = 'dist';
  return {
    name: 'remove-unshipped-assets',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const dirs: string[] = [];
      for (const entry of readdirSync(outDir, { recursive: true, withFileTypes: true })) {
        const fullPath = join(entry.parentPath, entry.name);
        if (entry.isDirectory()) {
          dirs.push(fullPath);
          continue;
        }
        if (!entry.isFile()) continue;
        if (!isShippedAsset(relative(outDir, fullPath).split(sep).join('/'))) rmSync(fullPath);
      }
      // Prune empty directories bottom-up so itch.io zips stay clean.
      dirs.sort((a, b) => b.length - a.length);
      for (const dir of dirs) {
        if (readdirSync(dir).length === 0) rmSync(dir, { recursive: true });
      }
    },
  };
}

export default defineConfig(({ command }) => ({
  base: './',
  define: {
    __DEV_MENU_ENABLED__: JSON.stringify(command === 'serve' || process.env.VITE_ENABLE_DEV_MENU === 'true'),
  },
  plugins: [bossFrameBounds(), removeUnshippedAssets()],
  server: {
    port: 5173,
    host: true
  },
  test: {
    include: ['src/**/*.test.ts']
  }
}));
