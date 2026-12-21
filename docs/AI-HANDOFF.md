# SBS AI Handoff

## 目前狀態

SBS 已完成 Apple - 曝光資源 BN 六個版位、正式控制台、獨立 Viewer、商品構圖編輯器、Excel 匯入、JSON 暫存／還原、ZIP 輸出、Mall HBN／SCBN 獨立商品縮放、Add Placement 及全平台禁用詞檢查。上述功能已經 Jamie 人工驗收。

Apple - OM 01–09 Renderer、首頁入口、九個版位控制台串聯、Excel 工單匯入、Workspace JSON 暫存／還原及完整專案 ZIP 均完成 Jamie 人工驗收。OM 控制台沿用 BN UI shell；BN／OM 共用輸出策略已接入，正式下載入口仍僅為完整專案 ZIP。

目前 HEAD：`da57ab18b99863584b44d472cfc2a512863885d8`。最新 Code Commit：`refactor(apple): simplify product editor title`；Parent：`66ac01f95750fd8ca7d77acbeea25706965823bd`。本次 UI Copy Improvement 將商品圖片編輯器左上角可見標題由「商品圖片編輯器」改為「商品圖片編輯」；本階段文件更新尚待建立 Docs Commit。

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
- OM Excel：`Apple/OM/js/work-order-import.js`
- JSON：`Apple/BN/js/workspace-json.js`
- Export：`Apple/shared/js/export.js`、`Apple/BN/js/export-config.js`
- OM 共用 Viewer：`Apple/OM/launch/viewer.html`
- OM 01 descriptor：`Apple/OM/js/layout-01-ad2-bottomstory.js`、`Apple/OM/js/om-ad2.js`
- OM 02 layout query：`viewer.html?layout=02-pixnet-sidesticker-260x480`
- OM 02 descriptor：`Apple/OM/js/layout-02-pixnet-sidesticker-260x480.js`、`Apple/OM/js/om-pixnet-sidesticker-260x480.js`
- OM 03 layout query：`viewer.html?layout=03-pixnet-sidesticker-672x560`
- OM 03 descriptor：`Apple/OM/js/layout-03-pixnet-sidesticker-672x560.js`、`Apple/OM/js/om-pixnet-sidesticker-672x560.js`
- OM 04 layout query：`viewer.html?layout=04-taboola-1067x600`
- OM 04 descriptor：`Apple/OM/js/layout-04-taboola-1067x600.js`、`Apple/OM/js/om-taboola-1067x600.js`
- OM 05 layout query：`viewer.html?layout=05-taboola-1067x1067`
- OM 05 descriptor：`Apple/OM/js/layout-05-taboola-1067x1067.js`、`Apple/OM/js/om-taboola-1067x1067.js`
- OM 06 layout query：`viewer.html?layout=06-google-pmax-960x1200`
- OM 06 descriptor：`Apple/OM/js/layout-06-google-pmax-960x1200.js`、`Apple/OM/js/om-google-pmax-960x1200.js`
- OM 07 layout query：`viewer.html?layout=07-google-pmax-1200x628`
- OM 07 descriptor：`Apple/OM/js/layout-07-google-pmax-1200x628.js`、`Apple/OM/js/om-google-pmax-1200x628.js`
- OM 08 layout query：`viewer.html?layout=08-google-pmax-1200x1200`
- OM 08 descriptor：`Apple/OM/js/layout-08-google-pmax-1200x1200.js`、`Apple/OM/js/om-google-pmax-1200x1200.js`
- OM 09 layout query：`viewer.html?layout=09-cpas-1080x1080`
- OM 09 descriptor：`Apple/OM/js/layout-09-cpas-1080x1080.js`、`Apple/OM/js/om-cpas-1080x1080.js`
- OM 控制台：`Apple/OM/console.html`、`Apple/OM/js/registry.js`、`Apple/OM/js/console-om.js`；入口為 `Apple/OM/console.html?item=om&style=om-default`
- 禁用詞：`js/banwords.js`，資料為 `assets/banwords.xlsx`

## 開發原則

- 先讀實際程式、descriptor 與相關測試／路徑，再提出影響範圍。
- 只做需求直接需要的最小修改，沿用既有架構，不重新設計、不過度工程化、不重構無關程式。
- 九個已驗收版位的 Canvas、字體、座標、CTA、Logo、商品範圍、輸出契約及操作邏輯不可自行改動。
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

