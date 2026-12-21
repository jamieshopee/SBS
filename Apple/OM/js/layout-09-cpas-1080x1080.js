// Apple - OM：09_CPAS_1080x1080 descriptor。
// Renderer、文字量測、Logo luminance 與商品構圖均沿用 Apple/shared。

export const LAYOUT_09_CPAS_1080X1080 = Object.freeze({
  id: "09-cpas-1080x1080",
  name: "09_CPAS_1080x1080",
  canvas: Object.freeze({ width: 1080, height: 1080 }),
  horizontalAlign: "center",
  logo: Object.freeze({
    box: Object.freeze({ x: 181, y: 166, width: 719, height: 75 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 45, y: 0, width: 1035, height: 1053 }),
    intrinsic: Object.freeze({ width: 1035, height: 1053 }),
    src: Object.freeze({
      orange: new URL("../assets/CPAS_橘.png", import.meta.url),
      white: new URL("../assets/CPAS_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 181, y: 257, width: 719, height: 75 }), photoshopPt: 79, canvasPt: 59.25, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 181, y: 343, width: 719, height: 101 }), photoshopPt: 101, canvasPt: 75.75, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 181, y: 459, width: 719, height: 42 }), photoshopPt: 43, canvasPt: 32.25, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 208, y: 540, width: 664, height: 493 }),
    emptySmallVerticalCentering: Object.freeze({ topY: 444, bottomY: 1080 })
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
  alignmentOverlaySrc: new URL("../assets/對位/CPAS_1080x1080.png", import.meta.url)
});
