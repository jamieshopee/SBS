// Apple - OM：07_Google_Pmax_1200x628 descriptor。
// Renderer、文字量測、Logo luminance 與商品構圖均沿用 Apple/shared。

export const LAYOUT_07_GOOGLE_PMAX_1200X628 = Object.freeze({
  id: "07-google-pmax-1200x628",
  name: "07_Google_Pmax_1200x628",
  canvas: Object.freeze({ width: 1200, height: 628 }),
  horizontalAlign: "left",
  logo: Object.freeze({
    box: Object.freeze({ x: 74, y: 213, width: 507, height: 52 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 945, y: 24, width: 226, height: 54 }),
    intrinsic: Object.freeze({ width: 1119, height: 275 }),
    src: Object.freeze({
      orange: new URL("../assets/蝦皮購物_橘.png", import.meta.url),
      white: new URL("../assets/蝦皮購物_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 74, y: 275, width: 507, height: 55 }), photoshopPt: 57, canvasPt: 42.75, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 74, y: 337, width: 507, height: 70 }), photoshopPt: 72, canvasPt: 54, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 74, y: 418, width: 507, height: 31 }), photoshopPt: 31, canvasPt: 23.25, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 609, y: 129, width: 564, height: 418 })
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
  alignmentOverlaySrc: new URL("../assets/對位/Google_Pmax_1200x628.png", import.meta.url)
});
