// Apple - OM：01_Ad2_Bottomstory descriptor。
// Renderer、文字量測、Logo luminance 與商品構圖均沿用 Apple/shared。

export const LAYOUT_01_AD2_BOTTOMSTORY = Object.freeze({
  id: "01-ad2-bottomstory",
  name: "01_Ad2_Bottomstory",
  canvas: Object.freeze({ width: 640, height: 320 }),
  horizontalAlign: "left",
  logo: Object.freeze({
    box: Object.freeze({ x: 32, y: 93, width: 280, height: 29 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 502, y: 10, width: 125, height: 30 }),
    intrinsic: Object.freeze({ width: 1119, height: 275 }),
    src: Object.freeze({
      orange: new URL("../assets/蝦皮購物_橘.png", import.meta.url),
      white: new URL("../assets/蝦皮購物_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 32, y: 127, width: 280, height: 30 }), photoshopPt: 32, canvasPt: 24, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 32, y: 162, width: 280, height: 38 }), photoshopPt: 40, canvasPt: 30, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 32, y: 206, width: 280, height: 17 }), photoshopPt: 18, canvasPt: 13.5, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  // OM editor 與 renderer 直接共用 657×486 構圖基準；版位只做一次
  // min(300/657, 224/486) 的等比 contain，不再經過 BN 760×527 映射。
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 327, y: 48, width: 300, height: 224 }),
    scaling: Object.freeze({ maxBox: Object.freeze({ x: 327, y: 48, width: 300, height: 224 }) })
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
  alignmentOverlaySrc: new URL("../assets/對位/Ad2_Bottomstory_640x320.png", import.meta.url)
});