本次 OM 02 Codex 技術驗證完成正常 Chrome PNG：260×480、18,318 bytes、有效 RGBA PNG、72 DPI metadata、容量小於 153600 bytes；並完成 BN ZIP smoke test、C2C POPUP PNG smoke test，以及四個 BN CTA 的 byte-identical 回歸。Jamie 已確認 OM 02 視覺、CTA、商品圖片及正常 PNG 下載 PASS。OM 02 單／雙／三商品完整自動化互動測試未完成，不宣稱 Codex 自動化 PASS。

OM 03 Jamie Manual Validation：文字、Logo、CTA、單／雙／三商品智慧型置入、個別商品移動／縮放／旋轉、Reset、商品編輯器與 Viewer 構圖一致性均 PASS。共用 OM Viewer 的三個 layout query、Canvas、控制項、對位圖、Tooltip、商品編輯入口及未知／缺少 layout fail-closed 已完成技術驗證；`node --check`、`zsh -n` 與 `git diff --check` 通過。OM 03 正式 JPG、小於 153600 bytes、72 DPI、Encoder、容量控制、metadata 與整批 ZIP 仍 Deferred，不得宣稱下載驗收完成。

OM 04 Jamie Manual Validation：視覺、文字、Logo、黑白連動、單／雙／三商品智慧型置入、個別商品移動／縮放／旋轉、Reset、商品編輯器與 Viewer 構圖一致性及 Chrome 雙擊啟動均 PASS。Codex Technical Verification：OM 04 Canvas 1067×600、對位圖、無 CTA、657×486 商品編輯器、Tooltip、OM 01／02／03 dispatch、`node --check`、`zsh -n`、`test -x` 與 `git diff --check` 通過；啟動檔 Git mode `100755`。OM 04 正式 JPG、容量、72 DPI、Encoder、metadata、下載及 ZIP 仍 Deferred，不得宣稱下載驗收完成。

OM 控制台整合：Jamie 已確認 OM 入口、BN UI shell、九個版位切換、商品帶入、文字及換色正常；OM 03／05／06／08 商品大小滑桿、最大商品框、比例保存、版位切換與 Reset 正常。OM Confirm 尺寸根因為 OM orchestration 的 `getCompositionScaleLimit()` 漏傳 `COMPOSITION_SIZE`，修正後明確使用 657×486；BN 仍使用 760×527。未宣稱 BN 完整功能重新驗收。

OM Excel 工單匯入：Jamie 實際 XLSX Chrome Manual Validation 全部 PASS。OM 使用 `Apple/OM/js/work-order-import.js`，讀取 B13～B22、C21 及九組 B／E 勾選與檔名欄位；全部未勾選／全部勾選顯示九個版位，部分勾選建立目前 `visibleLayouts`。OM 02 格式 metadata 為 PNG，其餘八個版位為 JPG；B17 商品檔名不作為圖片匯入。`node --check`、HTTP smoke test、Browser Console 檢查與 `git diff --check` 通過。

OM Workspace／完整專案輸出：Workspace format 為 `SPX Lottery Show Online OM Workspace`、version `1`、`styleId=om-default`；保存商品 Data URL、657×486 composition、工單狀態、九個 Layout ID、輸出檔名／格式及 OM 03／05／06／08 獨立縮放狀態。OM 使用 `Apple_OM_MMDD.zip`／`Apple_OM_MMDD.json`，BN 使用 `Apple曝光資源_MMDD.zip`／`Apple曝光資源_MMDD.json`；兩者均不提供單獨圖片或 JSON 下載。Jamie Chrome Manual Validation、實際 ZIP 檔案層驗證及 BN regression 均 PASS。

Add Placement：Excel 工單或 JSON 暫存檔成功匯入後，若尚有未加入正式版位，顯示左側固定底部「＋ 增加版位」。共用 `Apple/shared/js/add-placement-modal.js` 僅列出未加入版位，支援多選、取消、ESC、backdrop 與 disabled 確認；Modal 顯示名稱不含前置編號。原有版位順序與編號保留，新增版位接續底部，同批依正式 `LAYOUTS` 順序排列，確認後切換至該批第一個新增版位；Workspace、JSON 與 Export 皆沿用既有機制，不修改 schema、Excel parser、Renderer、商品智慧置入或 Export core。

Add Placement 驗證：第一輪 Jamie Manual Verification 發現 OM 匯入後按鈕未顯示，以及 Modal 名稱／追加編號 UX 問題；已加入 OM `itemActions` mount fallback 並修正 Modal 顯示名稱與追加順序。第二輪 Jamie Manual Verification：Apple - BN 與 Apple - OM 所有驗收項目 PASS。Codex 實際完成 `node --check`、追加順序 assertion、BN／OM 初始瀏覽器 smoke check、Browser Console error/warn 檢查及 `git diff --check`；Codex 未自行執行正式 Excel／JSON／Export 操作，不將其宣稱為 Codex 自動化 PASS。

