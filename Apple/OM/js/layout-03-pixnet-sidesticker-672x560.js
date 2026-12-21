// Apple - OM：03_pixnet_sidesticker_672x560 descriptor。
// Renderer、文字量測、Logo luminance、CTA 與商品構圖均沿用 Apple/shared。

export const LAYOUT_03_PIXNET_SIDESTICKER_672X560 = Object.freeze({
  id: "03-pixnet-sidesticker-672x560",
  name: "03_pixnet_sidesticker_672x560",
  canvas: Object.freeze({ width: 672, height: 560 }),
  horizontalAlign: "center",
  logo: Object.freeze({
    box: Object.freeze({ x: 151, y: 49, width: 371, height: 38 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),
  secondaryLogo: Object.freeze({
    box: Object.freeze({ x: 572, y: 20, width: 75, height: 103 }),
    intrinsic: Object.freeze({ width: 83, height: 112 }),
    src: Object.freeze({
      orange: new URL("../assets/直式蝦皮購物_橘.png", import.meta.url),
      white: new URL("../assets/直式蝦皮購物_白.png", import.meta.url)
    })
  }),
  textOrder: Object.freeze(["title", "subtitle", "small1"]),
  text: Object.freeze({
    title: Object.freeze({ id: "title", label: "主標", box: Object.freeze({ x: 151, y: 95, width: 371, height: 38 }), photoshopPt: 40, canvasPt: 30, family: "medium", colorKey: "title", limit: 8 }),
    subtitle: Object.freeze({ id: "subtitle", label: "副標", box: Object.freeze({ x: 151, y: 140, width: 371, height: 50 }), photoshopPt: 51, canvasPt: 38.25, family: "bold", colorKey: "subtitle", limit: 7 }),
    small1: Object.freeze({ id: "small1", label: "小字", box: Object.freeze({ x: 151, y: 198, width: 371, height: 21 }), photoshopPt: 22, canvasPt: 16.5, family: "medium", colorKey: "small", limit: 14 })
  }),
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),
  productImage: Object.freeze({
    compositionSize: Object.freeze({ width: 657, height: 486 }),
    box: Object.freeze({ x: 178, y: 238, width: 316, height: 234 }),
    emptySmallVerticalCentering: Object.freeze({ topY: 190, bottomY: 492 }),
    scaling: Object.freeze({
      maxBox: Object.freeze({ x: 36, y: 238, width: 600, height: 234 })
    })
  }),
  cta: Object.freeze({
    box: Object.freeze({ x: 224, y: 492, width: 224, height: 56 }),
    radius: 28,
    photoshopPt: 36.81481481481482,
    canvasPt: 27.61111111111111,
    family: "regular",
    defaultText: "立即逛",
    defaultBackground: "#eac968",
    defaultTextColor: "#000000",
    letterSpacing: -2.074074074074074,
    arrowWidth: 15.555555555555555,
    arrowHeight: 18.666666666666668,
    gap: 12.444444444444445,
    textOffsetX: 1.5555555555555556,
    textOffsetY: -0.5555555555555556,
    arrowOffsetX: 2.5555555555555556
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
  alignmentOverlaySrc: new URL("../assets/對位/pixnet_sidesticker_672x560.png", import.meta.url)
});
