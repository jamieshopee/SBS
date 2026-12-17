# SBS AI Handoff

## 目前狀態

SBS 已完成 Apple - 曝光資源 BN 六個版位、正式控制台、獨立 Viewer、商品構圖編輯器、Excel 匯入、JSON 暫存／還原、ZIP 輸出、Mall HBN／SCBN 獨立商品縮放及全平台禁用詞檢查。上述功能已經 Jamie 人工驗收。

Apple - OM 已完成 `01_Ad2_Bottomstory` 獨立版位，Jamie 第三輪人工校稿及 Final Integrity Review PASS；其餘四個版位 Pending。OM 控制台、Excel 工單、首頁入口、完整 Workspace 整合及跨版位構圖一致性驗證尚未完成。

目前 HEAD：`618652a1ab145b05b83b95efdf08c426fb1ce9ef`。Code Commit：`feat(om): implement Ad2 Bottomstory and configurable product composition`；Parent：`cbdc315eded913882d6ab22f068d3dee56e4605f`。

開始新對話或新工作前，依序閱讀：

1. [`README.md`](../README.md)
2. [`Architecture.md`](./Architecture.md)
3. [`Apple_曝光資源BN_正式規格.md`](../Apple/BN/docs/Apple_曝光資源BN_正式規格.md)
4. [`Apple_OM_正式規格.md`](../Apple/OM/docs/Apple_OM_正式規格.md)
5. [`CHANGELOG.md`](./CHANGELOG.md)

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
- OM 第一版位 Viewer：`Apple/OM/launch/viewer.html`
- OM 第一版位 descriptor：`Apple/OM/js/layout-01-ad2-bottomstory.js`、`Apple/OM/js/om-ad2.js`
- 禁用詞：`js/banwords.js`，資料為 `assets/banwords.xlsx`

## 開發原則

- 先讀實際程式、descriptor 與相關測試／路徑，再提出影響範圍。
- 只做需求直接需要的最小修改，沿用既有架構，不重新設計、不過度工程化、不重構無關程式。
- 六個已驗收版位的 Canvas、字體、座標、CTA、Logo、商品範圍、輸出契約及操作邏輯不可自行改動。
- 不把 Manual Verification Viewer 的 overlay 當成正式 Renderer 或 Export 功能。
- 不修改原始 `/Users/jamie/Documents/SPX`，也不依賴 `SPX/快速取件`。
- 不自行制定未確認的 OM 規格、Excel 欄位或輸出格式；後續版位須先更新 OM Living Spec。
- 遇到未定義需求、規格衝突、現行程式與規格不一致，先停止並詢問 Jamie。
- Git Repository、Commit、Push、Tag 與 Release 均需 Jamie 另行授權。

## 驗證流程

1. 先做語法與靜態路徑檢查。
2. 用正式 SBS 啟動檔驗證 Port 4179 控制台。
3. 需要版位對位時使用對應 Port 4178 launcher 與 overlay。
4. 驗證正常流程、錯誤流程、資料還原與輸出，不以「程式載入」代替實際操作驗證。
5. 清楚區分 Codex 自動化驗證、技術測試與 Jamie Manual Validation。
6. 回報未測試、Deferred、既有問題與新 Regression，不捏造 PASS。

本次 OM 驗證中，Codex 完成 editor 尺寸、單／雙／三商品流程、Tooltip 與 JPG 技術驗證；BN TIFF 縮圖、兩商品 ZIP、Workspace JSON version 2 及 `parseWorkspaceJson()` 解析亦完成。Codex 自動化 BN 拖曳未形成可確認的 committed gesture，不宣稱該項自動化 PASS；BN 移動、縮放、旋轉及帶入版位構圖由 Jamie 人工回歸驗收 PASS。JSON 解析結果不擴大代表所有 Workspace UI 還原流程均已完整驗證。

## 後續 Apple - OM 方向

OM 後續應採 `Apple/shared/` 共用核心加上 `Apple/OM/` 專屬 descriptor、設定、素材與輸出契約。下一個待製作版位為 `02_pixnet_sidesticker_260x480`；直接沿用 shared 商品圖片編輯器並指定 OM 657×486 `compositionSize`，不得複製 editor，也不得假設 BN 的 geometry、Excel 欄位或輸出限制適用 OM。

六個 Jamie 自行放入的 OM 對位／Logo 素材保留作後續版位使用；未經核准不得刪除、移動、修改或提前提交。

## 文件與變更

任何已確認需求完成後，才更新相應正式文件與 Changelog。文件必須反映實際程式，不得把提案、未完成項目或未驗證項目寫成現行功能。
