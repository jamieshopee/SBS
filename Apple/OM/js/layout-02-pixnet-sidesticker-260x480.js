// Apple - OM：02_pixnet_sidesticker_260x480 descriptor。
// Renderer、文字量測、Logo luminance、CTA 與商品構圖均沿用 Apple/shared。

export const LAYOUT_02_PIXNET_SIDESTICKER_260X480 = Object.freeze({
  id: "02-pixnet-sidesticker-260x480",
  name: "02_pixnet_sidesticker_260x480",
  canvas: Object.freeze({ width: 260, height: 480 }),
  horizontalAlign: "center",
  logo: Object.freeze({
    box: Object.freeze({ x: 17, y: 115, width: 227, height: 23 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 71, y: 41, width: 118, height: 28 }),
    intrinsic: Object.freeze({ width: 1119, height: 275 }),
    src: Object.freeze({
      orange: new URL("../assets/蝦皮購物_橘.png", import.meta.url),
      white: new URL("../assets/蝦皮購物_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 17, y: 144, width: 227, height: 23 }), photoshopPt: 25, canvasPt: 18.75, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 17, y: 171, width: 227, height: 31 }), photoshopPt: 32, canvasPt: 24, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 17, y: 207, width: 227, height: 13 }), photoshopPt: 14, canvasPt: 10.5, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 16, y: 236, width: 228, height: 169 }),
    emptySmallVerticalCentering: Object.freeze({ topY: 202, bottomY: 421 })
  }),
  cta: Object.freeze({
    box: Object.freeze({ x: 59, y: 421, width: 142, height: 36 }),
    radius: 18,
    photoshopPt: 23.666666666666668,
    canvasPt: 17.75,
    family: "regular",
    defaultText: "立即逛",
    defaultBackground: "#eac968",
    defaultTextColor: "#000000",
    letterSpacing: -1.3333333333333333,
    arrowWidth: 10,
    arrowHeight: 12,
    gap: 8,
    textOffsetX: 1,
    textOffsetY: -1,
    arrowOffsetX: 1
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
  alignmentOverlaySrc: new URL("../assets/對位/pixnet_sidesticker_260x480.png", import.meta.url)
});
