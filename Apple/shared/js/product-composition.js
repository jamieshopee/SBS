// SBS-010 Phase 1：共用智慧型商品圖片資料模型與純計算。
// 本檔不依賴 DOM、Canvas、Image、ImageBitmap 或任何 UI state。

export const COMPOSITION_SIZE = Object.freeze({ width: 760, height: 527 });
export const MAX_COMPOSITION_ITEMS = 3;
export const DEFAULT_COMPOSITION_GAP = 20;
export const DEFAULT_SNAP_THRESHOLD = 5;

export function normalizeCompositionSize(size = COMPOSITION_SIZE) {
  if (!size || !Number.isFinite(size.width) || !Number.isFinite(size.height) || size.width <= 0 || size.height <= 0) {
    throw new ProductCompositionError("商品構圖基準尺寸必須是正的有限數值。");
  }
  return Object.freeze({ width: size.width, height: size.height });
}

export class ProductCompositionError extends Error {
  constructor(message) {
    super(message);
    this.name = "ProductCompositionError";
  }
}

function finite(value, label) {
  if (!Number.isFinite(value)) throw new ProductCompositionError(`${label} 必須是有限數值。`);
  return value;
}

function positive(value, label) {
  finite(value, label);
  if (value <= 0) throw new ProductCompositionError(`${label} 必須大於 0。`);
  return value;
}

export function detectAlphaBounds(rgba, width, height) {
  positive(width, "圖片寬度");
  positive(height, "圖片高度");
  if (!rgba || rgba.length !== width * height * 4) {
    throw new ProductCompositionError("RGBA 像素資料長度與圖片尺寸不一致。");
  }

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (rgba[(y * width + x) * 4 + 3] <= 0) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (maxX < 0) return null;
  return Object.freeze({
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1
  });
}

function cloneBounds(bounds, label = "alphaBounds") {
  if (!bounds || typeof bounds !== "object") {
    throw new ProductCompositionError(`${label} 缺失。`);
  }
  const x = finite(bounds.x, `${label}.x`);
  const y = finite(bounds.y, `${label}.y`);
  if (x < 0 || y < 0) throw new ProductCompositionError(`${label}.x／y 不可小於 0。`);
  const width = positive(bounds.width, `${label}.width`);
  const height = positive(bounds.height, `${label}.height`);
  return { x, y, width, height };
}

function cloneItem(item, index) {
  if (!item || typeof item !== "object") {
    throw new ProductCompositionError(`商品 ${index + 1} 資料無效。`);
  }
  const intrinsicWidth = positive(item.intrinsicWidth, `商品 ${index + 1} intrinsicWidth`);
  const intrinsicHeight = positive(item.intrinsicHeight, `商品 ${index + 1} intrinsicHeight`);
  const alphaBounds = cloneBounds(item.alphaBounds, `商品 ${index + 1}.alphaBounds`);
  if (alphaBounds.x + alphaBounds.width > intrinsicWidth ||
      alphaBounds.y + alphaBounds.height > intrinsicHeight) {
    throw new ProductCompositionError(`商品 ${index + 1} alphaBounds 超出原始圖片。`);
  }
  if (typeof item.dataUrl !== "string" || !item.dataUrl.startsWith("data:image/")) {
    throw new ProductCompositionError(`商品 ${index + 1} dataUrl 無效。`);
  }
  return {
    id: typeof item.id === "string" && item.id !== "" ? item.id : `product-${index + 1}`,
    sourceName: typeof item.sourceName === "string" ? item.sourceName : "",
    dataUrl: item.dataUrl,
    intrinsicWidth,
    intrinsicHeight,
    alphaBounds,
    x: finite(item.x, `商品 ${index + 1}.x`),
    y: finite(item.y, `商品 ${index + 1}.y`),
    scale: positive(item.scale, `商品 ${index + 1}.scale`),
    rotation: finite(item.rotation, `商品 ${index + 1}.rotation`),
    zIndex: Number.isInteger(item.zIndex) ? item.zIndex : index
  };
}

export function getEffectiveSize(item) {
  const bounds = cloneBounds(item.alphaBounds);
  const scale = positive(item.scale, "商品 scale");
  return { width: bounds.width * scale, height: bounds.height * scale };
}

export function getRotatedBounds(item) {
  const { width, height } = getEffectiveSize(item);
  const angle = finite(item.rotation, "商品 rotation");
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  return Object.freeze({
    x: item.x - (width * cos + height * sin) / 2,
    y: item.y - (width * sin + height * cos) / 2,
    width: width * cos + height * sin,
    height: width * sin + height * cos
  });
}

