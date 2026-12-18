# SBS 生成器

SBS 是本機使用的素材生成平台，沿用成熟的 Canvas Renderer、控制台、商品構圖編輯、工單匯入、Workspace JSON 與完整專案輸出架構，供 Apple 曝光資源等項目使用。

## 目前狀態

- Apple - 曝光資源（BN）已完成六個正式版位及人工驗收：DD Card BN、Mall HBN、C2C POPUP BN、IG限動、SCBN、AR。
- 支援共用商品圖片構圖、個別商品變形、圖層排序、Undo／Redo、JSON 還原、ZIP 輸出、Excel 工單匯入與禁用詞檢查。
- Apple - OM 01–07 Renderer、首頁入口及 01–05 控制台串聯均已完成；控制台使用 BN UI shell 與 OM 專屬 orchestration。OM 06–09 控制台串聯、Excel 工單、Workspace JSON、整批 ZIP 與共用輸出政策仍為 Deferred/Pending。
- 原始 SPX 專案不屬於 SBS 執行依賴，且不得由 SBS 修改。

## 本機啟動

從 SBS 根目錄雙擊：

[`啟動 SBS 生成器（Chrome）.command`](<./啟動 SBS 生成器（Chrome）.command>)

正式控制台使用 `http://127.0.0.1:4179/`。BN 獨立版位 Manual Verification Viewer 使用 Port `4178`；OM 01–07 共用 `Apple/OM/launch/viewer.html`，各自以獨立啟動檔帶入 layout query，不新增版位專屬 HTML。

啟動檔會確認 Port 4179 是否已有 SBS Server；若是同一 SBS 根目錄則沿用，若為其他程序則停止並提示，避免誤開其他專案。

## 基本操作

1. 開啟 SBS 首頁。
2. 選擇「Apple - 曝光資源」或「Apple - OM」進入對應正式控制台。
3. 由左側切換版位，或在中央 Preview 滾輪切換可見版位。
4. 於右側編輯文字、顏色、Logo 模式與商品構圖。
5. 可匯入符合契約的 Excel 工單或既有 SBS JSON。
6. 確認文案沒有未處理禁用詞後，下載完整專案 ZIP。

Apple - OM 控制台路徑為 `Apple/OM/console.html?item=om&style=om-default`；OM Excel、Workspace、整批 ZIP 與輸出整合尚未開放，相關控制項保留 BN UI 位置並停用。

## 正式文件

- [Architecture](./docs/Architecture.md)：SBS 根層、Apple 共用層與 BN 專屬層的架構及資料流。
- [AI Handoff](./docs/AI-HANDOFF.md)：交接、修改範圍與驗證原則。
- [Changelog](./docs/CHANGELOG.md)：SBS 建立後的主要功能與架構調整。
- [Apple 曝光資源 BN 正式規格](./Apple/BN/docs/Apple_曝光資源BN_正式規格.md)：六個版位的現行實作規格。
- [Apple - OM 正式規格](./Apple/OM/docs/Apple_OM_正式規格.md)：九個 OM 版位的 Living Spec 與實作狀態。

## 維護界線

修改前先閱讀正式文件並檢查實際程式。未經 Jamie 授權，不修改原始 SPX、不開始下一個 OM 版位、不重構無關功能、不改變已驗收版位規格，也不執行 Git、Commit 或 Push。
