import { validateTextValues } from "../../shared/js/text-validation.js";
import { normalizeHex } from "../../shared/js/controls.js";
import { validateComposition } from "../../shared/js/product-composition.js";
import { applyBanwordsToValues } from "../../../js/banwords.js";

export const WORKSPACE_FORMAT = "SPX Lottery Show Online BN Workspace";
export const WORKSPACE_VERSION = 2;

const TEXT_FIELDS = Object.freeze([
  Object.freeze({ id: "vendorName", label: "廠商名稱", limit: 9 }),
  Object.freeze({ id: "title", label: "主標", limit: 8 }),
  Object.freeze({ id: "subtitle", label: "副標", limit: 7 }),
  Object.freeze({ id: "small1", label: "小字", limit: 14 }),
  Object.freeze({ id: "small2", label: "小字 2", limit: 18 }),
  Object.freeze({ id: "arLine1", label: "AR 第一行文字", limit: 3 }),
  Object.freeze({ id: "arLine2", label: "AR 第二行文字", limit: 3 })
]);
const COLOR_FIELDS = Object.freeze(["background", "title", "subtitle", "small", "vendorName"]);
const LOGO_MODES = Object.freeze(["auto", "orange", "white"]);
const SCALABLE_LAYOUT_IDS = Object.freeze(["02-mall-hbn", "05-scbn"]);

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

export function serializeWorkspace({
  styleId,
  activeLayoutId,
  visibleLayoutIds = null,
  workspace,
  sourceName = null
}) {
  return JSON.stringify({
    format: WORKSPACE_FORMAT,
    version: WORKSPACE_VERSION,
    styleId,
    activeLayoutId,
    visibleLayoutIds: Array.isArray(visibleLayoutIds) ? [...visibleLayoutIds] : null,
    workspace: {
      text: {
        vendorName: String(workspace.text.vendorName ?? ""),
        title: String(workspace.text.title ?? ""),
        subtitle: String(workspace.text.subtitle ?? ""),
        small1: String(workspace.text.small1 ?? ""),
        small2: String(workspace.text.small2 ?? ""),
        arLine1: String(workspace.text.arLine1 ?? ""),
        arLine2: String(workspace.text.arLine2 ?? "")
      },
      colors: { ...workspace.colors },
      logoMode: workspace.logoMode,
      qrUrl: workspace.qrUrl ?? "",
      productImage: workspace.productImage === null || workspace.productImage === undefined
        ? null
        : {
            dataUrl: String(workspace.productImage.dataUrl ?? ""),
            sourceName: String(workspace.productImage.sourceName ?? "")
          },
      productComposition: workspace.productComposition === null || workspace.productComposition === undefined
        ? null
        : structuredClone(workspace.productComposition),
      productScales: Object.fromEntries(
        SCALABLE_LAYOUT_IDS.map((layoutId) => [layoutId, Number(workspace.productScales?.[layoutId] ?? 1)])
      ),
      cta: workspace.cta === null || workspace.cta === undefined
        ? null
        : {
            text: String(workspace.cta.text ?? ""),
            background: workspace.cta.background,
            textColor: workspace.cta.textColor
          }
    },
    import: {
      sourceName: sourceName === null ? null : String(sourceName),
      status: sourceName === null ? "尚未匯入檔案" : `已匯入：${String(sourceName)}`
    }
  }, null, 2);
}

