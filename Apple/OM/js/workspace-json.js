// Apple - OM Workspace JSON：完整專案 ZIP 內的暫存檔契約。
// 本模組只負責序列化、驗證與還原資料，不提供獨立下載入口。

import { validateTextValues } from "../../shared/js/text-validation.js";
import { normalizeHex } from "../../shared/js/controls.js";
import { validateComposition } from "../../shared/js/product-composition.js";
import { applyBanwordsToValues } from "../../../js/banwords.js";

export const WORKSPACE_FORMAT = "SPX Lottery Show Online OM Workspace";
export const WORKSPACE_VERSION = 1;
export const WORKSPACE_FILE_PREFIX = "Apple_OM_";
export const COMPOSITION_SIZE = Object.freeze({ width: 657, height: 486 });

const TEXT_FIELDS = Object.freeze([
  Object.freeze({ id: "vendorName", label: "廠商名稱", limit: 9 }),
  Object.freeze({ id: "title", label: "主標", limit: 8 }),
  Object.freeze({ id: "subtitle", label: "副標", limit: 7 }),
  Object.freeze({ id: "small1", label: "日期／警語", limit: 14 })
]);
const COLOR_FIELDS = Object.freeze(["background", "title", "subtitle", "small"]);
const CTA_COLOR_FIELDS = Object.freeze(["ctaBackground", "ctaTextColor"]);
const LOGO_MODES = Object.freeze(["auto", "orange", "white"]);

export class WorkspaceJsonError extends Error {
  constructor(message) {
    super(message);
    this.name = "WorkspaceJsonError";
  }
}

function isPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function localDateCode(date = new Date()) {
  return `${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
}

export function getWorkspaceFileName(date = new Date()) {
  return `${WORKSPACE_FILE_PREFIX}${localDateCode(date)}.json`;
}

export function getProjectZipFileName(date = new Date()) {
  return `${WORKSPACE_FILE_PREFIX}${localDateCode(date)}.zip`;
}

function cloneWorkOrder(workOrder) {
  if (!isPlainObject(workOrder)) return null;
  return structuredClone(workOrder);
}

export function serializeWorkspace({
  styleId,
  activeLayoutId,
  visibleLayoutIds = null,
  workspace,
  sourceName = null,
  importStatus = null
}) {
  const source = sourceName === null || sourceName === undefined ? null : String(sourceName);
  return JSON.stringify({
    format: WORKSPACE_FORMAT,
    version: WORKSPACE_VERSION,
    styleId,
    activeLayoutId,
    visibleLayoutIds: Array.isArray(visibleLayoutIds) ? [...visibleLayoutIds] : null,
    workspace: {
      text: Object.fromEntries(TEXT_FIELDS.map(({ id }) => [id, String(workspace.text?.[id] ?? "")])),
      colors: { ...(workspace.colors ?? {}) },
      logoMode: workspace.logoMode,
      productImage: workspace.productImage === null || workspace.productImage === undefined
        ? null
        : structuredClone(workspace.productImage),
      productComposition: workspace.productComposition === null || workspace.productComposition === undefined
        ? null
        : structuredClone(workspace.productComposition),
      productScales: structuredClone(workspace.productScales ?? {}),
      cta: workspace.cta === null || workspace.cta === undefined
        ? null
        : structuredClone(workspace.cta),
      vendorName: String(workspace.vendorName ?? ""),
      outputs: structuredClone(workspace.outputs ?? {}),
      workOrder: cloneWorkOrder(workspace.workOrder)
    },
    import: {
      sourceName: source,
      status: importStatus === null || importStatus === undefined
        ? (source === null ? "尚未匯入檔案" : `已匯入：${source}`)
        : String(importStatus),
      workOrder: cloneWorkOrder(workspace.workOrder)
    }
  }, null, 2);
}

function validateProductImage(candidate) {
  if (candidate === null || candidate === undefined) return null;
  if (!isPlainObject(candidate) || typeof candidate.dataUrl !== "string" ||
      !candidate.dataUrl.startsWith("data:image/") || typeof candidate.sourceName !== "string") {
    throw new WorkspaceJsonError("workspace.productImage 無效。");
  }
  return { dataUrl: candidate.dataUrl, sourceName: candidate.sourceName };
}

function validateColors(source) {
  if (!isPlainObject(source)) throw new WorkspaceJsonError("workspace.colors 缺失或格式無效。");
  const colors = {};
  for (const field of COLOR_FIELDS) {
    const color = normalizeHex(source[field]);
    if (!color) throw new WorkspaceJsonError(`workspace.colors.${field} 無效。`);
    colors[field] = color;
  }
  for (const field of CTA_COLOR_FIELDS) {
    if (source[field] === undefined) continue;
    const color = normalizeHex(source[field]);
    if (!color) throw new WorkspaceJsonError(`workspace.colors.${field} 無效。`);
    colors[field] = color;
  }
  return colors;
}

function validateProductScales(source, layoutIds) {
  if (source === undefined || source === null) {
    return Object.fromEntries(layoutIds.map((layoutId) => [layoutId, 1]));
  }
  if (!isPlainObject(source)) throw new WorkspaceJsonError("workspace.productScales 無效。");
  const scales = Object.fromEntries(layoutIds.map((layoutId) => [layoutId, 1]));
  for (const layoutId of layoutIds) {
    const value = source[layoutId] ?? 1;
    if (!Number.isFinite(value) || value < 0.5) {
      throw new WorkspaceJsonError(`workspace.productScales.${layoutId} 無效。`);
    }
    scales[layoutId] = value;
  }
  return scales;
}

function validateOutputs(source, layoutIds) {
  if (source === undefined || source === null) return {};
  if (!isPlainObject(source)) throw new WorkspaceJsonError("workspace.outputs 無效。");
  const outputs = {};
  for (const layoutId of layoutIds) {
    if (source[layoutId] === undefined) continue;
    const output = source[layoutId];
    if (!isPlainObject(output) || typeof output.fileName !== "string" ||
        !["jpg", "png"].includes(output.format) ||
        typeof output.mimeType !== "string") {
      throw new WorkspaceJsonError(`workspace.outputs.${layoutId} 無效。`);
    }
    outputs[layoutId] = {
      fileName: output.fileName,
      format: output.format,
      extension: typeof output.extension === "string" ? output.extension : output.format,
      mimeType: output.mimeType
    };
  }
  return outputs;
}

function validateWorkOrder(source) {
  if (source === undefined || source === null) return null;
  if (!isPlainObject(source)) throw new WorkspaceJsonError("workspace.workOrder 無效。");
  return structuredClone(source);
}

function validateCta(source) {
  if (source === undefined || source === null) return null;
  if (!isPlainObject(source) || typeof source.text !== "string") {
    throw new WorkspaceJsonError("workspace.cta 無效。");
  }
  const background = normalizeHex(source.background);
  const textColor = normalizeHex(source.textColor);
  if (!background || !textColor) throw new WorkspaceJsonError("workspace.cta 顏色無效。");
  return { text: source.text, background, textColor };
}

export function parseWorkspaceJson(text, {
  currentStyleId,
  getLayout,
  layoutIds,
  banwordRules = null
}) {
  let source;
  try {
    source = JSON.parse(text);
  } catch (_error) {
    throw new WorkspaceJsonError("暫存檔 JSON 格式錯誤。");
  }
  if (!isPlainObject(source) || source.format !== WORKSPACE_FORMAT) {
    throw new WorkspaceJsonError("此檔案不是 Apple OM 暫存檔。");
  }
  if (source.version !== WORKSPACE_VERSION) {
    throw new WorkspaceJsonError(`不支援此暫存檔版本；目前版本為 ${WORKSPACE_VERSION}。`);
  }
  if (source.styleId !== currentStyleId) {
    throw new WorkspaceJsonError("暫存檔樣式與目前 URL 樣式不一致。");
  }
  const activeLayout = typeof source.activeLayoutId === "string" ? getLayout(source.activeLayoutId) : null;
  if (activeLayout === null) throw new WorkspaceJsonError("暫存檔版位無效。");
  const validLayoutIds = new Set(layoutIds);
  if (source.visibleLayoutIds !== null && source.visibleLayoutIds !== undefined &&
      (!Array.isArray(source.visibleLayoutIds) ||
       source.visibleLayoutIds.some((id) => typeof id !== "string" || !validLayoutIds.has(id) || getLayout(id) === null))) {
    throw new WorkspaceJsonError("暫存檔可見版位無效。");
  }
  if (!isPlainObject(source.workspace)) throw new WorkspaceJsonError("workspace 缺失或格式無效。");

  const textSource = source.workspace.text;
  if (!isPlainObject(textSource)) throw new WorkspaceJsonError("workspace.text 缺失或格式無效。");
  let validatedText;
  try {
    validatedText = validateTextValues(textSource, TEXT_FIELDS);
    validatedText = {
      ...validatedText,
      ...validateTextValues(validatedText, activeLayout.textOrder.map((fieldId) => activeLayout.text[fieldId]))
    };
  } catch (error) {
    throw new WorkspaceJsonError(error instanceof Error ? error.message : "workspace.text 無效。");
  }
  const banwordResult = banwordRules
    ? applyBanwordsToValues(validatedText, banwordRules)
    : { text: validatedText, warnings: [], blocked: false };
  try {
    validatedText = validateTextValues(banwordResult.text, activeLayout.textOrder.map((fieldId) => activeLayout.text[fieldId]));
  } catch (error) {
    throw new WorkspaceJsonError(error instanceof Error ? error.message : "禁用詞替換後的文字無效。");
  }

  if (!LOGO_MODES.includes(source.workspace.logoMode)) {
    throw new WorkspaceJsonError("workspace.logoMode 無效。");
  }
  let productComposition = null;
  if (source.workspace.productComposition !== undefined && source.workspace.productComposition !== null) {
    try {
      productComposition = validateComposition(source.workspace.productComposition, COMPOSITION_SIZE);
    } catch (error) {
      throw new WorkspaceJsonError(error instanceof Error ? error.message : "workspace.productComposition 無效。");
    }
  }

  const importSource = source.import;
  if (!isPlainObject(importSource) ||
      !(importSource.sourceName === null || typeof importSource.sourceName === "string") ||
      typeof importSource.status !== "string") {
    throw new WorkspaceJsonError("import 狀態無效。");
  }

  return {
    styleId: source.styleId,
    activeLayoutId: source.activeLayoutId,
    visibleLayoutIds: source.visibleLayoutIds === null || source.visibleLayoutIds === undefined
      ? null : [...source.visibleLayoutIds],
    workspace: {
      text: validatedText,
      colors: validateColors(source.workspace.colors),
      logoMode: source.workspace.logoMode,
      productImage: validateProductImage(source.workspace.productImage),
      productComposition,
      productScales: validateProductScales(source.workspace.productScales, layoutIds),
      cta: validateCta(source.workspace.cta),
      vendorName: typeof source.workspace.vendorName === "string" ? source.workspace.vendorName : validatedText.vendorName,
      outputs: validateOutputs(source.workspace.outputs, layoutIds),
      workOrder: validateWorkOrder(source.workspace.workOrder ?? importSource.workOrder)
    },
    sourceName: importSource.sourceName,
    importStatus: importSource.status,
    banwordWarnings: banwordResult.warnings,
    banwordBlocked: banwordResult.blocked
  };
}
