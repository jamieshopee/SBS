// SBS-010 Phase 2：同頁商品構圖 Modal。
// 編輯器只持有本次開啟期間的 draft；Confirm 前不改動外部 Viewer state。

import {
  COMPOSITION_SIZE,
  DEFAULT_COMPOSITION_GAP,
  DEFAULT_SNAP_THRESHOLD,
  autoArrangeProducts,
  getEffectiveSize,
  getRotatedBounds,
  isItemWithinComposition,
  normalizeCompositionSize,
  validateComposition
} from "./product-composition.js";
import {
  decodeProductImageDataUrl,
  renderProductComposition
} from "./product-composition-renderer.js";

const EDITOR_CSS_URL = new URL("../css/product-composition-editor.css", import.meta.url);
let editorCssPromise = null;

function ensureEditorCss() {
  if (editorCssPromise) return editorCssPromise;
  editorCssPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector("link[data-sbs-product-editor]");
    if (existing) { resolve(); return; }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = EDITOR_CSS_URL.href;
    link.dataset.sbsProductEditor = "true";
    link.addEventListener("load", resolve, { once: true });
    link.addEventListener("error", () => reject(new Error("商品圖片編輯器樣式載入失敗。")), { once: true });
    document.head.append(link);
  });
  return editorCssPromise;
}

function clone(value) { return structuredClone(value); }
function finite(value) { return Number.isFinite(value); }

function isTiffDataUrl(dataUrl) {
  return /^data:image\/tiff(?:;|,)/i.test(dataUrl);
}

function compositionSources(items) {
  return items.map((item) => ({
    id: item.id,
    sourceName: item.sourceName,
    dataUrl: item.dataUrl,
    intrinsicWidth: item.intrinsicWidth,
    intrinsicHeight: item.intrinsicHeight,
    alphaBounds: clone(item.alphaBounds)
  }));
}

function itemBounds(item) {
  return getRotatedBounds(item);
}

function itemCorners(item) {
  const size = getEffectiveSize(item);
  const halfW = size.width / 2;
  const halfH = size.height / 2;
  const cos = Math.cos(item.rotation);
  const sin = Math.sin(item.rotation);
  return [
    [-halfW, -halfH], [halfW, -halfH],
    [halfW, halfH], [-halfW, halfH]
  ].map(([x, y]) => [item.x + x * cos - y * sin, item.y + x * sin + y * cos]);
}

function rotationHandle(item) {
  const corners = itemCorners(item);
  const top = [(corners[0][0] + corners[1][0]) / 2, (corners[0][1] + corners[1][1]) / 2];
  return [top[0], top[1] - 28];
}

function groupBounds(items) {
  const active = items.filter(Boolean);
  if (!active.length) return null;
  const bounds = active.map(itemBounds);
  const minX = Math.min(...bounds.map((item) => item.x));
  const minY = Math.min(...bounds.map((item) => item.y));
  const maxX = Math.max(...bounds.map((item) => item.x + item.width));
  const maxY = Math.max(...bounds.map((item) => item.y + item.height));
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY,
    centerX: (minX + maxX) / 2, centerY: (minY + maxY) / 2 };
}

function constrainItem(item, compositionSize = COMPOSITION_SIZE) {
  const next = { ...item };
  const bounds = itemBounds(next);
  if (bounds.width > compositionSize.width || bounds.height > compositionSize.height) {
    const shrink = Math.min(compositionSize.width / bounds.width, compositionSize.height / bounds.height);
    next.scale *= shrink;
  }
  const adjusted = itemBounds(next);
  next.x += Math.max(0, -adjusted.x) - Math.max(0, adjusted.x + adjusted.width - compositionSize.width);
  next.y += Math.max(0, -adjusted.y) - Math.max(0, adjusted.y + adjusted.height - compositionSize.height);
  return next;
}

function compositionWithin(items, compositionSize = COMPOSITION_SIZE) {
  return items.every((item) => isItemWithinComposition(item, compositionSize));
}

function constrainScale(item, targetScale, compositionSize = COMPOSITION_SIZE) {
  let candidate = { ...item, scale: Math.max(0.0001, targetScale) };
  if (isItemWithinComposition(candidate, compositionSize)) return candidate;
  let low = 0.0001;
  let high = candidate.scale;
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    const test = { ...item, scale: mid };
    if (isItemWithinComposition(test, compositionSize)) low = mid;
    else high = mid;
  }
  return { ...item, scale: low };
}