export function parseWorkspaceJson(text, { currentStyleId, getLayout, banwordRules = null }) {
  let source;
  try {
    source = JSON.parse(text);
  } catch (_error) {
    throw new WorkspaceJsonError("暫存檔 JSON 格式錯誤。");
  }
  if (!isPlainObject(source) || source.format !== WORKSPACE_FORMAT) {
    throw new WorkspaceJsonError("此檔案不是線上／電子BN 暫存檔。");
  }
  if (source.version !== WORKSPACE_VERSION) {
    throw new WorkspaceJsonError(`不支援此暫存檔版本；目前版本為 ${WORKSPACE_VERSION}。`);
  }
  if (source.styleId !== currentStyleId) {
    throw new WorkspaceJsonError("暫存檔樣式與目前 URL 樣式不一致。");
  }
  const activeLayout = typeof source.activeLayoutId === "string"
    ? getLayout(source.activeLayoutId) : null;
  if (activeLayout === null) {
    throw new WorkspaceJsonError("暫存檔版位無效。");
  }
  if (source.visibleLayoutIds !== null && source.visibleLayoutIds !== undefined &&
      (!Array.isArray(source.visibleLayoutIds) ||
       source.visibleLayoutIds.some((id) => typeof id !== "string" || getLayout(id) === null))) {
    throw new WorkspaceJsonError("暫存檔可見版位無效。");
  }
  if (!isPlainObject(source.workspace)) {
    throw new WorkspaceJsonError("workspace 缺失或格式無效。");
  }
  const textSource = source.workspace.text;
  if (!isPlainObject(textSource)) throw new WorkspaceJsonError("workspace.text 缺失或格式無效。");
  let validatedText;
  try {
    validatedText = validateTextValues(textSource, TEXT_FIELDS);
    validatedText = {
      ...validatedText,
      ...validateTextValues(
        validatedText,
        activeLayout.textOrder.map((fieldId) => activeLayout.text[fieldId])
      )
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

  const colorsSource = source.workspace.colors;
  if (!isPlainObject(colorsSource)) throw new WorkspaceJsonError("workspace.colors 缺失或格式無效。");
  const colors = {};
  COLOR_FIELDS.forEach((field) => {
    const color = normalizeHex(colorsSource[field]);
    if (!color) throw new WorkspaceJsonError(`workspace.colors.${field} 無效。`);
    colors[field] = color;
  });
  ["ctaBackground", "ctaTextColor"].forEach((field) => {
    if (colorsSource[field] !== undefined) {
      const color = normalizeHex(colorsSource[field]);
      if (!color) throw new WorkspaceJsonError(`workspace.colors.${field} 無效。`);
      colors[field] = color;
    }
  });

  if (!LOGO_MODES.includes(source.workspace.logoMode)) {
    throw new WorkspaceJsonError("workspace.logoMode 無效。");
  }
  let productImage = null;
  if (source.workspace.productImage !== undefined && source.workspace.productImage !== null) {
    const candidate = source.workspace.productImage;
    if (!isPlainObject(candidate) ||
        typeof candidate.dataUrl !== "string" ||
        !candidate.dataUrl.startsWith("data:image/") ||
        typeof candidate.sourceName !== "string") {
      throw new WorkspaceJsonError("workspace.productImage 無效。");
    }
    productImage = { dataUrl: candidate.dataUrl, sourceName: candidate.sourceName };
  }

  let productComposition = null;
  if (source.workspace.productComposition !== undefined && source.workspace.productComposition !== null) {
    try {
      productComposition = validateComposition(source.workspace.productComposition);
    } catch (error) {
      throw new WorkspaceJsonError(error instanceof Error ? error.message : "workspace.productComposition 無效。");
    }
  }

  const productScales = { "02-mall-hbn": 1, "05-scbn": 1 };
  if (source.workspace.productScales !== undefined && source.workspace.productScales !== null) {
    if (!isPlainObject(source.workspace.productScales)) {
      throw new WorkspaceJsonError("workspace.productScales 無效。");
    }
    for (const layoutId of SCALABLE_LAYOUT_IDS) {
      const value = source.workspace.productScales[layoutId] ?? 1;
      if (!Number.isFinite(value) || value < 0.5) {
        throw new WorkspaceJsonError(`workspace.productScales.${layoutId} 無效。`);
      }
      productScales[layoutId] = value;
    }
  }

  let cta = null;
  if (source.workspace.cta !== undefined && source.workspace.cta !== null) {
    const candidate = source.workspace.cta;
    const background = normalizeHex(candidate?.background);
    const textColor = normalizeHex(candidate?.textColor);
    if (!isPlainObject(candidate) || typeof candidate.text !== "string" || !background || !textColor) {
      throw new WorkspaceJsonError("workspace.cta 無效。");
    }
    cta = { text: candidate.text, background, textColor };
  }

  if (!isPlainObject(source.import) ||
      !(source.import.sourceName === null || typeof source.import.sourceName === "string")) {
    throw new WorkspaceJsonError("import.sourceName 無效。");
  }

  return {
    styleId: source.styleId,
    activeLayoutId: source.activeLayoutId,
    visibleLayoutIds: source.visibleLayoutIds === null || source.visibleLayoutIds === undefined
      ? null
      : [...source.visibleLayoutIds],
    workspace: {
      text: validatedText,
      colors,
      logoMode: source.workspace.logoMode,
      // 保留舊版欄位的空值形狀；匯入時忽略歷史 QR URL，不再執行 QR 功能。
      qrUrl: "",
      productImage,
      productComposition,
      productScales,
      cta
    },
    sourceName: source.import.sourceName,
    banwordWarnings: banwordResult.warnings,
    banwordBlocked: banwordResult.blocked
  };
}
