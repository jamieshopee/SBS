# SBS AI Handoff

## 目前狀態

SBS 已完成 Apple - 曝光資源 BN 六個版位、正式控制台、獨立 Viewer、商品構圖編輯器、Excel 匯入、JSON 暫存／還原、ZIP 輸出、Mall HBN／SCBN 獨立商品縮放及全平台禁用詞檢查。上述功能已經 Jamie 人工驗收。

Apple - OM 尚未開發；首頁按鈕保留外觀但停用，不能把 OM 描述為已完成或自行建立 `Apple/OM/`。

開始新對話或新工作前，依序閱讀：

1. [`README.md`](../README.md)
2. [`Architecture.md`](./Architecture.md)
3. [`Apple_曝光資源BN_正式規格.md`](../Apple/BN/docs/Apple_曝光資源BN_正式規格.md)
4. [`CHANGELOG.md`](./CHANGELOG.md)

## 重要入口

- SBS 首頁：`index.html`
- 工具入口：`tools.json`
- BN 控制台：`Apple/BN/console.html`
- BN 控制台協調：`Apple/BN/js/online-bn.js`
- BN descriptor：`Apple/BN/js/layout-*.js`
- 共用 Renderer：`Apple/shared/js/layout-engine.js`
- 商品構圖：`Apple/shared/js/product-composition.js`、`product-composition-renderer.js`、`product-composition-editor.js`
- 控制項：`Apple/shared/js/controls.js`
- Excel：`Apple/BN/js/work-order-import.js`
- JSON：`Apple/BN/js/workspace-json.js`
- Export：`Apple/shared/js/export.js`、`Apple/BN/js/export-config.js`
- 禁用詞：`js/banwords.js`，資料為 `assets/banwords.xlsx`

## 開發原則

- 先讀實際程式、descriptor 與相關測試／路徑，再提出影響範圍。
- 只做需求直接需要的最小修改，沿用既有架構，不重新設計、不過度工程化、不重構無關程式。
- 六個已驗收版位的 Canvas、字體、座標、CTA、Logo、商品範圍、輸出契約及操作邏輯不可自行改動。
- 不把 Manual Verification Viewer 的 overlay 當成正式 Renderer 或 Export 功能。
- 不修改原始 `/Users/jamie/Documents/SPX`，也不依賴 `SPX/快速取件`。
- 不自行制定未確認的 OM 規格、Excel 欄位或輸出格式。
- 遇到未定義需求、規格衝突、現行程式與規格不一致，先停止並詢問 Jamie。
- Git Repository、Commit、Push、Tag 與 Release 均需 Jamie 另行授權。

## 驗證流程

1. 先做語法與靜態路徑檢查。
2. 用正式 SBS 啟動檔驗證 Port 4179 控制台。
3. 需要版位對位時使用對應 Port 4178 launcher 與 overlay。
4. 驗證正常流程、錯誤流程、資料還原與輸出，不以「程式載入」代替實際操作驗證。
5. 清楚區分 Codex 自動化驗證、技術測試與 Jamie Manual Validation。
6. 回報未測試、Deferred、既有問題與新 Regression，不捏造 PASS。

## 後續 Apple - OM 方向

OM 未來應採 `Apple/shared/` 共用核心加上 `Apple/OM/` 專屬 descriptor、設定、素材與輸出契約。先盤點 OM 的實際規格，再沿用適用的 controls、商品構圖、文字驗證、禁用詞、Workspace 與 Export 核心；不得複製 BN 版位設定，也不得假設 BN 的 geometry、Excel 欄位或輸出限制適用 OM。

## 文件與變更

任何已確認需求完成後，才更新相應正式文件與 Changelog。文件必須反映實際程式，不得把提案、未完成項目或未驗證項目寫成現行功能。
