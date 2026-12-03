import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { PNG } from 'pngjs';

const moduleId = 'virtual:boss-frame-bounds';
const frameWidth = 256;
const frameHeight = 192;

function measureFrames(file) {
  const { data, width, height } = PNG.sync.read(readFileSync(file));
  if (width % frameWidth || height !== frameHeight) throw new Error(`Invalid boss sprite dimensions: ${file}`);
  const frames = [];
  for (let start = 0; start < width; start += frameWidth) {
    let minX = frameWidth, minY = frameHeight, maxX = -1, maxY = -1;
    // Match the in-game hitbox sampling grid and alpha threshold exactly.
    for (let y = 0; y < frameHeight; y += 2) {
      for (let x = 0; x < frameWidth; x += 2) {
        if (data[(y * width + start + x) * 4 + 3] <= 24) continue;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
    frames.push(maxX < 0 ? null : { minX, minY, maxX, maxY });
  }
  return frames;
}

export function bossFrameBounds() {
  let root;
  return {
    name: 'boss-frame-bounds',
    configResolved(config) { root = join(config.publicDir, 'assets/sprites/bosses'); },
    resolveId(id) { if (id === moduleId) return '\0' + id; },
    load(id) {
      if (id !== '\0' + moduleId) return;
      const sheets = {};
      for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
        if (entry.name !== 'idle.png' && entry.name !== 'spritesheet.png') continue;
        const file = join(entry.parentPath, entry.name);
        this.addWatchFile(file);
        sheets[relative(root, file).split(sep).join('/')] = measureFrames(file);
      }
      return 'export default ' + JSON.stringify(sheets);
    },
  };
}
