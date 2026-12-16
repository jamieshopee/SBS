// BN 專屬輸出契約；ZIP／圖片壓縮實作位於 shared/js/export.js。
export const OUTPUT_BY_LAYOUT_ID = Object.freeze({
  "01-ddcard-bn": Object.freeze({ fileName: "DD Card BN (APP).jpg", mimeType: "image/jpeg", maxBytes: 245 * 1024 }),
  "02-mall-hbn": Object.freeze({ fileName: "Mall HBN.jpg", mimeType: "image/jpeg", maxBytes: 145 * 1024 }),
  "04-pop-up": Object.freeze({ fileName: "C2C POPUP BN.png", mimeType: "image/png", maxBytes: 245 * 1024 }),
  "05-ig": Object.freeze({ fileName: "IG限動.jpg", mimeType: "image/jpeg", maxBytes: 450 * 1024 }),
  "05-scbn": Object.freeze({ fileName: "SCBN(商城 Collection).jpg", mimeType: "image/jpeg", maxBytes: 60 * 1024 }),
  "06-ar": Object.freeze({ fileName: "AR.jpg", mimeType: "image/jpeg", maxBytes: null })
});