export function isItemWithinComposition(item, size = COMPOSITION_SIZE) {
  const bounds = getRotatedBounds(item);
  return bounds.x >= 0 && bounds.y >= 0 &&
    bounds.x + bounds.width <= size.width &&
    bounds.y + bounds.height <= size.height;
}

export function validateComposition(composition, size = COMPOSITION_SIZE) {
  if (!composition || typeof composition !== "object") {
    throw new ProductCompositionError("商品構圖缺失。");
  }
  if (composition.width !== size.width || composition.height !== size.height) {
    throw new ProductCompositionError(`商品構圖必須為 ${size.width}×${size.height}。`);
  }
  if (!Array.isArray(composition.items) || composition.items.length > MAX_COMPOSITION_ITEMS) {
    throw new ProductCompositionError(`商品數量不可超過 ${MAX_COMPOSITION_ITEMS} 張。`);
  }
  const items = composition.items.map(cloneItem);
  const ids = new Set();
  items.forEach((item) => {
    if (ids.has(item.id)) throw new ProductCompositionError(`商品 id 重複：${item.id}。`);
    ids.add(item.id);
    if (!isItemWithinComposition(item, size)) {
      throw new ProductCompositionError(`商品 ${item.id} 超出智慧型物件範圍。`);
    }
  });
  return { width: size.width, height: size.height, items };
}

function normalizedSource(source, index) {
  const item = cloneItem({
    ...source,
    id: source.id ?? `product-${index + 1}`,
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
    zIndex: index
  }, index);
  return item;
}

export function autoArrangeProducts(sources, {
  size = COMPOSITION_SIZE,
  gap = DEFAULT_COMPOSITION_GAP
} = {}) {
  if (!Array.isArray(sources) || sources.length < 1 || sources.length > MAX_COMPOSITION_ITEMS) {
    throw new ProductCompositionError(`自動排列只支援 1～${MAX_COMPOSITION_ITEMS} 張商品。`);
  }
  positive(gap, "商品間距");
  const items = sources.map(normalizedSource);
  const totalWidth = items.reduce((sum, item) => sum + item.alphaBounds.width, 0);
  const maxHeight = Math.max(...items.map((item) => item.alphaBounds.height));
  const scale = Math.min(
    (size.width - gap * (items.length - 1)) / totalWidth,
    size.height / maxHeight
  );
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new ProductCompositionError("商品有效範圍無法排列於智慧型物件內。");
  }

  const scaledWidth = totalWidth * scale + gap * (items.length - 1);
  let cursor = (size.width - scaledWidth) / 2;
  const arranged = items.map((item) => {
    const width = item.alphaBounds.width * scale;
    const arrangedItem = {
      ...item,
      x: cursor + width / 2,
      y: size.height / 2,
      scale,
      rotation: 0
    };
    cursor += width + gap;
    return arrangedItem;
  });
  const composition = { width: size.width, height: size.height, items: arranged };
  return validateComposition(composition, size);
}

export function mapCompositionToBox(composition, box, size = COMPOSITION_SIZE) {
  const compositionSize = normalizeCompositionSize(size);
  validateComposition(composition, compositionSize);
  const scale = Math.min(box.width / compositionSize.width, box.height / compositionSize.height);
  return Object.freeze({
    scale,
    x: box.x + (box.width - compositionSize.width * scale) / 2,
    y: box.y + (box.height - compositionSize.height * scale) / 2,
    width: compositionSize.width * scale,
    height: compositionSize.height * scale
  });
}

// 以原始置入框為 100% 基準，計算商品構圖在指定最大範圍內可安全放大的上限。
// 位置與旋轉均沿用 composition state；只計算整組等比例縮放後的 AABB。
export function getCompositionScaleLimit(composition, box, maxBox, size = COMPOSITION_SIZE) {
  const compositionSize = normalizeCompositionSize(size);
  const valid = validateComposition(composition, compositionSize);
  const mapping = mapCompositionToBox(valid, box, compositionSize);
  const centerX = compositionSize.width / 2;
  const centerY = compositionSize.height / 2;
  const maxHalfWidth = maxBox.width / (2 * mapping.scale);
  const maxHalfHeight = maxBox.height / (2 * mapping.scale);
  let limit = Infinity;

  valid.items.forEach((item) => {
    const bounds = getRotatedBounds(item);
    const extentX = Math.abs(item.x - centerX) + bounds.width / 2;
    const extentY = Math.abs(item.y - centerY) + bounds.height / 2;
    if (extentX > 0) limit = Math.min(limit, maxHalfWidth / extentX);
    if (extentY > 0) limit = Math.min(limit, maxHalfHeight / extentY);
  });

  if (!Number.isFinite(limit)) return 1;
  return Math.max(1, limit);
}
