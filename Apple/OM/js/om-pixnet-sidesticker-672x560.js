import { createInitialState, renderLayoutToCanvas } from "../../shared/js/layout-engine.js";
import { createPreviewController } from "../../shared/js/preview.js";
import { mountControls } from "../../shared/js/controls.js";
import { openProductCompositionEditor } from "../../shared/js/product-composition-editor.js";
import { loadBanwordRules } from "../../../js/banwords.js";
import { LAYOUT_03_PIXNET_SIDESTICKER_672X560 } from "./layout-03-pixnet-sidesticker-672x560.js";

const layout = LAYOUT_03_PIXNET_SIDESTICKER_672X560;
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
  const mounted = mountControls(mounts.controls, {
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
    onExport: () => {},
    exportStatus: "",
    banwordRules: window.omBanwordRules,
    banwordLoadError: window.omBanwordError
  });
  // shared controls currently creates the common export footer; OM standalone Viewer does not expose download UI.
  mounted.root.querySelector(".obn-primary-button")?.remove();
  mounted.root.querySelector(".obn-control-status")?.remove();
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
setStatus("可校稿：對位圖不會進入正式 Renderer。", false);
