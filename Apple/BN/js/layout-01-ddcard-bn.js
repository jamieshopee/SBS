// SPX 開獎秀 — 線上／電子BN：01_DDcard BN layout descriptor
// ---------------------------------------------------------------------------
// 本檔只描述 01 的正式 layout 資料；renderer pipeline 一律由 js/layout-engine.js
// 共用提供，本檔不含繪製邏輯。
//
// 01 的全部正式數值未因共用化而改變（Jamie Manual Verification PASS、
// Code Commit 3c022a9）：
//   canvas 531 × 792
//   Logo box 77,89,377×64，contain ＋ 水平置中 ＋ 垂直置中
//   主標 30pt Medium／副標 45pt Bold／小字 18pt Medium
//   文字水平 ink-box center、垂直 ink-box center
//   supersampled：主標＋小字；direct：副標
//   limits 8 / 7 / 14
//   Photoshop global geometry 以畫板偏移 (8,490) 轉為 Canvas-local；
//   商品圖 (45,829,456,315) → (37,339,456,315)，CTA (153,1165,240,44)
//   → (145,675,240,44)。
//
// Typography 換算（online-bn 共通）：Canvas pt = Photoshop pt × 72 / 96。
// photoshopPt 僅為設計來源記錄，renderer 一律使用 canvasPt，不得寫 px。
//
// 沒有 KV。對位圖只屬 Manual Verification Viewer 的 DOM overlay，不進 renderer。
// ---------------------------------------------------------------------------

export const LAYOUT_01_DDCARD_BN = Object.freeze({
  id: "01-ddcard-bn",
  name: "01_DDcard BN",

  canvas: Object.freeze({ width: 531, height: 792 }),

  // 01 的五個對位 box 共用同一水平中心（265.5），因此水平為 ink-box center。
  horizontalAlign: "center",

  logo: Object.freeze({
    box: Object.freeze({ x: 35, y: 103, width: 457, height: 50 }),
    intrinsic: Object.freeze({ width: 680, height: 100 }),
    src: Object.freeze({
      // 既有共用 logoMode 的 orange key 在 Apple 版位對應黑色 Logo。
      orange: new URL("../../shared/assets/Apple 授權經銷商_黑.png", import.meta.url),
      white: new URL("../../shared/assets/Apple 授權經銷商_白.png", import.meta.url)
    })
  }),

  textOrder: Object.freeze(["title", "subtitle", "small1"]),

  text: Object.freeze({
    title: Object.freeze({
      id: "title",
      label: "主標",
      box: Object.freeze({ x: 90, y: 170, width: 351, height: 37 }),
      photoshopPt: 40,
      canvasPt: 30,
      family: "medium",
      colorKey: "title",
      limit: 8
    }),
    subtitle: Object.freeze({
      id: "subtitle",
      label: "副標",
      box: Object.freeze({ x: 43, y: 221, width: 445, height: 57 }),
      photoshopPt: 60,
      canvasPt: 45,
      family: "bold",
      colorKey: "subtitle",
      limit: 7
    }),
    small1: Object.freeze({
      id: "small1",
      label: "小字",
      box: Object.freeze({ x: 43, y: 296, width: 445, height: 22 }),
      photoshopPt: 24,
      canvasPt: 18,
      family: "medium",
      colorKey: "small",
      limit: 14
    })
  }),

  // local 2×：主標＋小字；副標 Bold 直接繪於正式 canvas。
  supersampledFields: Object.freeze(["title", "small1"]),
  directFields: Object.freeze(["subtitle"]),

  productImage: Object.freeze({
    box: Object.freeze({ x: 37, y: 339, width: 456, height: 315 }),
    emptySmallVerticalCentering: Object.freeze({ topY: 278, bottomY: 675 })
  }),

  cta: Object.freeze({
    box: Object.freeze({ x: 145, y: 675, width: 240, height: 44 }),
    // 底色矩形依 overlay 像素邊界獨立右移 1px；文字／箭頭仍沿用 box。
    backgroundBox: Object.freeze({ x: 146, y: 675, width: 240, height: 44 }),
    radius: 8,
    photoshopPt: 29,
    canvasPt: 21.75,
    family: "regular",
    defaultText: "放心買 安心退",
    defaultBackground: "#b8d8fe",
    defaultTextColor: "#0f3562",
    // Overlay pixel measurement：箭頭實際 ink bbox 約 10×16，
    // 文字 ink 右緣至箭頭左緣的目標距離為 10px。
    letterSpacing: 1.2,
    arrowWidth: 11,
    arrowHeight: 18,
    gap: 11,
    textOffsetX: 2,
    arrowOffsetX: 1
  }),

  // 四個文字顏色控制；本版位只有一行小字。
  colorFields: Object.freeze([
    Object.freeze({ id: "background", label: "背景色" }),
    Object.freeze({ id: "title", label: "主標顏色" }),
    Object.freeze({ id: "subtitle", label: "副標顏色" }),
    Object.freeze({ id: "small", label: "小字顏色" })
  ]),

  // backgroundPlacement 的 width／height 同時是底圖 intrinsic size 的期望值，
  // 不另設第二份尺寸常數，避免兩處數值漂移。
  styles: Object.freeze({
    "smart-locker": Object.freeze({
      defaultColors: Object.freeze({
        background: "#0f3562",
        title: "#fffac8",
        subtitle: "#b8d8fe",
        small: "#b8d8fe"
      })
    })
  }),

  // Manual Verification Viewer 專用對位 overlay，不進 renderer、不進未來 Export。
  alignmentOverlaySrc: new URL("../assets/對位/DD Card BN.png", import.meta.url)
});
