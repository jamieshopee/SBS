import { LAYOUT_01_AD2_BOTTOMSTORY } from "./layout-01-ad2-bottomstory.js";
import { LAYOUT_02_PIXNET_SIDESTICKER_260X480 } from "./layout-02-pixnet-sidesticker-260x480.js";
import { LAYOUT_03_PIXNET_SIDESTICKER_672X560 } from "./layout-03-pixnet-sidesticker-672x560.js";
import { LAYOUT_04_TABOOLA_1067X600 } from "./layout-04-taboola-1067x600.js";
import { LAYOUT_05_TABOOLA_1067X1067 } from "./layout-05-taboola-1067x1067.js";
import { LAYOUT_06_GOOGLE_PMAX_960X1200 } from "./layout-06-google-pmax-960x1200.js";
import { LAYOUT_07_GOOGLE_PMAX_1200X628 } from "./layout-07-google-pmax-1200x628.js";
import { LAYOUT_08_GOOGLE_PMAX_1200X1200 } from "./layout-08-google-pmax-1200x1200.js";
import { LAYOUT_09_CPAS_1080X1080 } from "./layout-09-cpas-1080x1080.js";
import { createInitialState, getStyleData } from "../../shared/js/layout-engine.js";
import { getCompositionScaleLimit } from "../../shared/js/product-composition.js";
import { createPreviewController } from "../../shared/js/preview.js";
import { mountControls } from "../../shared/js/controls.js";
import { openProductCompositionEditor } from "../../shared/js/product-composition-editor.js";
import { applyBanwordsToValues, loadBanwordRules } from "../../../js/banwords.js";
import { parseOmWorkOrderCandidate } from "./work-order-import.js";
import { validateTextValues } from "../../shared/js/text-validation.js";
import { exportWorkspace } from "../../shared/js/export.js";
import {
  getWorkspaceFileName,
  parseWorkspaceJson,
  serializeWorkspace
} from "./workspace-json.js";
import { getOutputConfig } from "./export-config.js";
import { openAddPlacementModal } from "../../shared/js/add-placement-modal.js";

const LAYOUTS = Object.freeze([
  LAYOUT_01_AD2_BOTTOMSTORY,
  LAYOUT_02_PIXNET_SIDESTICKER_260X480,
  LAYOUT_03_PIXNET_SIDESTICKER_672X560,
  LAYOUT_04_TABOOLA_1067X600,
  LAYOUT_05_TABOOLA_1067X1067,
  LAYOUT_06_GOOGLE_PMAX_960X1200,
  LAYOUT_07_GOOGLE_PMAX_1200X628,
  LAYOUT_08_GOOGLE_PMAX_1200X1200,
  LAYOUT_09_CPAS_1080X1080
]);
const CONSOLE_STYLE_ID = "om-default";
const LAYOUT_STYLE_ID = "default";
const COMPOSITION_SIZE = Object.freeze({ width: 657, height: 486 });
const SCALABLE_LAYOUT_IDS = new Set([
  LAYOUT_03_PIXNET_SIDESTICKER_672X560.id,
  LAYOUT_05_TABOOLA_1067X1067.id,
  LAYOUT_06_GOOGLE_PMAX_960X1200.id,
  LAYOUT_08_GOOGLE_PMAX_1200X1200.id
]);
const STYLESHEET_URL = new URL("../../shared/css/online-bn.css", import.meta.url);
const SHEETJS_URL = new URL("../../shared/vendor/xlsx.full.min.js", import.meta.url);

function isScalableLayout(layout) {
  return SCALABLE_LAYOUT_IDS.has(layout?.id);
}

async function loadRules() {
  try {
    const script = document.createElement("script");
    script.src = SHEETJS_URL.href;
    await new Promise((resolve, reject) => {
      script.addEventListener("load", resolve, { once: true });
      script.addEventListener("error", () => reject(new Error("Excel 解析器載入失敗。")), { once: true });
      document.head.append(script);
    });
    return { rules: await loadBanwordRules(globalThis.XLSX), error: null };
  } catch (error) {
    return { rules: null, error: error instanceof Error ? error.message : "禁用詞資料載入失敗。" };
  }
}

async function ensureStylesheet() {
  if (document.querySelector("link[data-om-console-stylesheet]")) return;
  await new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLESHEET_URL.href;
    link.dataset.omConsoleStylesheet = "true";
    link.addEventListener("load", resolve, { once: true });
    link.addEventListener("error", () => reject(new Error("OM 控制台樣式表載入失敗。")), { once: true });
    document.head.append(link);
  });
}

