# SBS Changelog

本文件記錄 SBS 自原始 SPX 複製建立後的主要功能與架構調整。歷史日期、Commit、Hash、Tag 與 Release 未有可靠紀錄者不補寫。

## SCBN vendorName limit alignment

- 將 SCBN 廠商名稱的 layout descriptor 上限由 8 統一為 9 字。
- Excel、JSON、手動控制台及禁用詞替換後驗證均採用 9 字上限。

## Initial baseline

- 建立 SBS 入口首頁與 `tools.json`。
- 將 Apple - 曝光資源導向正式 BN 控制台。
- 保留 Apple - OM 首頁入口；第一個 OM 版位以獨立 Viewer 交付，控制台整合仍暫停。
- 將 Apple 專案整理為 `Apple/shared/` 共用核心與 `Apple/BN/` 專屬版位架構。

## Apple - 曝光資源 BN

- 建立並驗收六個正式版位：01_DD Card BN (APP)、02_Mall HBN、03_C2C POPUP BN、04_IG限動、05_SCBN(商城 Collection)、06_AR。
- 完成 Apple 授權經銷商黑／白 Logo 與 Auto／黑色／白色模式。
- 依各版位 descriptor 完成 Canvas、文字、商品區域、CTA、背景與對位 Viewer。
- 建立六個獨立 Port 4178 Viewer launcher。
- 將正式控制台與獨立 Viewer 接到同一份 descriptor／Renderer。

## 商品圖片與構圖

- 建立共用 760×527 商品構圖資料模型與 Renderer。
- 支援原始圖片 Data URL、Alpha Bounds、透明像素、單張／多張自動排列、拖曳、等比例縮放、旋轉、重疊與圖層順序。
- 完成 Draft／Committed State、Confirm、Cancel、Reset、Undo／Redo、鍵盤快捷鍵及圖層排序操作。
- 支援 PNG、JPEG、WebP 與已核准範圍的 TIFF runtime 解碼／Orientation。
- 完成 Mall HBN 與 SCBN 版位獨立商品縮放；其他版位維持共用 100% 構圖。

## 控制台與資料流

- 完成右側欄文字、顏色、Logo、CTA、商品圖片與固定底部操作區 UI。
- 完成版位切換、中央 Preview 滾輪切換、動態可見版位編號與 Excel 工單版位篩選。
- 保留 CTA 由 descriptor 固定文案決定，使用者只調整 CTA 顏色。

## Excel、JSON 與 ZIP

- 完成讀取名稱包含「曝光資源總覽」的 Excel 工作表與正式儲存格契約。
- 完成 Excel 文字、顏色、版位勾選驗證與 atomic commit。
- 完成 SBS Workspace JSON version 2、商品原始圖片內嵌、完整構圖與獨立縮放還原。
- 完成六個版位輸出、JPG／PNG 大小限制、PNG 透明背景、JSON 與 ZIP 命名規則。

## 平台與資產整理

- 移除已確認不使用的快速取件 runtime 依賴；Apple - OM 首頁入口仍保留外觀並暫停整合。
- 清理已確認過時素材與舊入口；保留必要共用資產、第三方函式庫、License、字型與對位圖。
- 移除 QR Code runtime 功能及其專屬模組，保留既有 JSON 舊欄位形狀以維持匯入相容性。
- 修正正式字型引用至 SBS 根層 `fonts/`。

## 全平台禁用詞

- 新增 `SBS/js/banwords.js`，共用讀取 `SBS/assets/banwords.xlsx`。
- 將禁用詞檢查接入手動文字、Excel 匯入、JSON 匯入及 ZIP 下載前檢查。
- 保留替換、無替換警告、排除條件、自訂訊息、字數驗證與資料載入失敗 fail-closed 行為。

## 文件基線

- 建立 SBS 第一套正式文件：README、Architecture、AI-HANDOFF、CHANGELOG 與 Apple BN 正式規格。
- 舊 SPX「開獎秀」文件不再作為 SBS 現行正式規格。

## Apple - OM 01_Ad2_Bottomstory

- 完成 `01_Ad2_Bottomstory` 獨立版位、Viewer 與 Chrome 啟動檔；其餘四個 OM 版位仍 Pending。
- shared 商品圖片 editor、Renderer 與 layout engine 支援 `compositionSize`；BN 預設維持 760×527，OM 使用 657×486，修正 OM 商品構圖映射不一致與額外留白。
- 修正 OM Viewer 缺少 `[hidden] { display:none !important; }` 造成 Tooltip 持續遮擋的問題，保留原有 hover／focus 提示。
- OM 第三輪 Jamie 人工校稿及 Final Integrity Review PASS；BN 商品移動、縮放、旋轉與帶入版位構圖的 Jamie Manual Regression Validation PASS。
- Code Commit：`618652a1ab145b05b83b95efdf08c426fb1ce9ef`，message：`feat(om): implement Ad2 Bottomstory and configurable product composition`。