function clampRotation(item, targetRotation, compositionSize = COMPOSITION_SIZE) {
  const direct = { ...item, rotation: targetRotation };
  if (isItemWithinComposition(direct, compositionSize)) return direct;
  const start = item.rotation;
  let low = 0;
  let high = 1;
  const direction = targetRotation >= start ? 1 : -1;
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    const test = { ...item, rotation: start + (targetRotation - start) * mid };
    if (isItemWithinComposition(test, compositionSize)) low = mid;
    else high = mid;
  }
  return { ...item, rotation: start + (targetRotation - start) * low * direction / direction };
}

function constrainGroupMove(items, dx, dy, compositionSize = COMPOSITION_SIZE) {
  let next = items.map((item) => ({ ...item, x: item.x + dx, y: item.y + dy }));
  if (compositionWithin(next, compositionSize)) return next;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    const candidate = items.map((item) => ({ ...item, x: item.x + dx * mid, y: item.y + dy * mid }));
    if (compositionWithin(candidate, compositionSize)) low = mid;
    else high = mid;
  }
  return items.map((item) => ({ ...item, x: item.x + dx * low, y: item.y + dy * low }));
}

function constrainGroupScale(items, factor, center, compositionSize = COMPOSITION_SIZE) {
  const make = (amount) => items.map((item) => ({
    ...item,
    x: center.x + (item.x - center.x) * amount,
    y: center.y + (item.y - center.y) * amount,
    scale: item.scale * amount
  }));
  let next = make(factor);
  if (compositionWithin(next, compositionSize)) return next;
  let low = 0.0001;
  let high = Math.max(1, factor);
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    if (compositionWithin(make(mid), compositionSize)) low = mid;
    else high = mid;
  }
  return make(low);
}

async function sourceFromFile(file) {
  const isTiff = file && (file.type === "image/tiff" || /\.(tif|tiff)$/i.test(file.name));
  if (!file || (!["image/png", "image/jpeg", "image/webp"].includes(file.type) && !isTiff)) {
    throw new Error("僅支援 PNG、JPEG、WebP、TIFF 商品圖片。");
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") { reject(new Error("圖片讀取失敗。")); return; }
      resolve(isTiff && !/^data:image\/tiff(?:;|,)/i.test(reader.result)
        ? `data:image/tiff;base64,${reader.result.split(",")[1] || ""}`
        : reader.result);
    }, { once: true });
    reader.addEventListener("error", () => reject(new Error("圖片讀取失敗。")), { once: true });
    reader.readAsDataURL(file);
  });
  const decoded = await decodeProductImageDataUrl(dataUrl);
  return {
    id: `product-${crypto.randomUUID()}`,
    sourceName: file.name,
    dataUrl,
    intrinsicWidth: decoded.intrinsicWidth,
    intrinsicHeight: decoded.intrinsicHeight,
    alphaBounds: decoded.alphaBounds
  };
}

function fitNewItem(source, items, compositionSize = COMPOSITION_SIZE) {
  const maxDimension = Math.max(source.alphaBounds.width, source.alphaBounds.height);
  const scale = Math.min(1, 240 / maxDimension);
  const next = {
    ...source,
    x: compositionSize.width / 2,
    y: compositionSize.height / 2,
    scale,
    rotation: 0,
    zIndex: items.length ? Math.max(...items.map((item) => item.zIndex)) + 1 : 0
  };
  return constrainScale(next, next.scale, compositionSize);
}

function createEmptyComposition(compositionSize = COMPOSITION_SIZE) {
  return { width: compositionSize.width, height: compositionSize.height, items: [] };
}

async function initialDraft(initialComposition, legacyProductImage, compositionSize = COMPOSITION_SIZE) {
  if (initialComposition !== null && initialComposition !== undefined) {
    return validateComposition(clone(initialComposition), compositionSize);
  }
  if (legacyProductImage?.dataUrl) {
    const decoded = await decodeProductImageDataUrl(legacyProductImage.dataUrl);
    return autoArrangeProducts([{
      id: `product-${crypto.randomUUID()}`,
      sourceName: legacyProductImage.sourceName || "商品圖片",
      dataUrl: legacyProductImage.dataUrl,
      intrinsicWidth: decoded.intrinsicWidth,
      intrinsicHeight: decoded.intrinsicHeight,
      alphaBounds: decoded.alphaBounds
    }], { size: compositionSize });
  }
  return createEmptyComposition(compositionSize);
}