OM 06 Jamie Manual Validation：Chrome Viewer 與正式控制台的文字、Logo、定位、商品構圖及操作均 PASS。Codex Technical Verification：960×1200 Canvas、對位圖、657×486 composition、商品框 `x=110,y=595,w=741,h=550`、`node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。

OM 07 Jamie Manual Validation：Chrome Viewer 與正式控制台的文字、Logo、定位、商品構圖及操作均 PASS。Codex Technical Verification：1200×628 Canvas、對位圖、657×486 composition、商品框 `x=609,y=129,w=564,h=418`、`node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。

OM 08 Jamie Manual Validation：Chrome Viewer 與正式控制台的文字、Logo、定位、商品構圖及操作均 PASS。Codex Technical Verification：1200×1200 Canvas、對位圖、657×486 composition、商品框 `x=201,y=566,w=798,h=591`、`node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。

OM 09 Jamie Manual Validation：Chrome Viewer 與正式控制台的文字、Logo、定位、商品構圖及操作均 PASS。Codex Technical Verification：1080×1080 Canvas、對位圖、657×486 composition、商品框 `x=208,y=540,w=664,h=493`、`node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。

驗證限制：部分勾選 ZIP 已通過 Jamie Chrome 人工驗收，但未取得獨立 ZIP 進行檔案層驗證；OM 04／05 實際輸出均低於 1MB，建議容量與正式上限的分類規則已由程式策略確認。真實瀏覽器 JPEG／PNG Encoder 壓縮失敗注入、真實 PNG metadata 失敗注入及真實 BN／OM 超限圖片完整 ZIP 下載注入未獨立執行；相關分支以 exact-source 暫時性測試及程式路徑確認，不記為完整瀏覽器故障注入 PASS。

## 後續 Apple - OM 方向

OM 01–09 Renderer、九個版位控制台串聯及 OM 03／05／06／08 商品大小調整均已完成。後續仍應採 `Apple/shared/` 共用核心加上 `Apple/OM/` 專屬 orchestration、descriptor、設定、素材與輸出契約；不得複製 editor 或假設 BN 的 geometry、Excel 欄位或輸出限制適用 OM。OM 05 沿用共用 `Apple/OM/launch/viewer.html` 與 OM 657×486 `compositionSize`，商品框為 657×486、scale 1。

OM 05 對位素材 `Apple/OM/assets/對位/Taboola_1067x1067.png` 已隨 Code Commit 05 納入；後續不得修改、移動或重新編碼。

後續新增 OM Chrome `.command` 啟動檔，必須同時確認 executable permission、`test -x`、`zsh -n` 與 Git mode `100755`；不得以 `zsh -n` 單獨代替雙擊啟動驗證。

OM 01–09 Renderer、控制台串聯、Excel 工單匯入、Workspace JSON 及完整專案 ZIP 已完成，但不等同整套 Apple OM 生成器或正式 Release 已完成。後續仍須依 Jamie 授權處理其他未核准的產品整合事項。

## 文件與變更

任何已確認需求完成後，才更新相應正式文件與 Changelog。文件必須反映實際程式，不得把提案、未完成項目或未驗證項目寫成現行功能。

## 無小字時商品圖片垂直置中

- Code Commit：`b450ecb0ff52d60c3f884cacd443704aa8fbf623`；message：`feat(apple): center product images when small text is empty`；parent：`8b28621755cc277fc7670c9ea5a06a053a1e3c89`；6 files changed，40 insertions、7 deletions。
- 功能僅適用 BN 01、BN 03、BN 04、OM 02、OM 06。有小字維持原始商品範圍；無小字依共用剩餘可用空間垂直置中公式，僅改變 Y，X／W／H 不變。空字串與純空白均視為無小字；BN 03 僅使用 `small1`。
- 實作由 descriptor 的核准 `topY`／`bottomY` 與 shared `resolveProductImageGeometry()` 提供；不覆寫原始 descriptor、不累積位移、不改變商品構圖、智慧置入、Workspace schema、UI 或非目標版位。OM 06 的 `productImage.box` 與 `scaling.maxBox` 同步位移。
- Codex 自動化驗證：公式座標、空字串／純空白、反覆切換、X／W／H、OM 06 同步位移、非目標版位、語法檢查及 `git diff --check` PASS。
- Jamie Manual Validation：五個版位視覺效果、工單匯入、手動刪除／補回小字、純空白、反覆切換、商品構圖與編輯器、OM 06 商品大小調整、Workspace 暫存／匯入、Preview／Export 一致性及其他版位正常均 PASS。