function createWorkspace() {
  const first = createInitialState(LAYOUTS[0], LAYOUT_STYLE_ID);
  const textIds = [...new Set(LAYOUTS.flatMap((layout) => layout.textOrder))];
  const colors = Object.assign({}, ...LAYOUTS.map((layout) => getStyleData(layout, LAYOUT_STYLE_ID)?.defaultColors ?? {}));
  return {
    text: Object.fromEntries(textIds.map((id) => [id, ""])),
    colors,
    logoMode: first.logoMode,
    productImage: null,
    productComposition: null,
    productScales: Object.fromEntries(LAYOUTS.map((layout) => [layout.id, 1])),
    cta: first.cta ? { ...first.cta } : null,
    vendorName: "",
    outputs: {},
    workOrder: null
  };
}

export async function mountOm({ styleId, mounts }) {
  if (styleId !== CONSOLE_STYLE_ID) throw new Error(`OM 不支援的樣式：${styleId}。`);
  await ensureStylesheet();
  document.querySelector("#item-column-title").textContent = "ＯＭ";

  const { rules, error: banwordLoadError } = await loadRules();
  let banwordRules = rules;
  let activeLayout = null;
  let state = null;
  let workspace = createWorkspace();
  let preview = null;
  let controls = null;
  let compositionEditorOpen = false;
  let previewWheelLockedUntil = 0;
  let previewWheelBusy = false;
  let pending = Promise.resolve();
  let visibleLayouts = [...LAYOUTS];
  let importStatus = banwordLoadError ? `禁用詞資料載入失敗：${banwordLoadError}` : "尚未匯入檔案";
  let hasImportedFile = false;
  let importedSourceName = null;
  const buttons = new Map();
  const itemActions = mounts.itemActions ?? document.querySelector("#item-actions");

  const requestRender = () => {
    pending = pending.then(() => preview.render({ layout: activeLayout, styleId: LAYOUT_STYLE_ID, state }));
    return pending;
  };

  function createState(layout) {
    const next = createInitialState(layout, LAYOUT_STYLE_ID);
    next.text = Object.fromEntries(layout.textOrder.map((id) => [id, workspace.text[id] ?? ""]));
    next.colors = { ...next.colors, ...workspace.colors };
    next.logoMode = workspace.logoMode;
    if (next.productImage !== undefined) {
      next.productImage = structuredClone(workspace.productImage);
      next.productComposition = workspace.productComposition === null
        ? null
        : structuredClone(workspace.productComposition);
      if (layout.productImage.scaling) next.productScale = workspace.productScales[layout.id] ?? 1;
    }
    if (next.cta !== undefined && workspace.cta) {
      next.cta = { ...next.cta, ...workspace.cta, text: layout.cta.defaultText };
    }
    return next;
  }

  function renderLayoutList() {
    visibleLayouts.forEach((layout, index) => {
      const button = buttons.get(layout.id);
      button.textContent = `${String(index + 1).padStart(2, "0")}_${layout.name.replace(/^\d+_/, "")}`;
    });
    mounts.layoutList.replaceChildren(...visibleLayouts.map((layout) => buttons.get(layout.id)));
    buttons.forEach((button, id) => {
      if (id === activeLayout?.id) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function setVisibleLayouts(selectedLayoutIds) {
    const selected = new Set(selectedLayoutIds ?? []);
    visibleLayouts = selected.size === 0
      ? [...LAYOUTS]
      : (selectedLayoutIds ?? [])
        .map((layoutId) => LAYOUTS.find((layout) => layout.id === layoutId))
        .filter(Boolean);
    renderLayoutList();
  }

  function getAvailableLayouts() {
    const visibleIds = new Set(visibleLayouts.map((layout) => layout.id));
    return LAYOUTS.filter((layout) => !visibleIds.has(layout.id));
  }

  function updateAddPlacementAction() {
    if (!itemActions) return;
    itemActions.replaceChildren();
    const availableLayouts = getAvailableLayouts();
    if (!hasImportedFile || availableLayouts.length === 0) {
      mounts.itemActions.hidden = true;
      return;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "obn-secondary-button";
    button.textContent = "＋ 增加版位";
    button.addEventListener("click", () => {
      openAddPlacementModal(getAvailableLayouts()).then((selectedLayoutIds) => {
        if (selectedLayoutIds.length === 0) return;
        const selectedIds = new Set(selectedLayoutIds);
        const visibleIds = new Set(visibleLayouts.map((layout) => layout.id));
        const firstAddedLayout = LAYOUTS.find((layout) => selectedIds.has(layout.id));
        visibleLayouts = [
          ...visibleLayouts,
          ...LAYOUTS.filter((layout) => selectedIds.has(layout.id) && !visibleIds.has(layout.id))
        ];
        renderLayoutList();
        updateAddPlacementAction();
        if (firstAddedLayout) {
          activate(firstAddedLayout).catch((error) => {
            console.error("OM 增加版位後切換失敗。", error);
          });
        }
      }).catch((error) => console.error("OM 增加版位視窗操作失敗。", error));
    });
    itemActions.append(button);
    itemActions.hidden = false;
  }

  function setImportStatus(value) {
    importStatus = value;
    controls?.setImportStatus(value);
  }

  async function importWorkOrder(file) {
    if (banwordLoadError || !banwordRules) {
      setImportStatus(`禁用詞資料尚未成功載入，無法匯入：${banwordLoadError ?? "未知錯誤"}`);
      return;
    }
    setImportStatus(`正在匯入：${file.name}`);
    try {
      const XLSX = globalThis.XLSX;
      const candidate = await parseOmWorkOrderCandidate(file, XLSX);
      const banwordResult = applyBanwordsToValues(candidate.text, banwordRules);
      const checkedText = banwordResult.text;
      LAYOUTS.forEach((layout) => validateTextValues(checkedText, layout.textOrder.map((fieldId) => layout.text[fieldId])));
      workspace.text = { ...workspace.text, ...checkedText };
      workspace.vendorName = checkedText.vendorName ?? "";
      workspace.colors = { ...workspace.colors, ...candidate.colors };
      workspace.outputs = candidate.outputs;
      workspace.workOrder = {
        sourceName: file.name,
        status: "",
        vendorName: checkedText.vendorName ?? "",
        productFileName: candidate.productFileName,
        text: structuredClone(checkedText),
        colors: structuredClone(candidate.colors),
        selectedLayoutIds: [...candidate.selectedLayoutIds],
        outputs: structuredClone(candidate.outputs)
      };
      importedSourceName = file.name;
      hasImportedFile = true;
      setVisibleLayouts(candidate.selectedLayoutIds);
      updateAddPlacementAction();
      if (visibleLayouts.length === 0) setVisibleLayouts([]);
      if (!visibleLayouts.some((layout) => layout.id === activeLayout.id)) {
        await activate(visibleLayouts[0]);
      } else {
        state = createState(activeLayout);
        mountCurrentControls();
        await requestRender();
      }
      const warningText = banwordResult.warnings
        .map(({ fieldId, messages }) => `${fieldId}：${messages.join("；")}`)
        .join("；");
      const status = warningText ? `已匯入：${file.name}；${warningText}` : `已匯入：${file.name}`;
      workspace.workOrder.status = status;
      setImportStatus(status);
    } catch (error) {
      setImportStatus(error instanceof Error ? error.message : "Excel 工單匯入失敗。");
    }
  }

  async function importWorkspace(file) {
    if (banwordLoadError || !banwordRules) {
      setImportStatus(`禁用詞資料尚未成功載入，無法匯入：${banwordLoadError ?? "未知錯誤"}`);
      return;
    }
    setImportStatus(`正在匯入：${file.name}`);
    try {
      const candidate = parseWorkspaceJson(await file.text(), {
        currentStyleId: styleId,
        getLayout: (layoutId) => LAYOUTS.find((layout) => layout.id === layoutId) ?? null,
        layoutIds: LAYOUTS.map((layout) => layout.id),
        banwordRules
      });
      workspace = structuredClone(candidate.workspace);
      importedSourceName = candidate.sourceName;
      hasImportedFile = true;
      setVisibleLayouts(candidate.visibleLayoutIds);
      updateAddPlacementAction();
      const nextLayout = LAYOUTS.find((layout) => layout.id === candidate.activeLayoutId) ?? LAYOUTS[0];
      if (nextLayout.id !== activeLayout.id) {
        await activate(visibleLayouts.includes(nextLayout) ? nextLayout : visibleLayouts[0] ?? nextLayout);
      } else {
        state = createState(activeLayout);
        mountCurrentControls();
        await requestRender();
      }
      setImportStatus(candidate.importStatus || `已匯入：${file.name}`);
    } catch (error) {
      setImportStatus(error instanceof Error ? error.message : "JSON 暫存檔匯入失敗。");
    }
  }

  async function runExport() {
    if (banwordLoadError || !banwordRules) {
      controls?.setExportStatus(`下載已停用：禁用詞資料載入失敗：${banwordLoadError ?? "未知錯誤"}`);
      return;
    }
    const banwordResult = applyBanwordsToValues(workspace.text ?? {}, banwordRules);
    if (banwordResult.blocked) {
      controls?.setExportStatus(`下載已阻擋：${banwordResult.warnings.map(({ fieldId, messages }) => `${fieldId}：${messages.join("；")}`).join("；")}`);
      return;
    }
    controls?.setExportStatus("正在建立完整專案…");
    try {
      const outputByLayoutId = Object.fromEntries(
        visibleLayouts.map((layout) => [layout.id, getOutputConfig(layout.id, workspace.outputs)])
      );
      const exportWorkspaceSnapshot = structuredClone({
        ...workspace,
        text: banwordResult.text,
        outputs: Object.fromEntries(
          visibleLayouts.map((layout) => [layout.id, {
            ...outputByLayoutId[layout.id],
            extension: outputByLayoutId[layout.id].format
          }])
        )
      });
      const result = await exportWorkspace({
        styleId: LAYOUT_STYLE_ID,
        layouts: visibleLayouts,
        workspace: exportWorkspaceSnapshot,
        activeLayoutId: activeLayout.id,
        visibleLayoutIds: visibleLayouts.map((layout) => layout.id),
        sourceName: importedSourceName,
        importStatus,
        serialize: serializeWorkspace,
        workspaceStyleId: CONSOLE_STYLE_ID,
        outputByLayoutId,
        filePrefix: "Apple_OM_",
        manualCompressionFolder: "需人工壓縮"
      });
      const manualCount = result.outputs.filter((output) => !output.withinLimit).length;
      const metadataWarnings = result.outputs.filter((output) => !output.metadataOk).length;
      const notices = [];
      if (manualCount > 0) notices.push(`${manualCount} 個圖片需人工壓縮`);
      if (metadataWarnings > 0) notices.push(`${metadataWarnings} 個圖片 72 DPI metadata 未完整寫入`);
      const suffix = notices.length ? `；${notices.join("；")}` : "";
      controls?.setExportStatus(`已下載：Apple_OM_${result.dateCode}.zip${suffix}`);
    } catch (error) {
      controls?.setExportStatus(error instanceof Error ? `下載失敗：${error.message}` : "下載完整專案失敗。");
    }
  }

  async function editComposition() {
    if (compositionEditorOpen || !activeLayout?.productImage) return;
    compositionEditorOpen = true;
    try {
      await openProductCompositionEditor({
        initialComposition: state.productComposition,
        legacyProductImage: state.productImage,
        compositionSize: COMPOSITION_SIZE,
        onConfirm: (composition) => {
          workspace.productComposition = structuredClone(composition);
          workspace.productImage = null;
          state.productComposition = structuredClone(composition);
          state.productImage = null;
          mountCurrentControls();
          requestRender();
        }
      });
    } finally {
      compositionEditorOpen = false;
    }
  }

  function mountCurrentControls() {
    const hasProductComposition = Boolean(workspace.productComposition?.items?.length);
    const productScaleLimit = isScalableLayout(activeLayout) && workspace.productComposition
      ? getCompositionScaleLimit(
          workspace.productComposition,
          activeLayout.productImage.box,
          activeLayout.productImage.scaling.maxBox,
          COMPOSITION_SIZE
        )
      : 1;
    if (isScalableLayout(activeLayout)) {
      const currentScale = Number.isFinite(workspace.productScales?.[activeLayout.id])
        ? workspace.productScales[activeLayout.id]
        : 1;
      const safeScale = Math.min(Math.max(currentScale, 0.5), productScaleLimit);
      workspace.productScales[activeLayout.id] = safeScale;
      state.productScale = safeScale;
    }
    const controlsLayout = isScalableLayout(activeLayout)
      ? activeLayout
      : Object.freeze({
          ...activeLayout,
          productImage: activeLayout.productImage === undefined
            ? activeLayout.productImage
            : Object.freeze({ ...activeLayout.productImage, scaling: undefined })
        });
    controls = mountControls(mounts.controlBody, {
      layout: controlsLayout,
      state,
      productScaleLimit,
      hasProductComposition,
      onChange: requestRender,
      onTextChange: (id, value) => { workspace.text[id] = value; },
      onColorChange: (id, value) => { workspace.colors[id] = value; },
      onLogoModeChange: (value) => { workspace.logoMode = value; },
      onEditProductComposition: editComposition,
      onProductScaleChange: (value) => {
        if (!isScalableLayout(activeLayout)) return;
        const safeScale = Math.min(
          Math.max(Number(value) || 1, 0.5),
          getCompositionScaleLimit(
            workspace.productComposition,
            activeLayout.productImage.box,
            activeLayout.productImage.scaling.maxBox,
            COMPOSITION_SIZE
          )
        );
        workspace.productScales[activeLayout.id] = safeScale;
        state.productScale = safeScale;
        requestRender();
      },
      onCtaChange: (value) => { workspace.cta = { ...value, text: activeLayout.cta.defaultText }; },
      onImportFile: importWorkOrder,
      onImportJson: importWorkspace,
      importStatus,
      onReset: resetWorkspace,
      onExport: runExport,
      exportDisabled: false,
      exportStatus: "",
      banwordRules,
      banwordLoadError
    });
    return controls;
  }

  async function activate(layout) {
    if (preview) preview.dispose();
    activeLayout = layout;
    state = createState(layout);
    mounts.previewBody.replaceChildren();
    preview = createPreviewController(mounts.previewBody);
    mountCurrentControls();
    renderLayoutList();
    pending = Promise.resolve();
    await requestRender();
  }

  async function resetWorkspace() {
    if (!window.confirm("確定要重設工作區域嗎？已編輯的文字、顏色與商品構圖將回到初始狀態。此操作無法復原。")) return;
    workspace = createWorkspace();
    importedSourceName = null;
    hasImportedFile = false;
    setImportStatus("尚未匯入檔案");
    setVisibleLayouts([]);
    updateAddPlacementAction();
    state = createState(activeLayout);
    mountCurrentControls();
    await requestRender();
  }

  LAYOUTS.forEach((layout) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "obn-layout-button";
    button.dataset.layoutId = layout.id;
    button.style.whiteSpace = "normal";
    button.style.overflowWrap = "anywhere";
    button.style.height = "auto";
    button.textContent = layout.name;
    button.addEventListener("click", () => {
      if (layout.id !== activeLayout?.id) activate(layout).catch(console.error);
    });
    buttons.set(layout.id, button);
  });

  function handleLayoutKeydown(event) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const target = event.target instanceof Element ? event.target.closest(".obn-layout-button") : null;
    if (!target) return;
    const index = visibleLayouts.findIndex((layout) => layout.id === activeLayout.id);
    const next = Math.max(0, Math.min(visibleLayouts.length - 1, index + (event.key === "ArrowUp" ? -1 : 1)));
    if (next === index) return;
    event.preventDefault();
    activate(visibleLayouts[next]).then(() => buttons.get(visibleLayouts[next].id)?.focus()).catch(console.error);
  }

  function handlePreviewWheel(event) {
    if (event.ctrlKey || event.metaKey || compositionEditorOpen) return;
    const offset = event.deltaY > 0 ? 1 : event.deltaY < 0 ? -1 : 0;
    const index = visibleLayouts.findIndex((layout) => layout.id === activeLayout.id);
    const next = Math.max(0, Math.min(visibleLayouts.length - 1, index + offset));
    if (!offset || next === index) return;
    const now = performance.now();
    if (previewWheelBusy || now < previewWheelLockedUntil) { event.preventDefault(); return; }
    event.preventDefault();
    previewWheelBusy = true;
    previewWheelLockedUntil = now + 400;
    activate(visibleLayouts[next]).catch(console.error).finally(() => { previewWheelBusy = false; });
  }

  mounts.layoutList.addEventListener("keydown", handleLayoutKeydown);
  mounts.previewBody.addEventListener("wheel", handlePreviewWheel, { passive: false });
  if (mounts.layoutListEmpty) mounts.layoutListEmpty.hidden = true;
  updateAddPlacementAction();
  await activate(LAYOUTS[0]);

  return {
    getActiveLayout: () => activeLayout,
    getState: () => state,
    getWorkspace: () => structuredClone(workspace),
    getWorkspaceJson: () => serializeWorkspace({
      styleId,
      activeLayoutId: activeLayout.id,
      visibleLayoutIds: visibleLayouts.map((layout) => layout.id),
      workspace: structuredClone(workspace),
      sourceName: importedSourceName,
      importStatus
    }),
    getWorkspaceFileName,
    requestRender,
    dispose() {
      preview?.dispose();
      mounts.previewBody.replaceChildren();
      mounts.controlBody.replaceChildren();
      mounts.layoutList.replaceChildren();
      itemActions?.replaceChildren();
      if (itemActions) itemActions.hidden = true;
      mounts.layoutList.removeEventListener("keydown", handleLayoutKeydown);
      mounts.previewBody.removeEventListener("wheel", handlePreviewWheel);
      buttons.clear();
      if (mounts.layoutListEmpty) mounts.layoutListEmpty.hidden = false;
    }
  };
}
