// SBS Apple 曝光資源：05_SCBN layout descriptor
// ---------------------------------------------------------------------------
// SCBN 只描述本版位 geometry；文字、商品構圖與 CTA 均沿用共用 renderer。
// 正式工單欄位對應與輸出契約尚未定案，本階段保留既有控制台的文字編輯入口。
// ---------------------------------------------------------------------------

export const LAYOUT_06_SCBN = Object.freeze({
  id: "05-scbn",
  name: "05_SCBN",

  canvas: Object.freeze({ width: 1200, height: 200 }),
  horizontalAlign: "left",

  // SCBN 第一行是文字，不使用 Apple Logo PNG。
  textOrder: Object.freeze(["vendorName", "subtitle"]),

  text: Object.freeze({
    vendorName: Object.freeze({
      id: "vendorName",
      label: "廠商名稱",
      box: Object.freeze({ x: 88, y: 72, width: 500, height: 42 }),
      photoshopPt: 36,
      canvasPt: 27,
      family: "medium",
      colorKey: "vendorName",
      limit: 9
    }),
    subtitle: Object.freeze({
      id: "subtitle",
      label: "案型文字",
      box: Object.freeze({ x: 88, y: 120, width: 500, height: 56 }),
      photoshopPt: 60,
      canvasPt: 45,
      family: "bold",
      colorKey: "subtitle",
      limit: 7
    })
  }),

  supersampledFields: Object.freeze(["vendorName"]),
  directFields: Object.freeze(["subtitle"]),

  productImage: Object.freeze({
    box: Object.freeze({ x: 669, y: 56, width: 194, height: 134 }),
    scaling: Object.freeze({
      maxBox: Object.freeze({ x: 616, y: 56, width: 300, height: 134 })
    })
  }),

  cta: Object.freeze({
    box: Object.freeze({ x: 941, y: 95, width: 184, height: 61 }),
    radius: 30,
    photoshopPt: 37,
    canvasPt: 27.75,
    family: "regular",
    defaultText: "逛逛去",
    defaultBackground: "#b8d8fe",
    defaultTextColor: "#0f3562",
    letterSpacing: 0.75,
    arrowWidth: 15,
    arrowHeight: 18,
    gap: 7,
    textOffsetX: 1,
    arrowOffsetX: 0
  }),

  colorFields: Object.freeze([
    Object.freeze({ id: "background", label: "背景色" }),
    Object.freeze({ id: "vendorName", label: "廠商名稱顏色" }),
    Object.freeze({ id: "subtitle", label: "案型文字顏色" })
  ]),

  background: Object.freeze({
    mode: "rounded-card",
    baseColor: "#ffffff",
    box: Object.freeze({ x: 28, y: 46, width: 1143, height: 154 }),
    radius: Object.freeze({ topLeft: 30, topRight: 30, bottomRight: 0, bottomLeft: 0 })
  }),

  styles: Object.freeze({
    "smart-locker": Object.freeze({
      defaultColors: Object.freeze({
        background: "#0f3562",
        vendorName: "#ffffff",
        subtitle: "#b8d8fe"
      })
    })
  }),

  alignmentOverlaySrc: new URL("../assets/對位/SCBN.png", import.meta.url)
});
