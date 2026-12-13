import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';

const WASM_ROOT = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm';
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite';

let segmenterPromise: Promise<ImageSegmenter> | null = null;

async function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true
      });
    })().catch(error => {
      segmenterPromise = null;
      throw error;
    });
  }
  return segmenterPromise;
}

function loadSource(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Não foi possível abrir a fotografia. Usa uma imagem carregada no estúdio.'));
    image.src = url;
  });
}

/** Segmenta uma pessoa e devolve um PNG transparente, sem enviar a fotografia. */
export async function removePortraitBackground(imageUrl: string): Promise<string> {
  if (!imageUrl) throw new Error('Importa primeiro uma fotografia do artista.');
  const [segmenter, image] = await Promise.all([getSegmenter(), loadSource(imageUrl)]);
  const result = segmenter.segment(image);
  const mask = result.confidenceMasks?.[0];
  if (!mask) throw new Error('O modelo não devolveu uma máscara. Tenta outra fotografia com a pessoa bem visível.');

  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  const output = document.createElement('canvas');
  output.width = width;
  output.height = height;
  const ctx = output.getContext('2d');
  if (!ctx) throw new Error('Este navegador não conseguiu criar a imagem final.');
  ctx.drawImage(image, 0, 0, width, height);

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = mask.width;
  maskCanvas.height = mask.height;
  const maskCtx = maskCanvas.getContext('2d');
  if (!maskCtx) throw new Error('Não foi possível processar a máscara.');
  const probabilities = mask.getAsFloat32Array();
  const pixels = maskCtx.createImageData(mask.width, mask.height);
  for (let i = 0; i < probabilities.length; i++) {
    const alpha = Math.max(0, Math.min(255, Math.round(probabilities[i] * 255)));
    const offset = i * 4;
    pixels.data[offset] = 255;
    pixels.data[offset + 1] = 255;
    pixels.data[offset + 2] = 255;
    pixels.data[offset + 3] = alpha;
  }
  maskCtx.putImageData(pixels, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(maskCanvas, 0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
  return output.toDataURL('image/png');
}
