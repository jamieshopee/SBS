// SBS Apple 曝光資源：06_AR layout descriptor
// 文字幾何與混合字重沿用快速取件 14_AR；本版位不使用 Logo、商品圖片或 CTA。

export const LAYOUT_07_AR = Object.freeze({
  id: "06-ar",
  name: "06_AR",
  canvas: Object.freeze({ width: 100, height: 100 }),
  outputFormat: "jpg",
  horizontalAlign: "center",
  textOrder: Object.freeze(["arLine1", "arLine2"]),
  text: Object.freeze({
    arLine1: Object.freeze({
      id: "arLine1",
      label: "第一行文字",
      box: Object.freeze({ x: 14, y: 23.5, width: 72, height: 25 }),
      photoshopPt: 24,
      canvasPt: 18,
      family: "medium",
      mixedFamilies: Object.freeze({ han: "medium", other: "bold" }),
      colorKey: "subtitle",
      limit: 3
    }),
    arLine2: Object.freeze({
      id: "arLine2",
      label: "第二行文字",
      box: Object.freeze({ x: 14, y: 51.5, width: 72, height: 25 }),
      photoshopPt: 24,
      canvasPt: 18,
      family: "medium",
      mixedFamilies: Object.freeze({ han: "medium", other: "bold" }),
      colorKey: "subtitle",
      limit: 3
    })
  }),
  supersampledFields: Object.freeze(["arLine1", "arLine2"]),
  directFields: Object.freeze([]),
  colorFields: Object.freeze([
    Object.freeze({ id: "background", label: "背景色" }),
    Object.freeze({ id: "subtitle", label: "文字顏色" })
  ]),
  styles: Object.freeze({
    "smart-locker": Object.freeze({
      defaultColors: Object.freeze({ background: "#0f3562", subtitle: "#b8d8fe" })
    })
  }),
  alignmentOverlaySrc: new URL("../assets/對位/AR.png", import.meta.url)
});
