// Apple - OM：04_Taboola_1067x600 descriptor。
// Renderer、文字量測、Logo luminance 與商品構圖均沿用 Apple/shared。

export const LAYOUT_04_TABOOLA_1067X600 = Object.freeze({
  id: "04-taboola-1067x600",
  name: "04_Taboola_1067x600",
  canvas: Object.freeze({ width: 1067, height: 600 }),
  horizontalAlign: "left",
  logo: Object.freeze({
    box: Object.freeze({ x: 66, y: 209, width: 450, height: 47 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 840, y: 20, width: 201, height: 49 }),
    intrinsic: Object.freeze({ width: 1119, height: 275 }),
    src: Object.freeze({
      orange: new URL("../assets/蝦皮購物_橘.png", import.meta.url),
      white: new URL("../assets/蝦皮購物_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 66, y: 264, width: 450, height: 49 }), photoshopPt: 51, canvasPt: 38.25, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 66, y: 319, width: 450, height: 63 }), photoshopPt: 64, canvasPt: 48, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 66, y: 391, width: 450, height: 28 }), photoshopPt: 28, canvasPt: 21, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 541, y: 114, width: 501, height: 371 })
  }),
  colorFields: Object.freeze([
    Object.freeze({ id: "background", label: "背景色" }),
    Object.freeze({ id: "title", label: "主標顏色" }),
    Object.freeze({ id: "subtitle", label: "副標顏色" }),
    Object.freeze({ id: "small", label: "小字顏色" })
  ]),
  styles: Object.freeze({
    default: Object.freeze({
      defaultColors: Object.freeze({ background: "#f8f8f8", title: "#000000", subtitle: "#000000", small: "#000000" })
    })
  }),
  alignmentOverlaySrc: new URL("../assets/對位/Taboola_1067x600.png", import.meta.url)
});
