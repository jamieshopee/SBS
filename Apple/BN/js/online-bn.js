// SPX 開獎秀 — 線上／電子BN：版位模組掛載入口
// ---------------------------------------------------------------------------
// 由 開獎秀/js/console.js 在 item.id === "online-bn" 時動態 import；
// 也由 Manual Verification Viewer（launch/viewer.html）直接 import。
// om／live 走不到這個 import，因此不載入 online-bn 的 JS，也不載入它的 CSS。
//
// 職責：
//   1. 動態載入 online-bn 專屬 stylesheet（context-isolated，載入失敗 fail-closed）
//   2. 左欄渲染正式版位清單並支援切換（目前 01～17 十七個）
//   3. 中欄掛上 Preview controller（使用共用 layout engine）
//   4. 右欄掛上正式 controls（欄位由該 layout descriptor 提供）
//   5. 持有使用者可變 state（page memory；不使用 localStorage／sessionStorage／
//      history.state），任一控制變更即以同一 renderer 重繪
//
// 嚴格邊界：
//   - 版位清單是單純的陣列，不是 registry／plugin system，
//     也不為 16～17 預先抽象。
//   - 切換版位＝以該 layout 的 defaults 重新初始化 state（Jamie 核准行為），
//     不建立 state cache、不使用任何持久化機制。
//   - 正式 Console 的 URL context 仍只有 item／style；切換版位不改 URL。
//   - 不修改 registry.js、不修改 console.css、不改動三欄 shell geometry。
// ---------------------------------------------------------------------------

import { LAYOUT_01_DDCARD_BN } from "./layout-01-ddcard-bn.js";
import { LAYOUT_02_MALL_HBN } from "./layout-02-mall-hbn.js";
import { LAYOUT_04_POP_UP } from "./layout-03-pop-up.js";
import { LAYOUT_05_IG } from "./layout-04-ig.js";
import { LAYOUT_06_SCBN } from "./layout-05-scbn.js";
import { LAYOUT_07_AR } from "./layout-06-ar.js";
import { createInitialState, getStyleData } from "../../shared/js/layout-engine.js";
import { getCompositionScaleLimit } from "../../shared/js/product-composition.js";
import { createPreviewController } from "../../shared/js/preview.js";
import { mountControls } from "../../shared/js/controls.js";
import { parseWorkOrderCandidate } from "./work-order-import.js";
import { validateTextValues } from "../../shared/js/text-validation.js";
import { parseWorkspaceJson, serializeWorkspace } from "./workspace-json.js?version=2";
import { exportWorkspace } from "../../shared/js/export.js?version=3";
import { OUTPUT_BY_LAYOUT_ID } from "./export-config.js";
import { openProductCompositionEditor } from "../../shared/js/product-composition-editor.js";
import { applyBanwordsToValues, loadBanwordRules } from "../../../js/banwords.js";
import { openAddPlacementModal } from "../../shared/js/add-placement-modal.js";

const DISPLAY_LAYOUT_03_POP_UP = Object.freeze({
  ...LAYOUT_04_POP_UP,
  name: "03_POP UP"
});
const DISPLAY_LAYOUT_04_IG = Object.freeze({
  ...LAYOUT_05_IG,
  name: "04_IG"
});

const LAYOUTS = Object.freeze([
  LAYOUT_01_DDCARD_BN,
  LAYOUT_02_MALL_HBN,
  DISPLAY_LAYOUT_03_POP_UP,
  DISPLAY_LAYOUT_04_IG,
  LAYOUT_06_SCBN,
  LAYOUT_07_AR
]);

const DISPLAY_LAYOUT_OUTPUT_NAMES = Object.freeze({
  [LAYOUT_01_DDCARD_BN.id]: "DD Card BN (APP)",
  [LAYOUT_02_MALL_HBN.id]: "Mall HBN",
  [LAYOUT_04_POP_UP.id]: "C2C POPUP BN",
  [LAYOUT_05_IG.id]: "IG限動",
  [LAYOUT_06_SCBN.id]: "SCBN(商城 Collection)",
  [LAYOUT_07_AR.id]: "AR"
});

