export const STYLES = Object.freeze({
  "om-default": Object.freeze({ id: "om-default", name: "OM" })
});

export const ITEMS = Object.freeze([
  Object.freeze({
    id: "om",
    name: "Apple OM",
    styles: Object.freeze(["om-default"]),
    consoleHref: "./console.html"
  })
]);

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

export function getItem(itemId) {
  if (!isNonEmptyString(itemId)) return null;
  return ITEMS.find((item) => item.id === itemId) ?? null;
}

export function getStyle(styleId) {
  if (!isNonEmptyString(styleId)) return null;
  return STYLES[styleId] ?? null;
}

export function validateRegistry() {
  const styleIds = new Set(Object.keys(STYLES));
  if (styleIds.size === 0 || ITEMS.length !== 1) throw new Error("OM registry 無效。");
  ITEMS.forEach((item) => {
    if (!isNonEmptyString(item.id) || !isNonEmptyString(item.name) || !Array.isArray(item.styles)) {
      throw new Error("OM registry 項目無效。");
    }
    item.styles.forEach((styleId) => {
      if (!styleIds.has(styleId)) throw new Error(`OM registry 引用不存在的樣式：${styleId}。`);
    });
  });
}
