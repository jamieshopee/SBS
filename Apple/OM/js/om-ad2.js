import { createInitialState, getStyleData } from "../../shared/js/layout-engine.js";
import { createPreviewController } from "../../shared/js/preview.js";
import { mountControls } from "../../shared/js/controls.js";
import { openProductCompositionEditor } from "../../shared/js/product-composition-editor.js";
import { loadBanwordRules } from "../../../js/banwords.js";
import { LAYOUT_01_AD2_BOTTOMSTORY } from "./layout-01-ad2-bottomstory.js";

const layout = LAYOUT_01_AD2_BOTTOMSTORY;
const styleId = "default";
const compositionSize = layout.productImage.compositionSize;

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

async function downloadJpg() {
  setStatus("正在產生 JPG…");
  try {
    const canvas = await new Promise((resolve, reject) => {
      const temp = document.createElement("canvas");
      import("../../shared/js/layout-engine.js").then(({ renderLayoutToCanvas }) =>
        renderLayoutToCanvas({ layout, styleId, state }).then(resolve, reject));
    });
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) throw new Error("JPG 產生失敗。");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Ad2_Bottomstory_640x320.jpg";
    link.click();
    setStatus(`JPG 已產生：${(blob.size / 1024).toFixed(1)} KB（${blob.size < 400 * 1024 ? "小於 400 KB" : "超過 400 KB"}）`, blob.size >= 400 * 1024);
  } catch (error) { setStatus(`輸出失敗：${error.message}`, true); }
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
    onEditProductComposition: editComposition,
    onProductScaleChange: () => {},
    onImportFile: () => {}, onImportJson: () => {},
    importStatus: "OM 初版暫不串接 Excel／Workspace 匯入",
    onReset: () => { state = createInitialState(layout, styleId); workspace = structuredClone(state); mountCurrentControls(); requestRender(); },
    onExport: downloadJpg,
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
setStatus("可校稿：對位圖不會進入正式 JPG 輸出。", false);
