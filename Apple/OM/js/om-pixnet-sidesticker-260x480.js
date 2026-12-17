import { createInitialState, renderLayoutToCanvas } from "../../shared/js/layout-engine.js";
import { createPreviewController } from "../../shared/js/preview.js";
import { mountControls } from "../../shared/js/controls.js";
import { openProductCompositionEditor } from "../../shared/js/product-composition-editor.js";
import { encodeStandalonePng, ensureExportVendors } from "../../shared/js/export.js";
import { loadBanwordRules } from "../../../js/banwords.js";
import { LAYOUT_02_PIXNET_SIDESTICKER_260X480 } from "./layout-02-pixnet-sidesticker-260x480.js";

const layout = LAYOUT_02_PIXNET_SIDESTICKER_260X480;
const styleId = "default";
const compositionSize = layout.productImage.compositionSize;
const PNG_MAX_BYTES = 150 * 1024;

async function loadRules() {
  try {
    const response = await fetch("../../shared/vendor/xlsx.full.min.js");
    const source = await response.text();
    const script = document.createElement("script");
    script.textContent = source;
    document.head.append(script);
    return { rules: await loadBanwordRules(globalThis.XLSX), error: null };
  } catch (error) {
    return { rules: null, error: error instanceof Error ? error.message : "禁用詞資料載入失敗。" };
  }
}

const mounts = {
  preview: document.querySelector("[data-om-preview]"),
  controls: document.querySelector("[data-om-controls]")
};
const status = document.querySelector("[data-om-status]");
const overlayToggle = document.querySelector("[data-om-overlay]");
const overlayOpacity = document.querySelector("[data-om-opacity]");
const overlaySrc = layout.alignmentOverlaySrc.href;
let state = createInitialState(layout, styleId);
let workspace = structuredClone(state);
let preview;
let controls;
let compositionEditorOpen = false;

function requestRender() { return preview.render({ layout, styleId, state }); }

function setStatus(message, error = false) {
  status.textContent = message;
  status.classList.toggle("is-error", error);
}

function addOverlay(canvas) {
  const wrap = document.createElement("div");
  wrap.className = "om-canvas-wrap";
  canvas.parentNode?.replaceChild(wrap, canvas);
  wrap.append(canvas);
  const overlay = document.createElement("img");
  overlay.className = "om-overlay";
  overlay.src = overlaySrc;
  overlay.alt = "對位圖（僅供校稿）";
  overlay.hidden = !overlayToggle.checked;
  overlay.style.opacity = String(Number(overlayOpacity.value) / 100);
  wrap.append(overlay);
}

function triggerDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

async function downloadPng() {
  setStatus("正在產生 PNG…");
  try {
    const canvas = await renderLayoutToCanvas({ layout, styleId, state });
    await ensureExportVendors();
    const result = await encodeStandalonePng(canvas, PNG_MAX_BYTES);
    triggerDownload(result.blob, "pixnet_sidesticker_260x480.png");
    const size = result.bytes + " bytes（" + (result.bytes / 1024).toFixed(1) + " KB）";
    if (result.withinLimit) {
      setStatus("PNG 已產生：" + size + "，符合小於 150 KB。" + (result.warning ? " " + result.warning : ""), false);
    } else {
      setStatus("PNG 已產生：" + size + "，超過 150 KB，需人工壓縮。" + (result.warning ? " " + result.warning : ""), true);
    }
  } catch (error) {
    setStatus("PNG 輸出失敗，沒有可下載的有效圖片：" + error.message, true);
  }
}

async function editComposition() {
  if (compositionEditorOpen) return;
  compositionEditorOpen = true;
  try {
    await openProductCompositionEditor({
      initialComposition: state.productComposition,
      legacyProductImage: state.productImage,
      compositionSize,
      onConfirm: (composition) => {
        state.productComposition = structuredClone(composition);
        state.productImage = null;
        workspace.productComposition = structuredClone(composition);
        workspace.productImage = null;
        mountCurrentControls();
        requestRender();
      }
    });
  } finally { compositionEditorOpen = false; }
}

function mountCurrentControls() {
  const hasProductComposition = Boolean(state.productComposition?.items?.length);
  controls = mountControls(mounts.controls, {
    layout, state, productScaleLimit: 1, hasProductComposition,
    onChange: requestRender,
    onTextChange: (id, value) => { workspace.text[id] = value; },
    onColorChange: (id, value) => { workspace.colors[id] = value; },
    onLogoModeChange: (value) => { workspace.logoMode = value; },
    onCtaChange: (value) => { workspace.cta = { ...value, text: layout.cta.defaultText }; },
    onEditProductComposition: editComposition,
    onProductScaleChange: () => {},
    onImportFile: () => {}, onImportJson: () => {},
    importStatus: "OM 初版暫不串接 Excel／Workspace 匯入",
    onReset: () => { state = createInitialState(layout, styleId); workspace = structuredClone(state); mountCurrentControls(); requestRender(); },
    onExport: downloadPng,
    exportStatus: "",
    banwordRules: window.omBanwordRules,
    banwordLoadError: window.omBanwordError
  });
}

overlayToggle.addEventListener("change", () => {
  const overlay = document.querySelector(".om-overlay");
  if (overlay) overlay.hidden = !overlayToggle.checked;
});
overlayOpacity.addEventListener("input", () => {
  const overlay = document.querySelector(".om-overlay");
  if (overlay) overlay.style.opacity = String(Number(overlayOpacity.value) / 100);
});

const loaded = await loadRules();
window.omBanwordRules = loaded.rules;
window.omBanwordError = loaded.error;
preview = createPreviewController(mounts.preview, { onRendered: addOverlay });
mountCurrentControls();
await requestRender();
setStatus("可校稿：對位圖不會進入正式 PNG 輸出。", false);