const BANWORD_FIELD_LABELS = Object.freeze({
  vendorName: "廠商名稱",
  title: "主標",
  subtitle: "副標／案型文字",
  small1: "小字",
  small2: "小字第二行",
  arLine1: "AR 第一行",
  arLine2: "AR 第二行"
});

function formatBanwordWarnings(warnings) {
  return warnings.map(({ fieldId, messages }) =>
    `${BANWORD_FIELD_LABELS[fieldId] ?? fieldId}：${messages.join("；")}`
  ).join("；");
}

export const DEFAULT_LAYOUT_ID = LAYOUT_01_DDCARD_BN.id;

export function getLayout(layoutId) {
  return LAYOUTS.find((layout) => layout.id === layoutId) ?? null;
}

export function listLayouts() {
  return LAYOUTS;
}

const STYLESHEET_URL = new URL("../../shared/css/online-bn.css", import.meta.url);
const STYLESHEET_MARK = "onlineBnStylesheet";
const SHEETJS_URL = new URL("../../shared/vendor/xlsx.full.min.js", import.meta.url);
const SHEETJS_MARK = "onlineBnSheetJs";
let stylesheetPromise = null;
let sheetJsPromise = null;

// online-bn CSS isolation：只在 online-bn mount 時載入一次。
// 重複 mount 不重複插入；載入失敗 fail-closed（不視為 mount 成功）。
function ensureStylesheet() {
  stylesheetPromise ||= new Promise((resolve, reject) => {
    const existing = document.querySelector("link[data-online-bn-stylesheet]");
    if (existing) {
      resolve();
      return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLESHEET_URL.href;
    link.dataset[STYLESHEET_MARK] = "true";
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener(
      "error",
      () => reject(new Error("線上／電子BN 樣式表載入失敗。")),
      { once: true }
    );
    document.head.append(link);
  }).catch((error) => {
    stylesheetPromise = null;
    throw error;
  });
  return stylesheetPromise;
}

function ensureSheetJs() {
  if (globalThis.XLSX?.version === "0.20.3") return Promise.resolve(globalThis.XLSX);
  sheetJsPromise ||= new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-online-bn-sheet-js]");
    if (existing) {
      existing.addEventListener("load", () => resolve(globalThis.XLSX), { once: true });
      existing.addEventListener("error", () => reject(new Error("Excel 解析器載入失敗。")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = SHEETJS_URL.href;
    script.dataset[SHEETJS_MARK] = "true";
    script.addEventListener("load", () => {
      if (globalThis.XLSX?.version !== "0.20.3") {
        reject(new Error("Excel 解析器版本不符合正式需求。"));
        return;
      }
      resolve(globalThis.XLSX);
    }, { once: true });
    script.addEventListener("error", () => reject(new Error("Excel 解析器載入失敗。")), { once: true });
    document.head.append(script);
  }).catch((error) => {
    sheetJsPromise = null;
    throw error;
  });
  return sheetJsPromise;
}

export async function mountOnlineBn({
  styleId,
  mounts,
  onRendered,
  onActivated,
  onControlsMounted,
  layoutId = DEFAULT_LAYOUT_ID
}) {
  const initialLayout = getLayout(layoutId);
  if (initialLayout === null) {
    throw new Error(`線上／電子BN 不支援的版位：${layoutId}。`);
  }
  if (getStyleData(initialLayout, styleId) === null) {
    throw new Error(`線上／電子BN 不支援的樣式：${styleId}。`);
  }

  const { layoutList, layoutListEmpty, itemActions, previewBody, controlBody } = mounts;
  if (!layoutList || !previewBody || !controlBody) {
    throw new Error("線上／電子BN 缺少必要的掛載點。");
  }

  await ensureStylesheet();

  let banwordRules = null;
  let banwordLoadError = null;
  try {
    banwordRules = await loadBanwordRules(await ensureSheetJs());
  } catch (error) {
    banwordLoadError = error instanceof Error ? error.message : "禁用詞資料載入失敗。";
  }

  let activeLayout = null;
  let state = null;
  let preview = null;
  let controls = null;
  let importedWorkOrder = null;
  let hasImportedFile = false;
  let workspace = null;
  let importSourceName = null;
  let importStatus = banwordLoadError
    ? `禁用詞資料載入失敗：${banwordLoadError}`
    : "尚未匯入檔案";
  let exportStatus = "";
  let exportBusy = false;
  let compositionEditorOpen = false;
  let previewWheelLockedUntil = 0;
  let previewWheelBusy = false;
  let pending = Promise.resolve();
  let visibleLayouts = [...LAYOUTS];
  const buttons = new Map();

  function requestRender() {
    pending = pending.then(() => preview.render({ layout: activeLayout, styleId, state }));
    return pending;
  }

  function paintLayoutList() {
    buttons.forEach((button, id) => {
      const isActive = id === activeLayout.id;
      if (isActive) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function renderVisibleLayoutList() {
    visibleLayouts.forEach((layout, index) => {
      const button = buttons.get(layout.id);
      const displayName = DISPLAY_LAYOUT_OUTPUT_NAMES[layout.id]
        ?? layout.name.replace(/^\d+_/, "");
      button.textContent = `${String(index + 1).padStart(2, "0")}_${displayName}`;
    });
    layoutList.replaceChildren(...visibleLayouts.map((layout) => buttons.get(layout.id)));
  }

  function setVisibleLayouts(selectedLayoutIds) {
    const selected = new Set(selectedLayoutIds ?? []);
    visibleLayouts = selected.size === 0
      ? [...LAYOUTS]
      : (selectedLayoutIds ?? [])
        .map((layoutId) => LAYOUTS.find((layout) => layout.id === layoutId))
        .filter(Boolean);
    renderVisibleLayoutList();
    if (activeLayout) paintLayoutList();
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
      itemActions.hidden = true;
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
        renderVisibleLayoutList();
        if (activeLayout) paintLayoutList();
        updateAddPlacementAction();
        if (firstAddedLayout) {
          activate(firstAddedLayout).catch((error) => {
            console.error("線上／電子BN 增加版位後切換失敗。", error);
          });
        }
      }).catch((error) => console.error("線上／電子BN 增加版位視窗操作失敗。", error));
    });
    itemActions.append(button);
    itemActions.hidden = false;
  }

  function createState(layout) {
    const nextState = createInitialState(layout, styleId);
    if (workspace === null) {
      const textIds = [...new Set(LAYOUTS.flatMap((candidate) => candidate.textOrder))];
      const defaultColors = Object.assign(
        {},
        ...LAYOUTS.map((candidate) => getStyleData(candidate, styleId)?.defaultColors ?? {})
      );
      workspace = {
        text: Object.fromEntries(textIds.map((id) => [id, ""])),
        colors: defaultColors,
        logoMode: nextState.logoMode,
        productImage: null,
        productComposition: null,
        productScales: { "02-mall-hbn": 1, "05-scbn": 1 },
        cta: nextState.cta ? { ...nextState.cta } : null
      };
    }
    nextState.text = Object.fromEntries(
      layout.textOrder.map((fieldId) => [fieldId, workspace.text[fieldId] ?? ""])
    );
    nextState.colors = { ...nextState.colors, ...workspace.colors };
    nextState.logoMode = workspace.logoMode;
    if (nextState.productImage !== undefined) {
      nextState.productImage = structuredClone(workspace.productImage);
      nextState.productComposition = workspace.productComposition === null || workspace.productComposition === undefined
        ? workspace.productComposition
        : structuredClone(workspace.productComposition);
      if (layout.productImage.scaling) {
        nextState.productScale = Number.isFinite(workspace.productScales?.[layout.id])
          ? workspace.productScales[layout.id]
          : 1;
      }
    }
    if (nextState.cta !== undefined && workspace.cta) {
      workspace.cta = { ...workspace.cta, text: layout.cta.defaultText };
      nextState.cta = {
        ...nextState.cta,
        background: workspace.cta.background,
        textColor: workspace.cta.textColor
      };
    }
    return nextState;
  }

  function getActiveProductScaleLimit(layout = activeLayout) {
    if (!layout?.productImage?.scaling || !workspace?.productComposition) return 1;
    try {
      return getCompositionScaleLimit(
        workspace.productComposition,
        layout.productImage.box,
        layout.productImage.scaling.maxBox
      );
    } catch (_error) {
      return 1;
    }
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
      const XLSX = await ensureSheetJs();
      const candidate = await parseWorkOrderCandidate(file, XLSX);
      const banwordResult = applyBanwordsToValues(candidate.text, banwordRules);
      const checkedText = banwordResult.text;
      const layoutText = activeLayout.textOrder.map((fieldId) => activeLayout.text[fieldId]);
      validateTextValues(checkedText, layoutText);
      const checkedCandidate = { ...candidate, text: checkedText, banwordWarnings: banwordResult.warnings };
      const defaultColors = Object.assign(
        {},
        ...LAYOUTS.map((layout) => getStyleData(layout, styleId)?.defaultColors ?? {})
      );
      workspace.text = { ...workspace.text, ...checkedCandidate.text };
      workspace.colors = { ...defaultColors, ...checkedCandidate.colors };
      workspace.cta = {
        ...(workspace.cta ?? {}),
        text: activeLayout.cta?.defaultText ?? workspace.cta?.text ?? "",
        background: checkedCandidate.colors.ctaBackground,
        textColor: checkedCandidate.colors.ctaTextColor
      };
      importedWorkOrder = checkedCandidate;
      hasImportedFile = true;
      importSourceName = file.name;
      setVisibleLayouts(checkedCandidate.selectedLayoutIds);
      updateAddPlacementAction();
      if (!visibleLayouts.some((layout) => layout.id === activeLayout.id)) {
        await activate(visibleLayouts[0]);
      } else {
        state = createState(activeLayout);
        mountCurrentControls();
        await requestRender();
      }
      const warningText = formatBanwordWarnings(banwordResult.warnings);
      setImportStatus(warningText ? `已匯入：${file.name}；${warningText}` : `已匯入：${file.name}`);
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
        getLayout,
        banwordRules
      });
      // JSON 已完整驗證；以下才一次提交，任何驗證失敗都不碰目前 workspace。
      workspace = structuredClone(candidate.workspace);
      importSourceName = candidate.sourceName;
      importedWorkOrder = null;
      hasImportedFile = true;
      setVisibleLayouts(candidate.visibleLayoutIds);
      updateAddPlacementAction();
      if (candidate.activeLayoutId !== activeLayout.id) {
        const nextLayout = getLayout(candidate.activeLayoutId);
        await activate(visibleLayouts.some((layout) => layout.id === nextLayout.id)
          ? nextLayout
          : visibleLayouts[0]);
      } else {
        state = createState(activeLayout);
        mountCurrentControls();
        await requestRender();
      }
      const warningText = formatBanwordWarnings(candidate.banwordWarnings ?? []);
      setImportStatus(warningText ? `已匯入：${file.name}；${warningText}` : `已匯入：${file.name}`);
    } catch (error) {
      setImportStatus(error instanceof Error ? error.message : "JSON 暫存檔匯入失敗。");
    }
  }

  async function runExport() {
    if (exportBusy) return;
    if (banwordLoadError || !banwordRules) {
      controls?.setExportStatus(`下載已停用：禁用詞資料載入失敗：${banwordLoadError ?? "未知錯誤"}`);
      return;
    }
    const banwordResult = applyBanwordsToValues(workspace?.text ?? {}, banwordRules);
    if (banwordResult.blocked) {
      controls?.setExportStatus(`下載已阻擋：${formatBanwordWarnings(banwordResult.warnings)}`);
      return;
    }
    exportBusy = true;
    controls?.setExportBusy(true);
    controls?.setExportStatus("正在建立完整專案…");
    try {
      const result = await exportWorkspace({
        styleId,
        layouts: visibleLayouts,
        workspace: structuredClone({ ...workspace, text: banwordResult.text }),
        activeLayoutId: activeLayout.id,
        visibleLayoutIds: visibleLayouts.map((layout) => layout.id),
        sourceName: importSourceName,
        serialize: serializeWorkspace,
        outputByLayoutId: OUTPUT_BY_LAYOUT_ID
      });
      exportStatus = `已下載：線上電子BN_${result.dateCode}.zip`;
      controls?.setExportStatus(exportStatus);
    } catch (error) {
      exportStatus = error instanceof Error ? `下載失敗：${error.message}` : "下載完整專案失敗。";
      controls?.setExportStatus(exportStatus);
    } finally {
      exportBusy = false;
      controls?.setExportBusy(false);
    }
  }

  async function resetWorkspace() {
    const warning = "";
    if (!window.confirm(`確定要重設工作區域嗎？已匯入的工單、文字與顏色設定將回到初始狀態。${warning}此操作無法復原。`)) return;
    importedWorkOrder = null;
    hasImportedFile = false;
    workspace = null;
    importSourceName = null;
    state = createState(activeLayout);
    setImportStatus("尚未匯入檔案");
    exportStatus = "";
    setVisibleLayouts([]);
    updateAddPlacementAction();
    mountCurrentControls();
    await requestRender();
  }

  function mountCurrentControls() {
    const productScaleLimit = getActiveProductScaleLimit();
    const hasProductComposition = Boolean(
      workspace?.productComposition && workspace.productComposition.items.length > 0
    );
    if (activeLayout.productImage?.scaling) {
      const currentScale = Number.isFinite(workspace?.productScales?.[activeLayout.id])
        ? workspace.productScales[activeLayout.id]
        : 1;
      const safeScale = Math.min(Math.max(currentScale, 0.5), productScaleLimit);
      workspace.productScales[activeLayout.id] = safeScale;
      state.productScale = safeScale;
    }
    controls = mountControls(controlBody, {
      layout: activeLayout,
      state,
      productScaleLimit,
      hasProductComposition,
      onChange: requestRender,
      onTextChange: (fieldId, value) => {
        workspace.text[fieldId] = value;
      },
      onColorChange: (fieldId, value) => {
        workspace.colors[fieldId] = value;
      },
      onLogoModeChange: (mode) => {
        workspace.logoMode = mode;
      },
      onEditProductComposition: openCompositionEditor,
      onProductScaleChange: (value) => {
        if (!activeLayout.productImage?.scaling) return;
        const safeScale = Math.min(
          Math.max(Number(value) || 1, 0.5),
          getActiveProductScaleLimit()
        );
        workspace.productScales[activeLayout.id] = safeScale;
        state.productScale = safeScale;
        requestRender();
      },
      onCtaChange: (value) => {
        workspace.cta = {
          text: activeLayout.cta.defaultText,
          background: value.background,
          textColor: value.textColor
        };
      },
      onImportFile: importWorkOrder,
      onImportJson: importWorkspace,
      importStatus,
      onReset: resetWorkspace,
      onExport: runExport,
      exportStatus,
      banwordRules,
      banwordLoadError
    });
    if (typeof onControlsMounted === "function") {
      onControlsMounted({ layout: activeLayout, state, container: controlBody });
    }
  }

  function hasCommittedComposition() {
    return workspace?.productComposition !== null && workspace?.productComposition !== undefined;
  }

  async function openCompositionEditor() {
    if (compositionEditorOpen || !activeLayout?.productImage) return;
    compositionEditorOpen = true;
    try {
      const editor = await openProductCompositionEditor({
        initialComposition: state.productComposition,
        legacyProductImage: state.productImage,
        onConfirm: (composition) => {
          workspace.productComposition = structuredClone(composition);
          workspace.productImage = null;
          workspace.productScales ??= { "02-mall-hbn": 1, "05-scbn": 1 };
          state.productComposition = structuredClone(composition);
          state.productImage = null;
          mountCurrentControls();
          requestRender();
        }
      });
      await editor.closed;
    } catch (error) {
      console.error("商品圖片編輯器開啟失敗。", error);
    } finally {
      compositionEditorOpen = false;
    }
  }

  async function activate(layout) {
    if (preview) preview.dispose();
    activeLayout = layout;
    // 切換版位＝defaults 加上共用 importedWorkOrder baseline；不建立版位 cache。
    state = createState(layout);
    previewBody.replaceChildren();
    preview = createPreviewController(previewBody, { onRendered });
    mountCurrentControls();
    paintLayoutList();
    pending = Promise.resolve();
    await requestRender();
    if (typeof onActivated === "function") await onActivated(layout);
  }

  // 左欄：目前六個正式版位，點擊非目前版位即切換。
  LAYOUTS.forEach((layout) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "obn-layout-button";
    button.dataset.layoutId = layout.id;
    button.textContent = layout.name;
    button.addEventListener("click", () => {
      if (activeLayout && layout.id === activeLayout.id) return;
      activate(layout).catch((error) => {
        console.error("線上／電子BN 版位切換失敗。", error);
      });
    });
    buttons.set(layout.id, button);
  });

  renderVisibleLayoutList();
  updateAddPlacementAction();
  if (layoutListEmpty) layoutListEmpty.hidden = true;

  function handleLayoutKeydown(event) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const target = event.target instanceof Element
      ? event.target.closest(".obn-layout-button")
      : null;
    if (!target) return;
    const currentIndex = visibleLayouts.findIndex((layout) => layout.id === activeLayout.id);
    const offset = event.key === "ArrowUp" ? -1 : 1;
    const nextIndex = Math.max(0, Math.min(visibleLayouts.length - 1, currentIndex + offset));
    if (nextIndex === currentIndex) return;
    event.preventDefault();
    activate(visibleLayouts[nextIndex])
      .then(() => buttons.get(visibleLayouts[nextIndex].id)?.focus())
      .catch((error) => console.error("線上／電子BN 鍵盤版位切換失敗。", error));
  }

  function handlePreviewWheel(event) {
    if (event.ctrlKey || event.metaKey || compositionEditorOpen || !activeLayout) return;
    const offset = event.deltaY > 0 ? 1 : event.deltaY < 0 ? -1 : 0;
    if (offset === 0) return;

    const currentIndex = visibleLayouts.findIndex((layout) => layout.id === activeLayout.id);
    const nextIndex = Math.max(0, Math.min(visibleLayouts.length - 1, currentIndex + offset));
    if (nextIndex === currentIndex) return;

    const now = performance.now();
    if (previewWheelBusy || now < previewWheelLockedUntil) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    previewWheelBusy = true;
    previewWheelLockedUntil = now + 400;
    activate(visibleLayouts[nextIndex])
      .catch((error) => console.error("中央 Preview 滾輪版位切換失敗。", error))
      .finally(() => {
        previewWheelBusy = false;
      });
  }

  layoutList.addEventListener("keydown", handleLayoutKeydown);
  previewBody.addEventListener("wheel", handlePreviewWheel, { passive: false });

  await activate(initialLayout);

  return {
    getActiveLayout: () => activeLayout,
    getState: () => state,
    getWorkspace: () => structuredClone(workspace),
    requestRender,
    dispose() {
      if (preview) preview.dispose();
      previewBody.replaceChildren();
      controlBody.replaceChildren();
      layoutList.replaceChildren();
      itemActions?.replaceChildren();
      if (itemActions) itemActions.hidden = true;
      layoutList.removeEventListener("keydown", handleLayoutKeydown);
      previewBody.removeEventListener("wheel", handlePreviewWheel);
      buttons.clear();
      if (layoutListEmpty) layoutListEmpty.hidden = false;
    }
  };
}
