import { createInitialState, renderLayoutToCanvas } from "./layout-engine.js";

const VENDOR_FILES = Object.freeze([
  ["jszip", new URL("../vendor/jszip.min.js", import.meta.url), "JSZip"],
  ["pako", new URL("../vendor/pako.min.js", import.meta.url), "pako"],
  ["upng", new URL("../vendor/upng.js", import.meta.url), "UPNG"]
]);
let vendorPromise = null;

function loadScript(url, mark, globalName) {
  if (globalThis[globalName]) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-online-bn-vendor="${mark}"]`);
    if (existing) {
      existing.addEventListener("load", () => globalThis[globalName] ? resolve() : reject(new Error(`${mark} 程式庫載入失敗。`)), { once: true });
      existing.addEventListener("error", () => reject(new Error(`${mark} 程式庫載入失敗。`)), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = url.href;
    script.dataset.onlineBnVendor = mark;
    script.addEventListener("load", () => globalThis[globalName] ? resolve() : reject(new Error(`${mark} 程式庫載入失敗。`)), { once: true });
    script.addEventListener("error", () => reject(new Error(`${mark} 程式庫載入失敗。`)), { once: true });
    document.head.append(script);
  });
}

export function ensureExportVendors() {
  vendorPromise ||= VENDOR_FILES.reduce(
    (promise, [mark, url, globalName]) => promise.then(() => loadScript(url, mark, globalName)),
    Promise.resolve()
  ).catch((error) => {
    vendorPromise = null;
    throw error;
  });
  return vendorPromise;
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("圖片編碼失敗。")), mimeType, quality);
  });
}

function writeUint32(bytes, offset, value) {
  bytes[offset] = (value >>> 24) & 0xff;
  bytes[offset + 1] = (value >>> 16) & 0xff;
  bytes[offset + 2] = (value >>> 8) & 0xff;
  bytes[offset + 3] = value & 0xff;
}
const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function patchPngDpiBytes(source, dpi) {
  if (source.length < 8 || source[0] !== 0x89 || source[1] !== 0x50 || source[2] !== 0x4e || source[3] !== 0x47) throw new Error("PNG 檔案結構無效。");
  const ppm = Math.round(dpi / 0.0254);
  const phys = new Uint8Array(21);
  writeUint32(phys, 0, 9); phys.set([0x70, 0x48, 0x59, 0x73], 4);
  writeUint32(phys, 8, ppm); writeUint32(phys, 12, ppm); phys[16] = 1;
  writeUint32(phys, 17, crc32(phys.subarray(4, 17)));
  const parts = [source.subarray(0, 8)]; let offset = 8; let inserted = false;
  while (offset < source.length) {
    if (offset + 8 > source.length) throw new Error("PNG metadata 結構無效。");
    const length = new DataView(source.buffer, source.byteOffset + offset, 4).getUint32(0);
    const type = String.fromCharCode(...source.subarray(offset + 4, offset + 8));
    const end = offset + length + 12;
    if (end > source.length) throw new Error("PNG metadata 結構無效。");
    if (type !== "pHYs") parts.push(source.subarray(offset, end));
    if (type === "IHDR" && !inserted) { parts.push(phys); inserted = true; }
    offset = end;
  }
  if (!inserted) throw new Error("PNG 缺少必要的 IHDR metadata。");
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let position = 0; parts.forEach((part) => { result.set(part, position); position += part.length; });
  return result;
}
async function encodeJpeg(canvas, maxBytes) {
  if (maxBytes === null) return canvasToBlob(canvas, "image/jpeg", 1.0);
  const full = await canvasToBlob(canvas, "image/jpeg", 1.0);
  if (full.size <= maxBytes) return full;
  let low = 0.05; let high = 1.0;
  const floorBlob = await canvasToBlob(canvas, "image/jpeg", low);
  if (floorBlob.size > maxBytes) throw new Error(`JPG 在最低品質下仍超過 ${maxBytes} bytes。`);
  let best = floorBlob;
  for (let step = 0; step < 10; step += 1) {
    const quality = (low + high) / 2;
    const candidate = await canvasToBlob(canvas, "image/jpeg", quality);
    if (candidate.size <= maxBytes) { best = candidate; low = quality; } else high = quality;
  }
  return best;
}
async function encodePng(canvas, maxBytes) {
  const native = await canvasToBlob(canvas, "image/png");
  const patched = new Blob([patchPngDpiBytes(new Uint8Array(await native.arrayBuffer()), 72)], { type: "image/png" });
  if (patched.size <= maxBytes) return patched;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("瀏覽器無法讀取 Canvas 2D context。");
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const lossless = globalThis.UPNG.encode([imageData.data.buffer], canvas.width, canvas.height, 0);
  const losslessBlob = new Blob([patchPngDpiBytes(new Uint8Array(lossless), 72)], { type: "image/png" });
  if (losslessBlob.size <= maxBytes) return losslessBlob;
  const optimized = globalThis.UPNG.encode([imageData.data.buffer], canvas.width, canvas.height, 256);
  const optimizedBlob = new Blob([patchPngDpiBytes(new Uint8Array(optimized), 72)], { type: "image/png" });
  if (optimizedBlob.size > maxBytes) throw new Error(`PNG 壓縮後仍超過 ${maxBytes} bytes。`);
  return optimizedBlob;
}

// Standalone Viewer 專用：重用既有 PNG encoder，保留所有有效 fallback。
// BN 既有 exportWorkspace 呼叫方式不變；本 API 只回傳圖片與容量／metadata 狀態。
export async function encodeStandalonePng(canvas, maxBytes) {
  const candidates = [];
  const warnings = [];
  const addCandidate = (label, bytes) => {
    if (!bytes) return null;
    try {
      const patched = patchPngDpiBytes(bytes, 72);
      const candidate = { label, blob: new Blob([patched], { type: "image/png" }), metadataOk: true };
      candidates.push(candidate);
      return candidate;
    } catch (error) {
      warnings.push(label + " 72 DPI metadata 寫入失敗：" + error.message);
      const candidate = { label, blob: new Blob([bytes], { type: "image/png" }), metadataOk: false };
      candidates.push(candidate);
      return candidate;
    }
  };

  try {
    const native = await canvasToBlob(canvas, "image/png");
    addCandidate("原生 PNG", new Uint8Array(await native.arrayBuffer()));
  } catch (error) {
    warnings.push("原生 PNG 失敗：" + error.message);
  }

  let imageData = null;
  try {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("瀏覽器無法讀取 Canvas 2D context。");
    imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  } catch (error) {
    warnings.push("PNG 像素讀取失敗：" + error.message);
  }

  if (imageData && globalThis.UPNG) {
    try {
      const lossless = globalThis.UPNG.encode([imageData.data.buffer], canvas.width, canvas.height, 0);
      addCandidate("UPNG 無損 PNG", new Uint8Array(lossless));
    } catch (error) {
      warnings.push("UPNG 無損壓縮失敗：" + error.message);
    }
    try {
      const optimized = globalThis.UPNG.encode([imageData.data.buffer], canvas.width, canvas.height, 256);
      addCandidate("UPNG 256 色 PNG", new Uint8Array(optimized));
    } catch (error) {
      warnings.push("UPNG 256 色壓縮失敗：" + error.message);
    }
  } else if (imageData) {
    warnings.push("UPNG 尚未載入，未執行額外 PNG 壓縮。");
  }

  if (!candidates.length) throw new Error("PNG 編碼失敗：" + warnings.join("；"));
  const compliant = candidates.find((candidate) => candidate.metadataOk && candidate.blob.size <= maxBytes);
  if (compliant) {
    return { ...compliant, withinLimit: true, bytes: compliant.blob.size, warning: warnings.join("；") };
  }
  const capacityOnly = candidates.find((candidate) => candidate.blob.size <= maxBytes);
  if (capacityOnly) {
    return {
      ...capacityOnly,
      withinLimit: true,
      bytes: capacityOnly.blob.size,
      warning: ["PNG 容量符合限制，但 72 DPI metadata 未完整寫入。", ...warnings].join("；")
    };
  }
  const lossless = candidates.find((candidate) => candidate.label === "UPNG 無損 PNG");
  const fallback = lossless ?? candidates.find((candidate) => candidate.label === "原生 PNG") ?? candidates[0];
  return {
    ...fallback,
    withinLimit: false,
    bytes: fallback.blob.size,
    warning: ["PNG 超過 " + maxBytes + " bytes，需人工壓縮。", ...warnings].join("；")
  };
}
function localDateCode(date = new Date()) { return `${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`; }
function triggerDownload(blob, fileName) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
  anchor.href = url; anchor.download = fileName; document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
function stateForLayout(layout, styleId, workspace) {
  const state = createInitialState(layout, styleId);
  state.text = Object.fromEntries(layout.textOrder.map((id) => [id, workspace.text[id] ?? ""]));
  state.colors = { ...workspace.colors }; state.logoMode = workspace.logoMode;
  if (state.productImage !== undefined) {
    state.productImage = structuredClone(workspace.productImage);
    state.productComposition = workspace.productComposition === null || workspace.productComposition === undefined ? workspace.productComposition : structuredClone(workspace.productComposition);
    if (layout.productImage.scaling) state.productScale = Number.isFinite(workspace.productScales?.[layout.id]) ? workspace.productScales[layout.id] : 1;
  }
  if (state.cta !== undefined) state.cta = { ...state.cta, ...(workspace.cta ?? {}), text: layout.cta?.defaultText ?? state.cta.text };
  return state;
}

export async function exportWorkspace({ styleId, layouts, workspace, activeLayoutId, visibleLayoutIds, sourceName, serialize, outputByLayoutId }) {
  await ensureExportVendors();
  const snapshot = structuredClone(workspace);
  const dateCode = localDateCode();
  const zip = new globalThis.JSZip();
  for (const layout of layouts) {
    const output = outputByLayoutId?.[layout.id];
    if (!output) throw new Error(`缺少 ${layout.id} 的輸出設定。`);
    const canvas = await renderLayoutToCanvas({ layout, styleId, state: stateForLayout(layout, styleId, snapshot) });
    const blob = output.mimeType === "image/png" ? await encodePng(canvas, output.maxBytes) : await encodeJpeg(canvas, output.maxBytes);
    if (output.maxBytes !== null && blob.size > output.maxBytes) throw new Error(`${layout.name} 輸出超過 ${output.maxBytes} bytes。`);
    zip.file(output.fileName, blob);
  }
  zip.file(`Apple曝光資源_${dateCode}.json`, serialize({ styleId, activeLayoutId, visibleLayoutIds, workspace: snapshot, sourceName }));
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
  triggerDownload(blob, `Apple曝光資源_${dateCode}.zip`);
  return { dateCode, entries: layouts.length + 1 };
}