function drawCheckerboard(context, compositionSize = COMPOSITION_SIZE) {
  const size = 16;
  context.clearRect(0, 0, compositionSize.width, compositionSize.height);
  context.fillStyle = "#263239";
  context.fillRect(0, 0, compositionSize.width, compositionSize.height);
  context.fillStyle = "#303d44";
  for (let y = 0; y < compositionSize.height; y += size) {
    for (let x = 0; x < compositionSize.width; x += size) {
      if ((x / size + y / size) % 2 === 0) context.fillRect(x, y, size, size);
    }
  }
}

export async function openProductCompositionEditor({
  initialComposition = null,
  legacyProductImage = null,
  compositionSize = COMPOSITION_SIZE,
  onConfirm
} = {}) {
  const effectiveCompositionSize = normalizeCompositionSize(compositionSize);
  await ensureEditorCss();
  const draft = await initialDraft(initialComposition, legacyProductImage, effectiveCompositionSize);
  const modal = document.createElement("section");
  modal.className = "sbs-product-editor-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "商品圖片編輯器");
  modal.innerHTML = `
    <div class="sbs-product-editor-panel">
      <header class="sbs-product-editor-header">
        <h2>商品圖片編輯器</h2>
        <div class="sbs-product-editor-header-actions">
          <button type="button" data-editor-action="undo" disabled>Undo</button>
          <button type="button" data-editor-action="redo" disabled>Redo</button>
          <button type="button" class="sbs-editor-close" data-editor-action="cancel" aria-label="關閉商品圖片編輯器">×</button>
        </div>
      </header>
      <div class="sbs-product-editor-body">
        <div class="sbs-product-editor-main">
          <div class="sbs-editor-stage" data-editor-stage>
            <canvas data-editor-canvas width="${effectiveCompositionSize.width}" height="${effectiveCompositionSize.height}"></canvas>
            <canvas class="sbs-editor-overlay" data-editor-overlay width="${effectiveCompositionSize.width}" height="${effectiveCompositionSize.height}"></canvas>
          </div>
          <p class="sbs-editor-help">拖曳商品移動；四角控制點等比例縮放；上方控制點旋轉。可重疊商品。</p>
          <p class="sbs-editor-status" data-editor-status role="status" aria-live="polite"></p>
        </div>
        <aside class="sbs-product-editor-sidebar">
          <div class="sbs-editor-sidebar-head"><strong>商品圖片</strong><span data-editor-count></span></div>
          <input id="sbs-editor-file" class="sbs-editor-file" data-editor-file type="file" accept="image/png,image/jpeg,image/webp,image/tiff,.tif,.tiff" multiple>
          <label class="sbs-editor-add" for="sbs-editor-file">新增商品圖片</label>
          <button type="button" data-editor-action="select-all">全選／整組操作</button>
          <p class="sbs-editor-reorder-help">拖曳調整圖層順序，由上至下為前至後</p>
          <div class="sbs-editor-list" data-editor-list></div>
        </aside>
      </div>
      <footer class="sbs-product-editor-footer">
        <button type="button" data-editor-action="reset" aria-label="恢復自動排列">恢復自動排列</button>
        <span></span>
        <button type="button" data-editor-action="cancel">取消</button>
        <button type="button" class="sbs-editor-confirm" data-editor-action="confirm">確認</button>
      </footer>
    </div>`;
  document.body.append(modal);

  const resetButton = modal.querySelector('[data-editor-action="reset"]');
  const resetTooltip = document.createElement("div");
  resetTooltip.className = "sbs-editor-tooltip";
  resetTooltip.id = `sbs-editor-tooltip-${Date.now()}`;
  resetTooltip.hidden = true;
  resetTooltip.setAttribute("role", "tooltip");
  const tooltipLineOne = document.createElement("span");
  tooltipLineOne.textContent = "保留目前商品，重新自動排列。";
  const tooltipLineTwo = document.createElement("span");
  tooltipLineTwo.textContent = "現有的位置、縮放及旋轉設定將被重置。";
  resetTooltip.append(tooltipLineOne, tooltipLineTwo);
  modal.append(resetTooltip);
  resetButton.setAttribute("aria-describedby", resetTooltip.id);
  function showResetTooltip() {
    resetTooltip.hidden = false;
    const rect = resetButton.getBoundingClientRect();
    resetTooltip.style.left = `${rect.left + rect.width / 2}px`;
    resetTooltip.style.top = `${Math.max(8, rect.top - resetTooltip.offsetHeight - 10)}px`;
  }
  function hideResetTooltip() { resetTooltip.hidden = true; }
  resetButton.addEventListener("mouseenter", showResetTooltip);
  resetButton.addEventListener("mouseleave", hideResetTooltip);
  resetButton.addEventListener("focus", showResetTooltip);
  resetButton.addEventListener("blur", hideResetTooltip);

  const canvas = modal.querySelector("[data-editor-canvas]");
  const overlay = modal.querySelector("[data-editor-overlay]");
  const main = modal.querySelector(".sbs-product-editor-main");
  const stage = modal.querySelector("[data-editor-stage]");
  const list = modal.querySelector("[data-editor-list]");
  const status = modal.querySelector("[data-editor-status]");
  const count = modal.querySelector("[data-editor-count]");
  const undoButton = modal.querySelector('[data-editor-action="undo"]');
  const redoButton = modal.querySelector('[data-editor-action="redo"]');
  const fileInput = modal.querySelector("[data-editor-file]");
  const canvasContext = canvas.getContext("2d");
  const overlayContext = overlay.getContext("2d");
  const thumbnailUrls = new Map();
  const thumbnailPromises = new Map();
  let stageResizeObserver;
  let selectedIds = new Set();
  let groupMode = false;
  let undoStack = [];
  let redoStack = [];
  let renderToken = 0;
  let gesture = null;
  let closed = false;
  let dragState = null;
  let resolveClosed;
  const closedPromise = new Promise((resolve) => { resolveClosed = resolve; });

  function resizeStage() {
    const mainStyle = getComputedStyle(main);
    const paddingX = parseFloat(mainStyle.paddingLeft) + parseFloat(mainStyle.paddingRight);
    const availableWidth = Math.max(0, main.clientWidth - paddingX);
    const rows = mainStyle.gridTemplateRows.split(" ");
    const availableHeight = Math.max(0, parseFloat(rows[0]) || stage.clientHeight);
    const aspectRatio = effectiveCompositionSize.width / effectiveCompositionSize.height;
    const width = Math.min(effectiveCompositionSize.width, availableWidth, availableHeight * aspectRatio);
    const height = width / aspectRatio;
    if (width > 0 && height > 0) {
      stage.style.aspectRatio = `${effectiveCompositionSize.width} / ${effectiveCompositionSize.height}`;
      stage.style.width = `${width}px`;
      stage.style.height = `${height}px`;
    }
  }

  function createTiffThumbnail(item) {
    if (!isTiffDataUrl(item.dataUrl)) return Promise.resolve(item.dataUrl);
    if (thumbnailUrls.has(item.dataUrl)) return Promise.resolve(thumbnailUrls.get(item.dataUrl));
    if (thumbnailPromises.has(item.dataUrl)) return thumbnailPromises.get(item.dataUrl);
    const promise = decodeProductImageDataUrl(item.dataUrl).then((decoded) => new Promise((resolve, reject) => {
      const canvas = document.createElement("canvas");
      const maxEdge = 128;
      const scale = Math.min(1, maxEdge / Math.max(decoded.intrinsicWidth, decoded.intrinsicHeight));
      canvas.width = Math.max(1, Math.round(decoded.intrinsicWidth * scale));
      canvas.height = Math.max(1, Math.round(decoded.intrinsicHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) { reject(new Error("無法建立 TIFF 縮圖 Canvas。")); return; }
      context.drawImage(decoded.image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) { reject(new Error("TIFF 縮圖建立失敗。")); return; }
        const url = URL.createObjectURL(blob);
        thumbnailUrls.set(item.dataUrl, url);
        resolve(url);
      }, "image/png");
    })).finally(() => thumbnailPromises.delete(item.dataUrl));
    thumbnailPromises.set(item.dataUrl, promise);
    return promise;
  }

  function setStatus(message) { status.textContent = message; }
  function pushHistory(previous) {
    undoStack.push(clone(previous));
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }
  function updateHistoryButtons() {
    undoButton.disabled = undoStack.length === 0;
    redoButton.disabled = redoStack.length === 0;
  }
  function replaceDraft(next, previous = draft) {
    pushHistory(previous);
    draft.width = next.width; draft.height = next.height; draft.items = next.items;
    render(); renderList();
  }
  function renderList() {
    count.textContent = `${draft.items.length} / 3`;
    list.replaceChildren();
    const indicator = document.createElement("div");
    indicator.className = "sbs-editor-drop-indicator";
    indicator.hidden = true;
    list.append(indicator);
    [...draft.items].sort((a, b) => b.zIndex - a.zIndex).forEach((item) => {
      const row = document.createElement("div");
      row.className = `sbs-editor-item${selectedIds.has(item.id) ? " is-selected" : ""}`;
      row.draggable = true;
      row.dataset.itemId = item.id;
      const grip = document.createElement("span");
      grip.className = "sbs-editor-grip";
      grip.setAttribute("aria-hidden", "true");
      grip.title = "拖曳調整圖層順序";
      const thumb = document.createElement("img"); thumb.alt = "";
      createTiffThumbnail(item).then((src) => {
        if (thumb.isConnected) thumb.src = src;
      }).catch(() => {
        if (thumb.isConnected) thumb.removeAttribute("src");
      });
      const name = document.createElement("span"); name.textContent = item.sourceName || item.id;
      const select = document.createElement("button"); select.type = "button"; select.textContent = "選取"; select.setAttribute("aria-label", `選取 ${item.sourceName || item.id}`);
      const replace = document.createElement("button"); replace.type = "button"; replace.textContent = "替換"; replace.setAttribute("aria-label", `替換 ${item.sourceName || item.id}`);
      const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "刪除"; remove.setAttribute("aria-label", `刪除 ${item.sourceName || item.id}`);
      select.addEventListener("click", () => { selectedIds = new Set([item.id]); renderList(); drawOverlay(); });
      replace.addEventListener("click", () => replaceItem(item.id));
      remove.addEventListener("click", () => removeItem(item.id));
      row.addEventListener("click", (event) => { if (event.target === row || event.target === thumb || event.target === name) { selectedIds = new Set([item.id]); renderList(); drawOverlay(); } });
      row.addEventListener("dragstart", (event) => {
        dragState = { sourceId: item.id, insertionIndex: null };
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", item.id);
        row.classList.add("is-dragging");
      });
      row.addEventListener("dragend", clearDragState);
      row.append(grip, thumb, name, select, replace, remove); list.append(row);
    });
    updateHistoryButtons();
  }
  function clearDragState() {
    dragState = null;
    list.querySelectorAll(".is-dragging").forEach((row) => row.classList.remove("is-dragging"));
    const indicator = list.querySelector(".sbs-editor-drop-indicator");
    if (indicator) indicator.hidden = true;
  }
  function updateDropIndicator(clientY) {
    if (!dragState) return;
    const rows = [...list.querySelectorAll(".sbs-editor-item:not(.is-dragging)")];
    const insertionIndex = rows.findIndex((row) => clientY < row.getBoundingClientRect().top + row.getBoundingClientRect().height / 2);
    dragState.insertionIndex = insertionIndex < 0 ? rows.length : insertionIndex;
    const indicator = list.querySelector(".sbs-editor-drop-indicator");
    if (!indicator) return;
    const reference = rows[dragState.insertionIndex];
    const listRect = list.getBoundingClientRect();
    const top = reference
      ? reference.getBoundingClientRect().top - listRect.top - 4
      : rows.length
        ? rows[rows.length - 1].getBoundingClientRect().bottom - listRect.top + 4
        : 0;
    indicator.style.top = `${Math.max(0, top)}px`;
    indicator.hidden = false;
  }
  function drawOverlay() {
    overlayContext.clearRect(0, 0, effectiveCompositionSize.width, effectiveCompositionSize.height);
    overlayContext.save(); overlayContext.lineWidth = 1.5; overlayContext.setLineDash([6, 5]); overlayContext.strokeStyle = "rgba(238,77,45,.8)";
    if ([...selectedIds].some((id) => draft.items.some((item) => item.id === id))) {
      const chosen = draft.items.filter((item) => selectedIds.has(item.id));
      const group = groupMode || chosen.length > 1 ? groupBounds(chosen) : null;
      if (group) { overlayContext.strokeRect(group.x, group.y, group.width, group.height); }
      chosen.forEach((item) => {
        const corners = itemCorners(item);
        overlayContext.beginPath(); overlayContext.moveTo(...corners[0]); corners.slice(1).forEach((point) => overlayContext.lineTo(...point)); overlayContext.closePath(); overlayContext.stroke();
        if (!groupMode && chosen.length === 1) {
          const top = [(corners[0][0] + corners[1][0]) / 2, (corners[0][1] + corners[1][1]) / 2];
          const handle = rotationHandle(item);
          overlayContext.setLineDash([]); overlayContext.beginPath(); overlayContext.moveTo(...top); overlayContext.lineTo(...handle); overlayContext.stroke();
          [[...corners[0], "nw"], [...corners[1], "ne"], [...corners[2], "se"], [...corners[3], "sw"]].forEach(([x, y]) => { overlayContext.fillStyle = "#f7a32b"; overlayContext.fillRect(x - 5, y - 5, 10, 10); });
          overlayContext.beginPath(); overlayContext.arc(handle[0], handle[1], 6, 0, Math.PI * 2); overlayContext.fill();
        }
      });
      const center = group ?? { centerX: chosen[0]?.x, centerY: chosen[0]?.y };
      overlayContext.setLineDash([3, 5]); overlayContext.strokeStyle = "rgba(255,195,60,.9)";
      if (Math.abs(center.centerX - effectiveCompositionSize.width / 2) <= DEFAULT_SNAP_THRESHOLD) { overlayContext.beginPath(); overlayContext.moveTo(effectiveCompositionSize.width / 2, 0); overlayContext.lineTo(effectiveCompositionSize.width / 2, effectiveCompositionSize.height); overlayContext.stroke(); }
      if (Math.abs(center.centerY - effectiveCompositionSize.height / 2) <= DEFAULT_SNAP_THRESHOLD) { overlayContext.beginPath(); overlayContext.moveTo(0, effectiveCompositionSize.height / 2); overlayContext.lineTo(effectiveCompositionSize.width, effectiveCompositionSize.height / 2); overlayContext.stroke(); }
    }
    overlayContext.restore();
  }
  async function render() {
    const token = ++renderToken;
    drawCheckerboard(canvasContext, effectiveCompositionSize);
    try {
      await renderProductComposition(canvasContext, draft, { x: 0, y: 0, width: effectiveCompositionSize.width, height: effectiveCompositionSize.height }, { compositionSize: effectiveCompositionSize });
      if (token === renderToken) drawOverlay();
    } catch (error) { if (token === renderToken) setStatus(error.message); }
  }
  function pointerPoint(event) { const rect = overlay.getBoundingClientRect(); return { x: (event.clientX - rect.left) * effectiveCompositionSize.width / rect.width, y: (event.clientY - rect.top) * effectiveCompositionSize.height / rect.height }; }
  function hitItem(point) {
    return [...draft.items].sort((a, b) => b.zIndex - a.zIndex).find((item) => {
      const dx = point.x - item.x; const dy = point.y - item.y; const cos = Math.cos(-item.rotation); const sin = Math.sin(-item.rotation); const x = dx * cos - dy * sin; const y = dx * sin + dy * cos; const size = getEffectiveSize(item); return Math.abs(x) <= size.width / 2 && Math.abs(y) <= size.height / 2;
    });
  }
  function selectedItems() { return draft.items.filter((item) => selectedIds.has(item.id)); }
  function snap(value, target) { return Math.abs(value - target) <= DEFAULT_SNAP_THRESHOLD ? target : value; }
  function pointerMode(point) {
    const chosen = selectedItems();
    if (chosen.length !== 1 || groupMode) return "move";
    const item = chosen[0]; const top = rotationHandle(item);
    if (Math.hypot(point.x - top[0], point.y - top[1]) < 18) return "rotate";
    if (itemCorners(item).some(([x, y]) => Math.hypot(point.x - x, point.y - y) < 18)) return "scale";
    return "move";
  }
  overlay.addEventListener("pointerdown", (event) => {
    const point = pointerPoint(event);
    const chosen = selectedItems();
    const rotationTarget = chosen.length === 1 && !groupMode && Math.hypot(point.x - rotationHandle(chosen[0])[0], point.y - rotationHandle(chosen[0])[1]) < 18;
    const hit = rotationTarget ? chosen[0] : hitItem(point);
    if (!hit) { selectedIds.clear(); renderList(); drawOverlay(); return; }
    if (groupMode) selectedIds = new Set(draft.items.map((item) => item.id));
    else if (!selectedIds.has(hit.id) || chosen.length > 1) selectedIds = new Set([hit.id]);
    const mode = rotationTarget ? "rotate" : pointerMode(point); const activeItems = selectedItems();
    gesture = { mode, startPoint: point, before: clone(draft), startItems: activeItems.map(clone), center: groupBounds(activeItems), item: hit, anchorAngle: Math.atan2(point.y - hit.y, point.x - hit.x) - hit.rotation, startDistance: Math.hypot(point.x - hit.x, point.y - hit.y) };
    overlay.setPointerCapture(event.pointerId); renderList(); drawOverlay();
  });
  overlay.addEventListener("pointermove", (event) => {
    if (!gesture) return; const point = pointerPoint(event); const before = gesture.before;
    if (gesture.mode === "move") {
      const dx = point.x - gesture.startPoint.x; const dy = point.y - gesture.startPoint.y; const moved = constrainGroupMove(gesture.startItems, dx, dy, effectiveCompositionSize); moved.forEach((item) => { item.x = snap(item.x, effectiveCompositionSize.width / 2); item.y = snap(item.y, effectiveCompositionSize.height / 2); });
      draft.items = draft.items.map((item) => moved.find((candidate) => candidate.id === item.id) ?? item);
    } else if (gesture.mode === "scale") {
      const factor = Math.hypot(point.x - gesture.center.centerX, point.y - gesture.center.centerY) / Math.max(1, Math.hypot(gesture.startPoint.x - gesture.center.centerX, gesture.startPoint.y - gesture.center.centerY));
      const scaled = gesture.startItems.length > 1 ? constrainGroupScale(gesture.startItems, factor, gesture.center, effectiveCompositionSize) : [constrainScale(gesture.item, gesture.item.scale * factor, effectiveCompositionSize)];
      draft.items = draft.items.map((item) => scaled.find((candidate) => candidate.id === item.id) ?? item);
    } else {
      const angle = Math.atan2(point.y - gesture.item.y, point.x - gesture.item.x) - gesture.anchorAngle;
      const rotated = clampRotation(gesture.item, angle, effectiveCompositionSize);
      draft.items = draft.items.map((item) => item.id === gesture.item.id ? rotated : item);
    }
    if (!compositionWithin(draft.items, effectiveCompositionSize)) draft.items = before.items;
    render();
  });
  function finishGesture() { if (!gesture) return; const before = gesture.before; const changed = JSON.stringify(before) !== JSON.stringify(draft); if (changed) pushHistory(before); gesture = null; renderList(); }
  overlay.addEventListener("pointerup", finishGesture); overlay.addEventListener("pointercancel", finishGesture); overlay.addEventListener("lostpointercapture", finishGesture);

  async function addFiles(files) {
    const incoming = [...files]; if (!incoming.length) return;
    if (draft.items.length + incoming.length > 3) { setStatus("最多只能有 3 張商品圖片，未加入超過上限的圖片。"); return; }
    try {
      const sources = []; for (const file of incoming) sources.push(await sourceFromFile(file));
      const before = clone(draft);
      if (draft.items.length === 0) draft.items = autoArrangeProducts(sources, { size: effectiveCompositionSize }).items;
      else draft.items.push(...sources.map((source) => fitNewItem(source, draft.items, effectiveCompositionSize)));
      pushHistory(before); selectedIds = new Set(sources.map((source) => source.id)); setStatus(`已加入 ${sources.length} 張商品圖片。`); renderList(); render();
    } catch (error) { setStatus(error.message); }
  }
  async function replaceItem(id) {
    const target = draft.items.find((item) => item.id === id); if (!target) return;
    const input = document.createElement("input"); input.type = "file"; input.accept = "image/png,image/jpeg,image/webp,image/tiff,.tif,.tiff";
    input.addEventListener("change", async () => { const file = input.files?.[0]; if (!file) return; try {
      const source = await sourceFromFile(file); const before = clone(draft); const oldSize = getEffectiveSize(target); const scale = Math.min(oldSize.width / source.alphaBounds.width, oldSize.height / source.alphaBounds.height);
      const replacement = constrainScale({ ...source, id: target.id, x: target.x, y: target.y, rotation: target.rotation, zIndex: target.zIndex, scale }, scale, effectiveCompositionSize);
      draft.items = draft.items.map((item) => item.id === id ? replacement : item); pushHistory(before); setStatus(`已替換：${file.name}`); renderList(); render();
    } catch (error) { setStatus(error.message); } }, { once: true }); input.click();
  }
  function removeItem(id) { const before = clone(draft); draft.items = draft.items.filter((item) => item.id !== id); selectedIds.delete(id); pushHistory(before); setStatus("已刪除商品圖片。"); renderList(); render(); }
  function reorder(sourceId, insertionIndex) {
    if (!sourceId || !Number.isInteger(insertionIndex)) return;
    const before = clone(draft);
    const displayed = [...draft.items].sort((a, b) => b.zIndex - a.zIndex);
    const sourceIndex = displayed.findIndex((item) => item.id === sourceId);
    if (sourceIndex < 0) return;
    const [source] = displayed.splice(sourceIndex, 1);
    // insertionIndex 已由排除來源列的清單計算，不能再次扣除來源索引。
    const targetIndex = insertionIndex;
    if (targetIndex === sourceIndex) return;
    displayed.splice(Math.max(0, Math.min(targetIndex, displayed.length)), 0, source);
    displayed.forEach((item, index) => { item.zIndex = displayed.length - index - 1; });
    draft.items = displayed;
    pushHistory(before); renderList(); render();
  }
  function reset() { const before = clone(draft); draft.items = draft.items.length ? autoArrangeProducts(compositionSources(draft.items), { size: effectiveCompositionSize, gap: DEFAULT_COMPOSITION_GAP }).items : []; pushHistory(before); selectedIds.clear(); setStatus("已恢復目前商品的初始排列。"); renderList(); render(); }
  function undo() { if (!undoStack.length) return false; redoStack.push(clone(draft)); const previous = undoStack.pop(); draft.width = previous.width; draft.height = previous.height; draft.items = previous.items; selectedIds.clear(); renderList(); render(); return true; }
  function redo() { if (!redoStack.length) return false; undoStack.push(clone(draft)); const next = redoStack.pop(); draft.width = next.width; draft.height = next.height; draft.items = next.items; selectedIds.clear(); renderList(); render(); return true; }
  function handleKeydown(event) {
    if (closed) return;
    if (event.key === "Escape") { event.preventDefault(); close(false); return; }
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target?.isContentEditable) return;
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
    const handled = event.shiftKey ? redo() : undo();
    if (handled) event.preventDefault();
  }
  function close(commit) {
    if (closed) return; closed = true;
    document.removeEventListener("keydown", handleKeydown);
    window.removeEventListener("resize", resizeStage);
    stageResizeObserver?.disconnect();
    thumbnailUrls.forEach((url) => URL.revokeObjectURL(url));
    clearDragState();
    if (commit) { try { const valid = validateComposition(clone(draft), effectiveCompositionSize); onConfirm?.(valid); } catch (error) { closed = false; setStatus(error.message); return; } }
    modal.remove();
    resolveClosed({ committed: commit });
  }
  modal.querySelectorAll('[data-editor-action="cancel"]').forEach((button) => button.addEventListener("click", () => close(false)));
  modal.querySelector('[data-editor-action="confirm"]').addEventListener("click", () => close(true));
  resetButton.addEventListener("click", reset);
  undoButton.addEventListener("click", undo); redoButton.addEventListener("click", redo);
  modal.querySelector('[data-editor-action="select-all"]').addEventListener("click", () => { groupMode = !groupMode; selectedIds = groupMode ? new Set(draft.items.map((item) => item.id)) : new Set(); setStatus(groupMode ? "已啟用整組操作。" : "已關閉整組操作。"); drawOverlay(); renderList(); });
  fileInput.addEventListener("change", () => { const files = [...fileInput.files]; fileInput.value = ""; addFiles(files); });
  list.addEventListener("dragover", (event) => { if (!dragState) return; event.preventDefault(); updateDropIndicator(event.clientY); });
  list.addEventListener("drop", (event) => {
    if (!dragState) return;
    event.preventDefault();
    const { sourceId, insertionIndex } = dragState;
    clearDragState();
    reorder(sourceId, insertionIndex);
  });
  document.addEventListener("keydown", handleKeydown);
  modal.addEventListener("click", (event) => { if (event.target === modal) close(false); });
  resizeStage();
  stageResizeObserver = new ResizeObserver(resizeStage);
  stageResizeObserver.observe(main);
  window.addEventListener("resize", resizeStage);
  renderList(); await render();
  modal.querySelector('[data-editor-action="cancel"]').focus();
  return { close: () => close(false), confirm: () => close(true), closed: closedPromise, getDraft: () => clone(draft) };
}
