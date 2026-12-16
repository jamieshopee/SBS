// SPX 開獎秀 — 線上／電子BN：正式工單 Excel 匯入
// ---------------------------------------------------------------------------
// 解析只負責 canonical work-order contract；不解析下方 01～17 同步表，
// 不持有 layout state，也不依賴檔名或 layout id。
// ---------------------------------------------------------------------------

import { validateTextValues } from "../../shared/js/text-validation.js";

export const TARGET_SHEET_NAME_FRAGMENT = "曝光資源總覽";

const TEXT_FIELDS = Object.freeze([
  Object.freeze({ id: "vendorName", label: "SCBN 廠商名稱", limit: 9 }),
  Object.freeze({ id: "title", label: "共用主標", limit: 8 }),
  Object.freeze({ id: "subtitle", label: "共用副標", limit: 7 }),
  Object.freeze({ id: "small1", label: "共用小字", limit: 14 }),
  Object.freeze({ id: "arLine1", label: "AR 第一行文字", limit: 3 }),
  Object.freeze({ id: "arLine2", label: "AR 第二行文字", limit: 3 })
]);

const LAYOUT_CHECKS = Object.freeze([
  Object.freeze({ id: "01-ddcard-bn", address: "B30", label: "01_DDcard BN" }),
  Object.freeze({ id: "02-mall-hbn", address: "B34", label: "02_Mall HBN" }),
  Object.freeze({ id: "04-pop-up", address: "B38", label: "03_POP UP" }),
  Object.freeze({ id: "05-ig", address: "B46", label: "04_IG" }),
  Object.freeze({ id: "05-scbn", address: "B42", label: "05_SCBN" }),
  Object.freeze({ id: "06-ar", address: "B44", label: "06_AR" })
]);

const COLOR_CELLS = Object.freeze([
  Object.freeze({ key: "title", address: "B20", defaultValue: "#fffcb8", label: "B20 主標字色" }),
  Object.freeze({ key: "subtitle", address: "B21", defaultValue: "#b8d8fe", label: "B21 副標字色" }),
  Object.freeze({ key: "small", address: "B22", defaultValue: "#b8d8fe", label: "B22 小字字色" }),
  Object.freeze({ key: "ctaTextColor", address: "B23", defaultValue: "#0f3562", label: "B23 CTA 字色" }),
  Object.freeze({ key: "background", address: "B24", defaultValue: "#0f3562", label: "B24 背景色" }),
  Object.freeze({ key: "ctaBackground", address: "C23", defaultValue: "#b8d8fe", label: "C23 CTA 底色" })
]);

function rawAddressValue(sheet, cellAddress) {
  const cell = sheet[cellAddress];
  if (!cell) return "";
  return cell.v ?? cell.w ?? "";
}

function textValue(value) {
  return String(value ?? "");
}

function readBoolean(sheet, address, label) {
  const value = rawAddressValue(sheet, address);
  if (typeof value !== "boolean") throw new Error(`${label}（${address}）必須為 TRUE 或 FALSE。`);
  return value;
}

function readText(sheet, address) {
  return textValue(rawAddressValue(sheet, address)).trim();
}

function normalizeColor(value, cell) {
  const normalized = textValue(value).trim();
  if (normalized === "") return cell.defaultValue;
  if (!/^#[0-9a-f]{6}$/i.test(normalized)) {
    throw new Error(`${cell.label} 不是合法的 HEX 色碼：${normalized}`);
  }
  return normalized.toLowerCase();
}

export function extractCanonicalValues(sheet) {
  const selectedLayoutIds = LAYOUT_CHECKS
    .filter(({ address: cell }) => readBoolean(sheet, cell, "版位勾選"))
    .map(({ id }) => id);
  const text = Object.fromEntries([
    ["vendorName", readText(sheet, "B13")],
    ["title", readText(sheet, "B14")],
    ["subtitle", readText(sheet, "B15")],
    ["small1", readText(sheet, "B16")],
    ["arLine1", readText(sheet, "B17")],
    ["arLine2", readText(sheet, "B18")]
  ]);
  const validatedText = validateTextValues(text, TEXT_FIELDS);
  const colors = Object.fromEntries(
    COLOR_CELLS.map((cell) => [cell.key, normalizeColor(rawAddressValue(sheet, cell.address), cell)])
  );
  return { selectedLayoutIds, text: validatedText, colors };
}

export function applyImportedWorkOrder(layout, state, importedWorkOrder) {
  layout.textOrder.forEach((fieldId) => {
    state.text[fieldId] = importedWorkOrder[fieldId] ?? "";
  });
  return state;
}

export async function parseWorkOrderCandidate(file, XLSX) {
  if (!file) throw new Error("請先選擇 Excel 工單。");
  const workbook = XLSX.read(await file.arrayBuffer(), {
    type: "array",
    cellFormula: true,
    cellHTML: false,
    cellStyles: false
  });
  const sheetName = Object.keys(workbook.Sheets).find((name) => name.includes(TARGET_SHEET_NAME_FRAGMENT));
  const sheet = sheetName ? workbook.Sheets[sheetName] : null;
  if (!sheet) throw new Error(`找不到名稱包含「${TARGET_SHEET_NAME_FRAGMENT}」的工作表。`);

  const extracted = extractCanonicalValues(sheet);
  return extracted;
}
