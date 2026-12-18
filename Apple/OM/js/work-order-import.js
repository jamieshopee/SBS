// Apple - OM：正式工單 Excel 匯入。
// 儲存格契約沿用 BN work-order-import.js 的 canonical 解析方式，
// 版位勾選與輸出檔名則使用 OM 九個版位的固定對應。

import { validateTextValues } from "../../shared/js/text-validation.js";

const TARGET_SHEET_NAME_FRAGMENT = "曝光資源總覽";

const TEXT_FIELDS = Object.freeze([
  Object.freeze({ id: "vendorName", label: "廠商", limit: 9 }),
  Object.freeze({ id: "title", label: "主標", limit: 8 }),
  Object.freeze({ id: "subtitle", label: "副標", limit: 7 }),
  Object.freeze({ id: "small1", label: "日期／警語", limit: 14 })
]);

const LAYOUT_CELLS = Object.freeze([
  Object.freeze({ id: "01-ad2-bottomstory", check: "B28", file: "E28", format: "jpg", mimeType: "image/jpeg" }),
  Object.freeze({ id: "02-pixnet-sidesticker-260x480", check: "B32", file: "E32", format: "png", mimeType: "image/png" }),
  Object.freeze({ id: "03-pixnet-sidesticker-672x560", check: "B36", file: "E36", format: "jpg", mimeType: "image/jpeg" }),
  Object.freeze({ id: "04-taboola-1067x600", check: "B40", file: "E40", format: "jpg", mimeType: "image/jpeg" }),
  Object.freeze({ id: "05-taboola-1067x1067", check: "B44", file: "E44", format: "jpg", mimeType: "image/jpeg" }),
  Object.freeze({ id: "06-google-pmax-960x1200", check: "B48", file: "E48", format: "jpg", mimeType: "image/jpeg" }),
  Object.freeze({ id: "07-google-pmax-1200x628", check: "B52", file: "E52", format: "jpg", mimeType: "image/jpeg" }),
  Object.freeze({ id: "08-google-pmax-1200x1200", check: "B56", file: "E56", format: "jpg", mimeType: "image/jpeg" }),
  Object.freeze({ id: "09-cpas-1080x1080", check: "B60", file: "E60", format: "jpg", mimeType: "image/jpeg" })
]);

const COLOR_CELLS = Object.freeze([
  Object.freeze({ key: "title", address: "B18", defaultValue: "#000000", label: "B18 主標字色" }),
  Object.freeze({ key: "subtitle", address: "B19", defaultValue: "#000000", label: "B19 副標字色" }),
  Object.freeze({ key: "small", address: "B20", defaultValue: "#000000", label: "B20 日期／警語字色" }),
  Object.freeze({ key: "ctaTextColor", address: "B21", defaultValue: "#000000", label: "B21 CTA 字色" }),
  Object.freeze({ key: "ctaBackground", address: "C21", defaultValue: "#eac968", label: "C21 CTA 底色" }),
  Object.freeze({ key: "background", address: "B22", defaultValue: "#f8f8f8", label: "B22 背景色" })
]);

function rawAddressValue(sheet, cellAddress) {
  const cell = sheet[cellAddress];
  return cell ? (cell.v ?? cell.w ?? "") : "";
}

function readText(sheet, address) {
  return String(rawAddressValue(sheet, address) ?? "").trim();
}

function readBoolean(sheet, address, label) {
  const value = rawAddressValue(sheet, address);
  if (typeof value !== "boolean") throw new Error(`${label}（${address}）必須為 TRUE 或 FALSE。`);
  return value;
}

function normalizeColor(value, cell) {
  const normalized = String(value ?? "").trim();
  if (normalized === "") return cell.defaultValue;
  if (!/^#[0-9a-f]{6}$/i.test(normalized)) {
    throw new Error(`${cell.label} 不是合法的 HEX 色碼：${normalized}`);
  }
  return normalized.toLowerCase();
}

function normalizeFileName(value, cell) {
  const name = String(value ?? "").trim();
  if (!name) throw new Error(`找不到 ${cell} 的輸出檔名。`);
  if (/[/\\\0]/.test(name)) throw new Error(`${cell} 包含不合法的檔名字元。`);
  return name.replace(/[<>:"|?*]/g, "_").replace(/[. ]+$/g, "");
}

function findSourceSheet(workbook) {
  const names = Object.keys(workbook.Sheets);
  const matched = names.find((name) => name.includes(TARGET_SHEET_NAME_FRAGMENT));
  if (matched) return workbook.Sheets[matched];
  if (names.length === 1) return workbook.Sheets[names[0]];
  throw new Error(`找不到名稱包含「${TARGET_SHEET_NAME_FRAGMENT}」的工作表。`);
}

export function extractOmValues(sheet) {
  const selectedLayoutIds = LAYOUT_CELLS
    .filter(({ check }) => readBoolean(sheet, check, "版位勾選"))
    .map(({ id }) => id);
  const text = {
    vendorName: readText(sheet, "B13"),
    title: readText(sheet, "B14"),
    subtitle: readText(sheet, "B15"),
    small1: readText(sheet, "B16")
  };
  const productFileName = readText(sheet, "B17");
  const validatedText = validateTextValues(text, TEXT_FIELDS);
  const colors = Object.fromEntries(
    COLOR_CELLS.map((cell) => [cell.key, normalizeColor(rawAddressValue(sheet, cell.address), cell)])
  );
  const outputs = Object.fromEntries(
    LAYOUT_CELLS.map((layout) => [layout.id, Object.freeze({
      fileName: normalizeFileName(rawAddressValue(sheet, layout.file), layout.file),
      format: layout.format,
      extension: layout.format,
      mimeType: layout.mimeType
    })])
  );
  return { selectedLayoutIds, text: validatedText, productFileName, colors, outputs };
}

export async function parseOmWorkOrderCandidate(file, XLSX) {
  if (!file) throw new Error("請先選擇 Excel 工單。");
  const workbook = XLSX.read(await file.arrayBuffer(), {
    type: "array",
    cellFormula: true,
    cellHTML: false,
    cellStyles: false
  });
  return extractOmValues(findSourceSheet(workbook));
}
