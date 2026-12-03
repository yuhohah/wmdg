import { buildBands, paintBands, type SpherePose } from './SphereRenderer.js';

const canvas = new OffscreenCanvas(512, 512);
const context = canvas.getContext('2d');

self.onmessage = ({ data }: MessageEvent<SpherePose>) => {
  if (!context) throw new Error('Canvas 2D unavailable');
  const paths = buildBands(data);
  paintBands(context, paths.back);
  const back = canvas.transferToImageBitmap();
  paintBands(context, paths.front);
  const front = canvas.transferToImageBitmap();
  self.postMessage({ back, front }, { transfer: [back, front] });
};
