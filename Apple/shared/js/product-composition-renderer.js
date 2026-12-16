// SBS-010 Phase 1：共用商品構圖 renderer。
// 只接受 serializable composition；Image runtime object 僅存在本檔的解碼快取。

import {
  detectAlphaBounds,
  mapCompositionToBox,
  COMPOSITION_SIZE,
  ProductCompositionError,
  normalizeCompositionSize,
  validateComposition
} from "./product-composition.js";
import "../vendor/UTIF.js";

const imagePromises = new Map();

function isTiffDataUrl(dataUrl) {
  return /^data:image\/tiff(?:;|,)/i.test(dataUrl);
}

function dataUrlToArrayBuffer(dataUrl) {
  const comma = dataUrl.indexOf(",");
  if (comma < 0) throw new ProductCompositionError("TIFF Data URL 格式無效。");
  const binary = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes.buffer;
}

function drawTiffOrientation(context, rgba, width, height, orientation) {
  const source = new ImageData(new Uint8ClampedArray(rgba), width, height);
  const outputWidth = [5, 6, 7, 8].includes(orientation) ? height : width;
  const outputHeight = [5, 6, 7, 8].includes(orientation) ? width : height;
  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const output = canvas.getContext("2d", { willReadFrequently: true });
  if (!output) throw new ProductCompositionError("無法建立 TIFF 解碼 Canvas。");
  switch (orientation) {
    case 2: output.setTransform(-1, 0, 0, 1, width, 0); break;
    case 3: output.setTransform(-1, 0, 0, -1, width, height); break;
    case 4: output.setTransform(1, 0, 0, -1, 0, height); break;
    case 5: output.setTransform(0, 1, 1, 0, 0, 0); break;
    case 6: output.setTransform(0, 1, -1, 0, height, 0); break;
    case 7: output.setTransform(0, -1, -1, 0, height, width); break;
    case 8: output.setTransform(0, -1, 1, 0, 0, width); break;
    default: break;
  }
  output.putImageData(source, 0, 0);
  return canvas;
}

async function loadTiff(dataUrl) {
  const decoder = globalThis.UTIF;
  if (!decoder) throw new ProductCompositionError("TIFF 解碼器尚未載入。");
  try {
    const buffer = dataUrlToArrayBuffer(dataUrl);
    const ifds = decoder.decode(buffer);
    if (!ifds.length) throw new Error("TIFF 沒有可讀取的影像頁面。");
    const page = ifds[0];
    decoder.decodeImage(buffer, page, ifds);
    const rgba = decoder.toRGBA8(page);
    if (!page.width || !page.height || !rgba?.length) throw new Error("TIFF 像素資料無效。");
    return drawTiffOrientation(null, rgba, page.width, page.height, page.t274?.[0] ?? 1);
  } catch (error) {
    throw new ProductCompositionError(`TIFF 圖片無法解碼：${error?.message || "格式不受支援"}`);
  }
}

function loadImage(dataUrl) {
  if (!imagePromises.has(dataUrl)) {
    const promise = isTiffDataUrl(dataUrl) ? loadTiff(dataUrl) : new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener("load", () => resolve(image), { once: true });
      image.addEventListener("error", () => reject(new Error("商品圖片無法解碼。")), { once: true });
      image.src = dataUrl;
    });
    const cached = promise.catch((error) => {
      imagePromises.delete(dataUrl);
      throw error;
    });
    imagePromises.set(dataUrl, cached);
  }
  return imagePromises.get(dataUrl);
}

function imageDimensions(image) {
  return {
    width: image.naturalWidth || image.width || 0,
    height: image.naturalHeight || image.height || 0
  };
}

// Runtime decode only：回傳值含 Image，不可直接放入 serializable composition state。
export async function decodeProductImageDataUrl(dataUrl) {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    throw new ProductCompositionError("商品圖片 Data URL 無效。");
  }
  const image = await loadImage(dataUrl);
  const dimensions = imageDimensions(image);
  const canvas = document.createElement("canvas");
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new ProductCompositionError("無法建立商品圖片解碼 Canvas。");
  context.drawImage(image, 0, 0);
  const alphaBounds = detectAlphaBounds(
    context.getImageData(0, 0, canvas.width, canvas.height).data,
    canvas.width,
    canvas.height
  );
  if (alphaBounds === null) throw new ProductCompositionError("商品圖片沒有有效的 Alpha 像素。");
  return Object.freeze({
    image,
    intrinsicWidth: canvas.width,
    intrinsicHeight: canvas.height,
    alphaBounds
  });
}

export async function renderProductComposition(context, composition, box, {
  scale: compositionScale = 1,
  clipBox = box,
  compositionSize = COMPOSITION_SIZE
} = {}) {
  const effectiveCompositionSize = normalizeCompositionSize(compositionSize);
  const valid = validateComposition(composition, effectiveCompositionSize);
  const mapping = mapCompositionToBox(valid, box, effectiveCompositionSize);
  if (!Number.isFinite(compositionScale) || compositionScale <= 0) {
    throw new ProductCompositionError("商品構圖縮放比例無效。");
  }
  const ordered = [...valid.items].sort((a, b) => a.zIndex - b.zIndex);
  const compositionCenterX = effectiveCompositionSize.width / 2;
  const compositionCenterY = effectiveCompositionSize.height / 2;
  const mappedCenterX = mapping.x + compositionCenterX * mapping.scale;
  const mappedCenterY = mapping.y + compositionCenterY * mapping.scale;

  context.save();
  context.beginPath();
  context.rect(clipBox.x, clipBox.y, clipBox.width, clipBox.height);
  context.clip();

  for (const item of ordered) {
    const image = await loadImage(item.dataUrl);
    const dimensions = imageDimensions(image);
    if (dimensions.width !== item.intrinsicWidth || dimensions.height !== item.intrinsicHeight) {
      throw new Error(`商品圖片尺寸與暫存資料不一致：${item.sourceName || item.id}。`);
    }
    const bounds = item.alphaBounds;
    const centerX = mappedCenterX + (item.x - compositionCenterX) * mapping.scale * compositionScale;
    const centerY = mappedCenterY + (item.y - compositionCenterY) * mapping.scale * compositionScale;
    const drawScale = item.scale * mapping.scale * compositionScale;

    context.save();
    context.translate(centerX, centerY);
    context.rotate(item.rotation);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    // x/y 是有效 Alpha Bounds 中心；只取樣有效範圍，保留原始 Data URL。
    context.drawImage(
      image,
      bounds.x,
      bounds.y,
      bounds.width,
      bounds.height,
      (bounds.width / 2) * -drawScale,
      (bounds.height / 2) * -drawScale,
      bounds.width * drawScale,
      bounds.height * drawScale
    );
    context.restore();
  }
  context.restore();
  return mapping;
}
