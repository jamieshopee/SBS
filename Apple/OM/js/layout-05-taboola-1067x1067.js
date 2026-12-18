// Apple - OM：05_Taboola_1067x1067 descriptor。
// Renderer、文字量測、Logo luminance 與商品構圖均沿用 Apple/shared。

export const LAYOUT_05_TABOOLA_1067X1067 = Object.freeze({
  id: "05-taboola-1067x1067",
  name: "05_Taboola_1067x1067",
  canvas: Object.freeze({ width: 1067, height: 1067 }),
  horizontalAlign: "center",
  logo: Object.freeze({
    box: Object.freeze({ x: 179, y: 135, width: 710, height: 73 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 909, y: 24, width: 120, height: 165 }),
    intrinsic: Object.freeze({ width: 83, height: 112 }),
    src: Object.freeze({
      orange: new URL("../assets/直式蝦皮購物_橘.png", import.meta.url),
      white: new URL("../assets/直式蝦皮購物_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 179, y: 225, width: 710, height: 73 }), photoshopPt: 78, canvasPt: 58.5, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 179, y: 310, width: 710, height: 98 }), photoshopPt: 100, canvasPt: 75, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 179, y: 424, width: 710, height: 42 }), photoshopPt: 43, canvasPt: 32.25, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 205, y: 523, width: 657, height: 486 }),
    scaling: Object.freeze({
      maxBox: Object.freeze({ x: 61, y: 523, width: 945, height: 486 })
    })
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
  alignmentOverlaySrc: new URL("../assets/對位/Taboola_1067x1067.png", import.meta.url)
});