## OM 03 無小字時商品圖片垂直置中

- Code Commit：`c8dffe7ab4fd179a7a6213120e3e984f27d5bc35`；message：`feat(om): enable empty small text centering for pixnet 672x560`；parent：`2ca3397109c50110121a677bc573f6ff8c684d9d`；1 file changed，1 insertion。
- OM 03 `pixnet_sidesticker_672x560` Canvas 為 672×560，實際生效小字欄位為 `small1`。副標下緣 Y=`190`、CTA 上緣 Y=`492`；原始商品框為 `x=178,y=238,w=316,h=234`，無小字依共用公式得到 `x=178,y=224,w=316,h=234`，上移 `14px`。
- 無小字時 `scaling.maxBox` 由 `x=36,y=238,w=600,h=234` 同步移至 `x=36,y=224,w=600,h=234`；兩個框與副標、CTA 的間距皆為 `34px`。有 `small1` 時恢復原始位置，空白與純空白均視為無小字，反覆切換不累積位移。
- 本次僅於 OM 03 descriptor 新增 `emptySmallVerticalCentering` 的 `topY=190`、`bottomY=492`；沿用既有 `resolveProductImageGeometry()`，未寫死 Y=`224`，未修改共用 Renderer、商品構圖、智慧置入、Workspace schema、UI 或其他版位。OM 03 是依實際版面構成核准新增的橫式版位，不代表其他橫式版位自動啟用。
- Codex 自動化驗證：有／無／純空白小字、商品框與 `maxBox` 定位、X／W／H、反覆切換、前次五個版位回歸、非目標 BN 02、`node --check`、`git diff --check` 及 Preview／Export 共用定位解析邏輯均 PASS。
- Jamie Manual Validation（2026-12-21）八項全部 PASS：有小字原始位置、刪除小字上移 14px、補回小字恢復、純空白、反覆切換、商品編輯器／大小／排列／旋轉／縮放、暫存下載／重新匯入，以及 Preview／Export 實際輸出一致性。

## OM 08／OM 09 無小字時商品圖片垂直置中

- Code Commit：`36216d5dda07e7dac3b9cd24baa202b217a9e8c0`；message：`feat(om): enable empty small text centering for pmax and cpas square layouts`；parent：`f46f551db769d11791ec90c6ab1c78b0bf62240b`；2 files changed，3 insertions、1 deletion。
- 功能適用版位由六個增加為八個：BN 01、BN 03、BN 04、OM 02、OM 03、OM 06、OM 08、OM 09。OM 08／OM 09 為依實際版面構成核准新增的正方形版位，不代表其他正方形或無 CTA 版位自動啟用。
- OM 08 Canvas 1200×1200，`small1` 為實際生效小字欄位；副標下緣 Y=`459`，以 Canvas 底部 Y=`1200` 為可用空間下緣。原始商品框 `x=201,y=566,w=798,h=591`，無小字依共用公式得到 `x=201,y=534,w=798,h=591`，上移 `32px`；`scaling.maxBox` 同步由 `x=62,y=566,w=1075,h=591` 移至 `x=62,y=534,w=1075,h=591`，上下間距皆為 `75px`。
- OM 09 Canvas 1080×1080，`small1` 為實際生效小字欄位；副標下緣 Y=`444`，以 Canvas 底部 Y=`1080` 為可用空間下緣。原始商品框 `x=208,y=540,w=664,h=493`，無小字依共用公式得到 `x=208,y=515.5,w=664,h=493`，上移 `24.5px`，上下間距皆為 `71.5px`；OM 09 無 `scaling.maxBox`，未新增。
- 有 `small1` 時維持原始位置，無 `small1` 或純空白時啟用置中，補回小字恢復原始位置，反覆切換不累積位移；X／W／H、商品構圖、智慧置入、Workspace schema、UI 及共用 Renderer 均不變。沿用既有 `resolveProductImageGeometry()`，未寫死新 Y。
- Codex 自動化驗證：OM 08／OM 09 有／無／純空白小字、商品框與 `maxBox`、X／W／H、反覆切換、上下間距、邊界／重疊、前次六個版位回歸、非目標 BN 02、Preview／Export 共用定位邏輯、兩個 descriptor `node --check` 與 `git diff --check` 均 PASS。
- Jamie Manual Validation（2026-12-21）：OM 08 與 OM 09 各八項、共十六項全部 PASS，包含小字切換、純空白、反覆切換、商品編輯器／大小／排列／旋轉／縮放、暫存下載／重新匯入及 Preview／Export 實際輸出一致性。

## 商品圖片 Alpha Bounds threshold 修正（2026-12-21）

