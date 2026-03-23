const ALPHA_NOISE_FLOOR = 3 / 255;
const ALPHA_THRESHOLD = 0.002;
const MAX_ALPHA = 0.99;
const LOGO_VALUE = 255;

interface WatermarkConfig {
  logoSize: number;
  marginRight: number;
  marginBottom: number;
}

interface WatermarkPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function detectWatermarkConfig(imageWidth: number, imageHeight: number): WatermarkConfig {
  if (imageWidth > 1024 && imageHeight > 1024) {
    return { logoSize: 96, marginRight: 64, marginBottom: 64 };
  }
  return { logoSize: 48, marginRight: 32, marginBottom: 32 };
}

export function calculateWatermarkPosition(
  imageWidth: number,
  imageHeight: number,
  config: WatermarkConfig
): WatermarkPosition {
  const { logoSize, marginRight, marginBottom } = config;
  return {
    x: imageWidth - marginRight - logoSize,
    y: imageHeight - marginBottom - logoSize,
    width: logoSize,
    height: logoSize,
  };
}

function calculateAlphaMap(bgImageData: ImageData): Float32Array {
  const { width, height, data } = bgImageData;
  const alphaMap = new Float32Array(width * height);
  for (let i = 0; i < alphaMap.length; i++) {
    const idx = i * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    alphaMap[i] = Math.max(r, g, b) / 255.0;
  }
  return alphaMap;
}

function applyReverseAlphaBlending(
  imageData: ImageData,
  alphaMap: Float32Array,
  position: WatermarkPosition,
  alphaGain = 1
): void {
  const { x, y, width, height } = position;

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const imgIdx = ((y + row) * imageData.width + (x + col)) * 4;
      const alphaIdx = row * width + col;
      const rawAlpha = alphaMap[alphaIdx];
      const signalAlpha = Math.max(0, rawAlpha - ALPHA_NOISE_FLOOR) * alphaGain;

      if (signalAlpha < ALPHA_THRESHOLD) continue;

      const alpha = Math.min(rawAlpha * alphaGain, MAX_ALPHA);
      const oneMinusAlpha = 1.0 - alpha;

      for (let c = 0; c < 3; c++) {
        const watermarked = imageData.data[imgIdx + c];
        const original = (watermarked - alpha * LOGO_VALUE) / oneMinusAlpha;
        imageData.data[imgIdx + c] = Math.max(0, Math.min(255, Math.round(original)));
      }
    }
  }
}

function loadImageData(src: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      resolve(ctx.getImageData(0, 0, canvas.width, canvas.height));
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

let cachedAlpha48: Float32Array | null = null;
let cachedAlpha96: Float32Array | null = null;

async function loadAlphaMaps(baseUrl: string): Promise<{ alpha48: Float32Array; alpha96: Float32Array }> {
  if (cachedAlpha48 && cachedAlpha96) {
    return { alpha48: cachedAlpha48, alpha96: cachedAlpha96 };
  }

  const [bg48Data, bg96Data] = await Promise.all([
    loadImageData(`${baseUrl}images/bg_48.png`),
    loadImageData(`${baseUrl}images/bg_96.png`),
  ]);

  cachedAlpha48 = calculateAlphaMap(bg48Data);
  cachedAlpha96 = calculateAlphaMap(bg96Data);

  return { alpha48: cachedAlpha48, alpha96: cachedAlpha96 };
}

export async function removeGeminiWatermark(
  file: File,
  baseUrl: string
): Promise<{ resultUrl: string; hadWatermark: boolean }> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const imageData = await loadImageData(objectUrl);
    const { width, height } = imageData;

    const config = detectWatermarkConfig(width, height);
    const position = calculateWatermarkPosition(width, height, config);

    if (
      position.x < 0 ||
      position.y < 0 ||
      position.x + position.width > width ||
      position.y + position.height > height
    ) {
      return { resultUrl: objectUrl, hadWatermark: false };
    }

    const { alpha48, alpha96 } = await loadAlphaMaps(baseUrl);
    const alphaMap = config.logoSize === 96 ? alpha96 : alpha48;

    applyReverseAlphaBlending(imageData, alphaMap, position);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get canvas context");

    ctx.putImageData(imageData, 0, 0);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error("Failed to create blob from canvas"));
        },
        "image/png"
      );
    });

    const resultUrl = URL.createObjectURL(blob);
    URL.revokeObjectURL(objectUrl);

    return { resultUrl, hadWatermark: true };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
