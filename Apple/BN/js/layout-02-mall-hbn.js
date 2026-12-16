// SPX 開獎秀 — 線上／電子BN：02_Mall HBN layout descriptor
// ---------------------------------------------------------------------------
// 本檔只描述 02 的正式 layout 資料；renderer pipeline 一律由 js/layout-engine.js
// 共用提供，本檔不含繪製邏輯、不複製 engine。
//
// 02 與 01 的版位層差異（Phase A 調查 ＋ Jamie 裁決）：
//   canvas 1200 × 360（01 為 531 × 792）
//   五個對位 box 共用左緣 x=98（01 為共用水平中心），故 horizontalAlign = "left"
//   小字 1／2 為 Regular（01 為 Medium）
//   store 底圖 1153 × 360 小於畫布，右對齊 x = 1200 − 1153 = 47
//
// Typography 換算（online-bn 共通）：Canvas pt = Photoshop pt × 72 / 96。
//   主標 40pt → 30pt、副標 60pt → 45pt、小字 24pt → 18pt。
// photoshopPt 僅為設計來源記錄，renderer 一律使用 canvasPt，不得寫 px。
//
// limits、default colors 為 online-bn 全版位共通值（Jamie 裁決）。
// 沒有 KV。對位圖只屬 Manual Verification Viewer 的 DOM overlay，不進 renderer。
// ---------------------------------------------------------------------------

export const LAYOUT_02_MALL_HBN = Object.freeze({
  id: "02-mall-hbn",
  name: "02_Mall HBN",

  canvas: Object.freeze({ width: 1200, height: 360 }),

  // HBN 對位圖的 Logo／文字皆以右側區域 x=640 的左緣為水平 anchor。
  horizontalAlign: "left",

  logo: Object.freeze({
    box: Object.freeze({ x: 640, y: 76, width: 490, height: 50 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),

  textOrder: Object.freeze(["title", "subtitle", "small1"]),

  text: Object.freeze({
    title: Object.freeze({
      id: "title",
      label: "主標",
      box: Object.freeze({ x: 640, y: 130, width: 490, height: 39 }),
      photoshopPt: 40,
      canvasPt: 30,
      family: "medium",
      colorKey: "title",
      limit: 8
    }),
    subtitle: Object.freeze({
      id: "subtitle",
      label: "副標",
      box: Object.freeze({ x: 640, y: 181, width: 490, height: 56 }),
      photoshopPt: 60,
      canvasPt: 45,
      family: "bold",
      colorKey: "subtitle",
      limit: 7
    }),
    small1: Object.freeze({
      id: "small1",
      label: "小字 1",
      box: Object.freeze({ x: 640, y: 255, width: 490, height: 22 }),
      photoshopPt: 24,
      canvasPt: 18,
      family: "regular",
      colorKey: "small",
      limit: 14
    }),
    small2: Object.freeze({
      id: "small2",
      label: "小字 2",
      box: Object.freeze({ x: 640, y: 284, width: 490, height: 22 }),
      photoshopPt: 24,
      canvasPt: 18,
      family: "regular",
      colorKey: "small",
      limit: 14
    })
  }),

  // local 2×：主標（Medium）＋小字（Regular）；副標 Bold 直接繪於正式 canvas。
  // offscreen 由 engine 以 canvas × 2 計算，即 2400 × 720。
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),

  productImage: Object.freeze({
    box: Object.freeze({ x: 162, y: 76, width: 340, height: 235 }),
    scaling: Object.freeze({
      maxBox: Object.freeze({ x: 83, y: 76, width: 498, height: 235 })
    })
  }),

  cta: Object.freeze({
    box: Object.freeze({ x: 938, y: 290, width: 240, height: 44 }),
    radius: 8,
    photoshopPt: 29,
    canvasPt: 21.75,
    family: "regular",
    defaultText: "放心買 安心退",
    defaultBackground: "#b8d8fe",
    defaultTextColor: "#0f3562",
    letterSpacing: 1.2,
    arrowWidth: 11,
    arrowHeight: 18,
    gap: 11,
    textOffsetX: 2,
    arrowOffsetX: 1
  }),

  colorFields: Object.freeze([
    Object.freeze({ id: "background", label: "背景色" }),
    Object.freeze({ id: "title", label: "主標顏色" }),
    Object.freeze({ id: "subtitle", label: "副標顏色" }),
    Object.freeze({ id: "small", label: "小字顏色" })
  ]),

  styles: Object.freeze({
    "smart-locker": Object.freeze({
      // Apple HBN 正式輸出只使用背景色；對位圖中的灰色矩形僅供 Viewer 疊圖。
      defaultColors: Object.freeze({
        background: "#0f3562",
        title: "#fffcb8",
        subtitle: "#b8d8fe",
        small: "#b8d8fe"
      })
    })
  }),

  alignmentOverlaySrc: new URL("../assets/對位/HBN.png", import.meta.url)
});