- Root Cause Inspection：確認舊版 `detectAlphaBounds()` 將 Alpha `>= 1` 視為有效像素；四周 Alpha=1 殘留會擴大有效邊界，造成商品初始顯示尺寸偏小及選取框包含透明空白。問題分類為 Bug，非 UX 或 Architecture 調整。
- 實作：`Apple/shared/js/product-composition.js` 的 `detectAlphaBounds()` 改為 `if (rgba[(y * width + x) * 4 + 3] < 2) continue;`；Alpha=0／1 忽略，Alpha `>= 2` 納入。BN 六個版位與 OM 九個版位共用此邏輯。
- 行為：新增／替換商品圖片及 `legacyProductImage` 初次轉換沿用既有解碼流程；恢復自動排列沿用目前 `item.alphaBounds`。既有 Workspace 的 `alphaBounds` 不重新計算、不遷移，schema／version 不變；原始 Data URL、RGBA、透明度、fallback、排列、Renderer、Editor、compositionSize、暫存與匯出不變。
- Code Commit：`5c1bb1125879caccd0c4352b0c17178e292ad233`；message：`fix(apple): ignore near-transparent pixels in product image bounds`；parent：`47b0edb567e7d0bac9c2fe23996d16e1fbe4fd85`；1 file changed，1 insertion、1 deletion。
- Implementation Verification：合成 RGBA 測試與靜態檢查 PASS；Code Final Integrity Review PASS；Code Commit Post-Commit Verification PASS。Codex 未取得原始問題圖片，原始圖片 Alpha 數值／邊界座標測試為 NOT TESTED，未執行 Browser Manual Validation。
- Jamie Manual Validation（2026-12-21）：Apple-BN 新增、Apple-OM 新增、替換、恢復自動排列、拖曳／縮放／旋轉／多商品排列、既有 Workspace 匯入畫面一致、新 Workspace 暫存／重新匯入／ZIP 匯出，七項全部 PASS。此人工驗收與 Codex 合成 RGBA 測試分開記錄。

## 商品圖片編輯器移除重複關閉按鈕（2026-12-21）

- Apple-BN 與 Apple-OM 共用 `Apple/shared/js/product-composition-editor.js`；移除右上角 X 關閉按鈕，保留右下角「取消」與「確認」。原 X 與取消按鈕共用 `close(false)` 關閉邏輯，本次僅移除重複 UI 操作入口。
- Undo／Redo 沿用既有靠右排列，未額外調整版面。取消、確認、draft、history stack、ESC、背景點擊及所有商品圖片編輯功能維持不變；不涉及 Architecture、Workspace schema、Renderer、商品圖片智慧置入規則或其他功能。
- 實際 Code Diff 僅移除 X DOM 與 `.sbs-editor-close` CSS，共兩份檔案、兩行刪除。Code Diff Review、`node --check`、靜態 Regression assertions、`git diff --check` 均 PASS。
- Jamie Manual Validation（2026-12-21）全部 PASS：BN／OM X 移除、Undo／Redo 靠右、取消／確認、ESC／背景點擊、商品圖片基本編輯操作及其他 Modal 影響檢查。
- Code Commit：`b47c47f272d8d48092003e8b8062c9353a0d636a`；message：`refactor(apple): remove redundant product editor close button`；parent：`e5c78b101a2d7cfadb1c0bbb7b89c3911562bdd5`；2 files changed，2 deletions。Docs Commit：尚待建立。

## 商品圖片編輯器標題文案微調（2026-12-21）

- Apple-BN 與 Apple-OM 共用 `Apple/shared/js/product-composition-editor.js`；左上角可見標題由「商品圖片編輯器」改為「商品圖片編輯」。本次僅修改 `h2` 標題文字，不代表元件正式名稱變更。
- `aria-label`、CSS、元件名稱、變數、函式及所有功能邏輯維持不變；不涉及其他介面文案、Architecture、Workspace Schema、Renderer、商品圖片智慧置入規則或其他功能。
- 實際修改檔案為 `Apple/shared/js/product-composition-editor.js`；Code Diff Stat：1 file changed，1 insertion、1 deletion。Code Diff Review、`node --check`、`git diff --check` 均 PASS。
- Jamie Manual Validation（2026-12-21）全部 PASS：Apple-BN／Apple-OM 左上角標題、字級／字重／顏色／位置及其他介面維持不變。
- Code Commit：`da57ab18b99863584b44d472cfc2a512863885d8`；message：`refactor(apple): simplify product editor title`；parent：`66ac01f95750fd8ca7d77acbeea25706965823bd`；1 file changed，1 insertion、1 deletion。Docs Commit：尚待建立。
