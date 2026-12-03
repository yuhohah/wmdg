/// <reference types="vite/client" />

declare const __DEV_MENU_ENABLED__: boolean;

declare module 'virtual:boss-frame-bounds' {
  const sheets: Record<string, (import('./features/gnose/battle/BossSprites').SpriteFrameBounds | null)[]>;
  export default sheets;
}
