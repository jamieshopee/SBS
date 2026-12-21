// Apple - OM：08_Google_Pmax_1200x1200 descriptor。
// Renderer、文字量測、Logo luminance 與商品構圖均沿用 Apple/shared。

export const LAYOUT_08_GOOGLE_PMAX_1200X1200 = Object.freeze({
  id: "08-google-pmax-1200x1200",
  name: "08_Google_Pmax_1200x1200",
  canvas: Object.freeze({ width: 1200, height: 1200 }),
  horizontalAlign: "center",
  logo: Object.freeze({
    box: Object.freeze({ x: 201, y: 152, width: 799, height: 82 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 1022, y: 27, width: 136, height: 185 }),
    intrinsic: Object.freeze({ width: 83, height: 112 }),
    src: Object.freeze({
      orange: new URL("../assets/直式蝦皮購物_橘.png", import.meta.url),
      white: new URL("../assets/直式蝦皮購物_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 201, y: 253, width: 799, height: 82 }), photoshopPt: 87, canvasPt: 65.25, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 201, y: 349, width: 799, height: 110 }), photoshopPt: 112, canvasPt: 84, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 201, y: 477, width: 799, height: 46 }), photoshopPt: 48, canvasPt: 36, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 201, y: 566, width: 798, height: 591 }),
    emptySmallVerticalCentering: Object.freeze({ topY: 459, bottomY: 1200 }),
    scaling: Object.freeze({
      maxBox: Object.freeze({ x: 62, y: 566, width: 1075, height: 591 })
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
  alignmentOverlaySrc: new URL("../assets/對位/Google_Pmax_1200x1200.png", import.meta.url)
});
