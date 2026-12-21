# SBS Changelog

本文件記錄 SBS 自原始 SPX 複製建立後的主要功能與架構調整。歷史日期、Commit、Hash、Tag 與 Release 未有可靠紀錄者不補寫。

## Apple BN／OM 商品圖片編輯器移除重複關閉按鈕（2026-12-21）

- Apple-BN 與 Apple-OM 共用 `Apple/shared/js/product-composition-editor.js`；移除商品圖片編輯器右上角 X 關閉按鈕，保留右下角「取消」與「確認」。原 X 與取消按鈕共用 `close(false)` 關閉邏輯，本次僅移除重複 UI 操作入口。
- Undo／Redo 沿用既有靠右排列，未額外調整版面。取消、確認、draft、history stack、ESC、背景點擊及所有商品圖片編輯功能維持不變；不涉及 Architecture、Workspace schema、Renderer、商品圖片智慧置入規則或其他功能。
- 實際 Code Diff 僅移除 X DOM 與 `.sbs-editor-close` CSS，共兩份檔案、兩行刪除。Code Diff Review、`node --check`、靜態 Regression assertions、`git diff --check` 均 PASS。
- Jamie Manual Validation（2026-12-21）全部 PASS：Apple-BN／Apple-OM X 移除、Undo／Redo 靠右排列、取消／確認、ESC／背景點擊、商品圖片基本編輯操作及其他 Modal 不受影響。
- Code Commit：`b47c47f272d8d48092003e8b8062c9353a0d636a`；message：`refactor(apple): remove redundant product editor close button`；parent：`e5c78b101a2d7cfadb1c0bbb7b89c3911562bdd5`；2 files changed，2 deletions。Docs Commit：尚待建立。

## Apple BN／OM 商品圖片編輯器標題文案微調（2026-12-21）

- Apple-BN 與 Apple-OM 共用 `Apple/shared/js/product-composition-editor.js`；左上角可見標題由「商品圖片編輯器」改為「商品圖片編輯」。本次僅修改 `h2` 標題文字，不代表元件正式名稱變更。
- `aria-label`、CSS、元件名稱、變數、函式及所有功能邏輯維持不變；不涉及其他介面文案、Architecture、Workspace Schema、Renderer、商品圖片智慧置入規則或其他功能。
- 實際修改檔案為 `Apple/shared/js/product-composition-editor.js`；Code Diff Stat：1 file changed，1 insertion、1 deletion。Code Diff Review、`node --check`、`git diff --check` 均 PASS。
- Jamie Manual Validation（2026-12-21）全部 PASS：Apple-BN／Apple-OM 左上角標題、字級／字重／顏色／位置及其他介面維持不變。
- Code Commit：`da57ab18b99863584b44d472cfc2a512863885d8`；message：`refactor(apple): simplify product editor title`；parent：`66ac01f95750fd8ca7d77acbeea25706965823bd`；1 file changed，1 insertion、1 deletion。Docs Commit：尚待建立。

## Apple OM 08／OM 09 無小字時商品圖片垂直置中

- 將 `08_Google_Pmax_1200x1200` 與 `09_CPAS_1080x1080` 納入無小字時商品圖片於剩餘可用空間垂直置中功能；適用版位總數由六個增加為八個：BN 01、BN 03、BN 04、OM 02、OM 03、OM 06、OM 08、OM 09。兩個版位皆為依實際版面構成核准新增的正方形版位，不代表其他正方形或無 CTA 版位自動啟用。
- OM 08 實際生效小字欄位為 `small1`，副標下緣 Y=`459`，採 Canvas 底部 Y=`1200` 為下緣；原始商品框 `x=201,y=566,w=798,h=591`，無小字 Y=`534`，上移 `32px`，上下間距皆為 `75px`。`scaling.maxBox` 同步由 `x=62,y=566,w=1075,h=591` 移至 `x=62,y=534,w=1075,h=591`。
- OM 09 實際生效小字欄位為 `small1`，副標下緣 Y=`444`，採 Canvas 底部 Y=`1080` 為下緣；原始商品框 `x=208,y=540,w=664,h=493`，無小字 Y=`515.5`，上移 `24.5px`，上下間距皆為 `71.5px`。OM 09 無 `scaling.maxBox`，未新增，保留小數座標精度。
- 兩個版位均有小字時維持原始位置，無小字或純空白時套用共用公式，補回小字恢復原始位置，反覆切換不累積位移；僅改變 Y，不改商品構圖、商品大小、排列、間距、旋轉、智慧置入、Workspace schema 或 UI。沿用 `resolveProductImageGeometry()`，未寫死新 Y。
- Codex 自動化驗證與 Jamie Manual Validation（2026-12-21）全部 PASS；OM 08／OM 09 各八項、共十六項人工驗收均通過，涵蓋小字切換、純空白、反覆切換、商品編輯器、暫存／重新匯入及 Preview／Export 一致性。
- Code Commit：`36216d5dda07e7dac3b9cd24baa202b217a9e8c0`；message：`feat(om): enable empty small text centering for pmax and cpas square layouts`；parent：`f46f551db769d11791ec90c6ab1c78b0bf62240b`；2 files，3 insertions、1 deletion。

## Apple OM 03 無小字時商品圖片垂直置中

- 將 `03_pixnet_sidesticker_672x560` 納入無小字時商品圖片於剩餘可用空間垂直置中功能。此版位 Canvas 為 672×560，係依實際版面構成核准新增，不代表其他橫式版位自動啟用；適用版位總數由五個增加為六個：BN 01、BN 03、BN 04、OM 02、OM 03、OM 06。
- OM 03 實際生效小字欄位為 `small1`；副標下緣 Y=`190`、CTA 上緣 Y=`492`，原始商品框 `x=178,y=238,w=316,h=234`，依共用公式得到無小字 Y=`224`，上移 `14px`，調整後與副標及 CTA 的間距皆為 `34px`。
- 無小字時 `scaling.maxBox` 同步由 `x=36,y=238,w=600,h=234` 移至 `x=36,y=224,w=600,h=234`；有小字維持原始位置，無小字或純空白啟用置中，補回小字恢復原始位置，反覆切換不累積位移。
- 本次僅於 `Apple/OM/js/layout-03-pixnet-sidesticker-672x560.js` 新增 `emptySmallVerticalCentering: { topY: 190, bottomY: 492 }`，沿用 `resolveProductImageGeometry()`，不寫死 Y=`224`，不修改共用 Renderer、商品構圖、智慧置入、Workspace schema、UI 或其他版位。
- Codex 自動化驗證與 Jamie Manual Validation（2026-12-21）全部 PASS；Jamie 八項驗收涵蓋有／無／純空白小字、反覆切換、商品編輯器與大小／排列／旋轉／縮放、暫存下載／重新匯入及 Preview／Export 一致性。
- Code Commit：`c8dffe7ab4fd179a7a6213120e3e984f27d5bc35`；message：`feat(om): enable empty small text centering for pixnet 672x560`；parent：`2ca3397109c50110121a677bc573f6ff8c684d9d`；1 file changed，1 insertion。

## Apple BN／OM 商品圖片 Alpha Bounds threshold 修正（2026-12-21）

- Root Cause Inspection 確認舊版 `detectAlphaBounds()` 將 Alpha `>= 1` 視為有效像素；四周 Alpha=1 的極低透明度殘留會使有效邊界過大，導致商品初始顯示尺寸偏小及選取框包含透明空白。問題分類為 Bug，非 UX 或 Architecture 調整。
- 共用有效像素判定調整為 Alpha `>= 2`：Alpha=0／1 不納入有效邊界，Alpha `>= 2` 納入。實作位於 `Apple/shared/js/product-composition.js` 的 `detectAlphaBounds()`，條件為 `if (rgba[(y * width + x) * 4 + 3] < 2) continue;`。
- Apple-BN 六個版位與 Apple-OM 九個版位共用此次修正。新增／替換圖片及 `legacyProductImage` 初次轉換使用新 Alpha Bounds；恢復自動排列仍沿用目前 `item.alphaBounds`。
- 既有 Workspace 的 `alphaBounds` 維持原樣，不重新計算、不進行資料遷移，不修改 Workspace schema／version。原始 Data URL、RGBA、透明度、fallback、智慧排列、Renderer、Editor、compositionSize、暫存與匯出流程維持不變；BN 為 760×527，OM 為 657×486。
- Codex 合成 RGBA 測試與靜態檢查 PASS；Code Final Integrity Review PASS；Code Commit Post-Commit Verification PASS。原始 `MacBook Neo(側)-Photoroom.webp` Alpha 數值／邊界座標未由 Codex 實測，記為 NOT TESTED；未宣稱 Codex Browser Manual Validation PASS。
- Jamie Manual Validation（2026-12-21）七項全部 PASS：BN／OM 新增、替換、恢復自動排列、基本編輯與多商品排列、既有 Workspace 匯入、新 Workspace 暫存／重新匯入／ZIP 匯出。
- Code Commit：`5c1bb1125879caccd0c4352b0c17178e292ad233`；message：`fix(apple): ignore near-transparent pixels in product image bounds`；parent：`47b0edb567e7d0bac9c2fe23996d16e1fbe4fd85`；1 file changed，1 insertion、1 deletion。

## Apple BN／OM 無小字時商品圖片垂直置中

- 完成 Apple - BN 與 Apple - OM 五個核准版位的「無小字時商品圖片於剩餘可用空間垂直置中」：BN 01 新 Y=`319`、BN 03 新 Y=`319`、BN 04 新 Y=`721.5`、OM 02 新 Y=`227`、OM 06 新 Y=`571.5`。
- 有小字時完全維持原始商品圖片範圍；無小字時依「新 Y＝（可用空間上緣 Y＋可用空間下緣 Y－原始商品框高度）÷ 2」計算，僅改變 Y，保留小數精度及原始 X／W／H。BN 04 保留商品框底部至 Canvas 底部 `282px` 留白；OM 06 使用 Canvas 底部作為可用空間下緣。
- 共用 `Apple/shared/js/layout-engine.js` 的 `resolveProductImageGeometry()` 依實際 `small1` 內容判斷；空字串及純空白視為無小字，BN 03 不納入 `small2`。descriptor 保留原始商品框並提供核准 `topY`／`bottomY`；OM 06 的 `productImage.box` 與 `scaling.maxBox` 同步位移。
- 不改商品構圖、商品大小、排列、間距、旋轉、相對位置、圖層順序、智慧置入、Workspace schema 或 UI；Preview／Export 共用同一套定位解析邏輯，其他版位維持原始行為。
- Codex 自動化驗證與 Jamie Manual Validation 全部 PASS，涵蓋公式定位、工單匯入、手動刪除／補回小字、純空白、反覆切換、商品圖片編輯器、OM 06 商品大小調整、Workspace 暫存／匯入、Preview／Export 一致性及非目標版位回歸。
- Code Commit：`b450ecb0ff52d60c3f884cacd443704aa8fbf623`；message：`feat(apple): center product images when small text is empty`；parent：`8b28621755cc277fc7670c9ea5a06a053a1e3c89`；6 files，40 insertions、7 deletions。

## Apple BN／OM Add Placement

- 完成 Apple - BN 六個正式版位與 Apple - OM 九個正式版位的 Add Placement。正式版位總數與未加入清單均由既有 `LAYOUTS` 取得，不寫死數量。
- 新增共用 `Apple/shared/js/add-placement-modal.js`、Checkbox 多選、取消／ESC／backdrop 關閉、未選擇時 disabled 確認，以及不含前置編號的 Modal 顯示名稱。
- 左側欄新增固定底部 `item-actions` 與獨立清單捲動；Excel 工單或 JSON 暫存檔成功匯入後才顯示，未匯入、Reset 後或全部版位加入時隱藏整個操作區。
- 原有版位順序、位置與編號保留；新增版位接續清單底部，同批新增版位依正式 `LAYOUTS` 順序排列，確認後切換至該批第一個新增版位。`setVisibleLayouts()` 保留傳入順序，暫存檔重新匯入後保留追加順序。
- 新增版位承接目前 Workspace 共用設定並保留既有版位編輯狀態；不重新匯入 Excel、不修改原始工單、不重新初始化 Workspace。JSON schema、Excel parser、Renderer、商品圖片智慧置入及 Export core 未修改；Export ZIP 沿用既有 layout ID、檔名、metadata、格式與壓縮規則。
- 第一輪 Jamie Manual Verification 發現 OM Add Placement 按鈕未顯示，以及 Modal 名稱與追加編號 UX 問題；已加入 OM `itemActions` mount fallback 並完成同步 UX 修正。第二輪 Jamie Manual Verification：BN／OM 全部驗收項目 PASS。
- Codex 技術檢查：`node --check`、追加順序 assertion、BN／OM 初始 console smoke check、Browser Console error/warn 檢查與 `git diff --check` 均通過。正式 Excel／JSON／Export 操作由 Jamie Manual Verification 驗收，未記為 Codex 自動化 PASS。
- Code Commit：`30ccd9fb2fcab43fd52be5d912fb75349f7da898`；message：`feat(apple): add placement selection after workspace import`；parent：`c645d6a33c6b1357c86d66c83afcd9be42bd295f`；7 files，377 insertions、11 deletions。

## Apple - OM Workspace JSON 與完整專案 ZIP

- 完成 OM Workspace JSON 暫存／還原：format `SPX Lottery Show Online OM Workspace`、version `1`、`styleId=om-default`；保存文字、顏色、Logo、CTA、Excel 工單資料與狀態、B17 商品檔名 metadata、九個 Layout ID、輸出檔名／格式、商品 Data URL、657×486 composition，以及 OM 03／05／06／08 獨立商品縮放狀態。
- 完成完整專案 ZIP：OM 使用 `Apple_OM_MMDD.zip`／`Apple_OM_MMDD.json`，BN 維持 `Apple曝光資源_MMDD.zip`／`Apple曝光資源_MMDD.json`；JSON 位於 ZIP 根目錄，BN／OM 均不提供單獨圖片或 JSON 下載。
- 接入 `Apple/shared/js/export.js` 的 BN／OM 共用有效圖片、容量、metadata 與備援策略：依最終 bytes 判斷容量，超過正式上限的有效圖片放入「需人工壓縮」，無超限時不建立空資料夾，無有效候選時報錯，Workspace JSON 在超限時仍保留。
- 修正 OM 輸出檔名副檔名正規化、Workspace `styleId` 匯入一致性及 renderer style／workspace style 分離；BN 既有命名與流程維持不變。
- Jamie Chrome Manual Validation、實際 OM／BN ZIP 驗證、Workspace 還原及 BN regression 均 PASS。部分勾選 ZIP 未取得獨立檔案層驗證；真實瀏覽器故障注入未獨立執行，exact-source 暫時性測試與程式路徑確認不記為完整瀏覽器故障注入 PASS。
- Code Commit：`459a259d54fa022c96a335ab0f09803dfa749097`；message：`feat(om): implement workspace persistence and project ZIP export`；parent：`84bfc705ca64ca99267f51cb83ab7efb71297d82`；5 files，557 insertions、43 deletions。

## SCBN vendorName limit alignment

- 將 SCBN 廠商名稱的 layout descriptor 上限由 8 統一為 9 字。
- Excel、JSON、手動控制台及禁用詞替換後驗證均採用 9 字上限。

## Apple - OM Excel 工單匯入

- 新增 `Apple/OM/js/work-order-import.js`，由 `Apple/OM/js/console-om.js` 串接，沿用 BN 的 SheetJS、Boolean、文字加權字數、HEX 色碼及禁用詞驗證。
- 讀取 OM 工單 B13～B22、C21；B17 商品檔名僅保存為工單資料，不作為實際商品圖片匯入。九個版位勾選／檔名欄位為 B28／E28、B32／E32、B36／E36、B40／E40、B44／E44、B48／E48、B52／E52、B56／E56、B60／E60。
- 全部未勾選或全部勾選顯示九個版位；部分勾選依 OM 01～09 正式順序顯示並重新連續編號。顯示編號不影響正式 Layout ID、Renderer、商品縮放狀態或檔名。
- OM 02 輸出格式 metadata 為 PNG，其餘八個版位為 JPG；檔名與 Layout ID 綁定並保存於 OM workspace output metadata。此資料對應不代表圖片輸出、Encoder、壓縮或 Export ZIP 已完成。
- Jamie 實際 XLSX Chrome Manual Validation 全部 PASS；`node --check`、HTTP smoke test、Browser Console 檢查及 `git diff --check` 通過。Workspace JSON、整批 ZIP、Encoder、壓縮、容量、metadata、fallback 與 BN／OM 共用輸出政策維持 Deferred/Pending。
- Code Commit：`6669d74f7b9c652b228808ff955eb5ad9ded13cd`；message：`feat(om): implement Excel work order import`；parent：`97b8da10c32d3ee66a4ad70d8b7215687d696ad8`；2 files，186 insertions、12 deletions。

## Apple - OM 06–09 控制台串聯與商品大小調整

- OM 01–09 九個 Renderer 均已串聯至 Apple - OM 正式控制台，沿用既有 LAYOUTS 陣列、descriptor-driven controls、BN UI shell、版位切換及九版位共用 `workspace.productComposition`。
- OM 控制台維持 OM `compositionSize` `657×486`、左側主標「ＯＭ」及瀏覽器分頁標題「OM-控制台」；文字、顏色、Logo 連動、商品智慧型置入及 Reset 邏輯維持既有行為。
- 新增 OM 06／08 商品大小滑桿，沿用 OM 03／05 的動態最大比例、clamp、百分比顯示、各版位獨立狀態及 Reset。OM 06 最大商品框為 `x=55,y=596,w=850,h=548`；OM 08 最大商品框為 `x=62,y=566,w=1075,h=591`。
- OM 03／05／06／08 各自保存商品大小比例；OM 01／02／04／07／09 不顯示商品大小滑桿。最大比例依實際商品 Composition 可見範圍及最大商品框動態計算，不使用固定上限。
- Jamie 已確認 OM 01–09 控制台串聯及 OM 06／08 商品大小滑桿 Chrome Manual Validation PASS；Codex 技術驗證包含 `node --check`、HTTP smoke test、Browser Console 檢查及 `git diff --check`。
- Excel 工單、Workspace JSON、整批 ZIP、BN／OM 共用輸出政策、Encoder、壓縮、容量、metadata、fallback 與「需人工壓縮」分類維持 Deferred/Pending。
- Code Commit：`1b1e4228f1cb322d24bdf64562ff74e3465f210c`；message：`feat(om): integrate layouts 06-09 and extend per-layout product scaling`；parent：`5b98e9ab5166ddaf1312dbd0e50ae6563c91c977`；3 files，20 insertions、4 deletions。

## Apple - OM 控制台整合與商品大小調整

- 啟用 Apple - OM 首頁入口及 `Apple/OM/console.html?item=om&style=om-default`；以 OM 專屬 orchestration 沿用 BN 最終 UI shell、`online-bn` variant、shared CSS 與控制項，左側主標為「ＯＭ」，長版位名稱自動換行。
- 五個 OM Renderer 已接入控制台，OM 01／04／05 無 CTA，OM 02／03 保留固定「立即逛」CTA 顏色控制；OM 01／02 獨立 Viewer 下載入口暫時保留，OM 控制台不新增單張下載。
- OM 控制台共用 page-memory `workspace.productComposition`，明確使用 OM `compositionSize` 657×486；Confirm 根因為 `getCompositionScaleLimit()` 漏傳 `COMPOSITION_SIZE` 而回落 BN 760×527，已由 OM orchestration 修正，未修改 shared editor 或 BN。
- OM 03 沿用原始商品框 `x=178,y=238,w=316,h=234`，最大框 `x=36,y=238,w=600,h=234`；OM 05 原始框 `x=205,y=523,w=657,h=486`，最大框 `x=61,y=523,w=945,h=486`。各版位比例獨立保存、切換保留、Reset 恢復 100%；OM 01／02／04 不顯示滑桿。159%／143%僅為技術測試觀察值，不是固定上限。
- `Apple/shared/js/console.js` 增加向下相容的 OM bootstrap，`controls.js` 增加 optional disabled API；BN 未指定時維持原有行為，Apple/BN 程式未修改。
- Jamie 已確認 OM 控制台入口、商品帶入、文字、換色及 OM 03／05 商品大小調整正常；未宣稱 BN 完整功能重新驗收。
- Excel 工單、Workspace JSON、整批 ZIP、BN／OM 共用輸出政策、Encoder、壓縮、容量、metadata、fallback 與「需人工壓縮」分類維持 Deferred/Pending。
- Code Commit：`228043fbe4a76f71c10c206fad53445363bec3d4`；message：`feat(om): integrate console and per-layout product scaling`；parent：`b41ed764704e811e015931b95a538f9df1acad6f`。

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

- 完成 `01_Ad2_Bottomstory` 獨立版位、Viewer 與 Chrome 啟動檔；此紀錄建立時其餘四個 OM 版位仍 Pending。
- shared 商品圖片 editor、Renderer 與 layout engine 支援 `compositionSize`；BN 預設維持 760×527，OM 使用 657×486，修正 OM 商品構圖映射不一致與額外留白。
- 修正 OM Viewer 缺少 `[hidden] { display:none !important; }` 造成 Tooltip 持續遮擋的問題，保留原有 hover／focus 提示。
- OM 第三輪 Jamie 人工校稿及 Final Integrity Review PASS；BN 商品移動、縮放、旋轉與帶入版位構圖的 Jamie Manual Regression Validation PASS。
- Code Commit：`618652a1ab145b05b83b95efdf08c426fb1ce9ef`，message：`feat(om): implement Ad2 Bottomstory and configurable product composition`。

## Apple - OM 02_pixnet_sidesticker_260x480

- 完成 `02_pixnet_sidesticker_260x480` 獨立 descriptor、Viewer、Chrome 啟動檔及對位 PNG；Canvas 260×480，PNG 容量限制小於 153600 bytes。
- OM 02 直接使用 657×486 composition 基準與 228×169 商品框，沿用 shared 商品圖片 editor、Renderer 與 layout engine。
- 新增 `encodeStandalonePng()` API 供 OM standalone Viewer 重用原生 PNG、UPNG 無損及 UPNG 256 色 encoder；BN 原有 `exportWorkspace` 流程未改變。
- CTA 沿用 BN shared Renderer 完成精確對位；新增向下相容的 `textOffsetY`，OM 02 使用 `-1`，BN 未指定時維持 `0`。
- Jamie 人工驗收：版位視覺、CTA、商品圖片及正常 PNG 下載 PASS。
- Codex 技術驗證：正常 PNG 18,318 bytes、260×480、有效 RGBA、約 72 DPI、容量符合；BN ZIP／C2C POPUP smoke test 及四個 BN CTA byte-identical 回歸完成。
- 已知問題與延期：metadata 失敗狀態判定、UPNG 特殊壓縮、超限 fallback、故障注入及 BN／OM 共用下載政策尚未完成；整批 ZIP「需人工壓縮」分類 Pending。
- Code Commit：`dd5a9d258ab66ad3ba72c10268cf419b52add67f`，message：`feat(om): implement pixnet sidesticker 260x480`。
- 下一個待製作版位：`03_pixnet_sidesticker_672x560`。

## Apple - OM 03_pixnet_sidesticker_672x560

- 完成 `03_pixnet_sidesticker_672x560` descriptor、entry JS、直式蝦皮 Logo 素材、對位 PNG 與 Chrome 啟動檔；Canvas 672×560，正式輸出規格為 JPG、小於 153600 bytes、72 DPI。
- OM 03 使用 657×486 composition 基準與 `x=178,y=238,w=316,h=234` 商品框，直接等比映射，比例 `0.4809741248097412`；沿用 shared 商品圖片 editor、Renderer 與既有單／雙／三商品操作。
- CTA 沿用 shared `drawCta()`；最終 descriptor 保留完整浮點參數，Jamie 校稿後使用 `textOffsetY=-0.5555555555555556` 與 `arrowOffsetX=2.5555555555555556`，人工驗收 PASS。
- 將 OM 01／02／03 統一接入 `Apple/OM/launch/viewer.html`，以明確 `layout` query dispatch；未知或缺少 layout fail-closed。OM 01／02 既有下載入口維持，OM 03 不提供單張下載 UI；移除 OM 02 舊獨立 Viewer，OM 03 開發期間獨立 Viewer 未提交且已移除。
- Jamie 人工驗收：OM 03 文字、Logo、CTA、單／雙／三商品智慧型置入、移動、縮放、旋轉、Reset、商品編輯器與 Viewer 構圖一致性 PASS。
- Codex 技術驗證：三個共用 Viewer layout、Canvas、控制項、對位圖、Tooltip、商品編輯入口及 fail-closed 行為通過；`node --check`、`zsh -n`、`git diff --check` 通過。
- Code Commit：`d7468041cc2108230389b8e8874f1abdb7482055`，message：`feat(om): implement pixnet sidesticker 672x560 and shared viewer`，10 files（6 A、3 M、1 D）。
- JPG Encoder、容量控制、72 DPI metadata、特殊壓縮、fallback、共用下載政策、整批 ZIP 與「需人工壓縮」分類維持 Deferred/Pending。
- 下一個待製作版位：`04_Taboola_1067x600`。

## Apple - OM 04_Taboola_1067x600

- 完成 `04_Taboola_1067x600` descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；Canvas 1067×600，正式輸出規格固定為 JPG，建議小於 1 MB、最大 5 MB、72 DPI。
- OM 04 使用 657×486 composition 基準與 `x=541,y=114,w=501,h=371` 商品框，直接等比映射，比例 `0.7625570776255708`；映射尺寸約 `501×370.6027397260274 px`，垂直置中偏移約 `0.19863013698630994 px`。
- Apple Logo、主標、副標、小字採靠左定位；橫式蝦皮 Logo 使用既有黑／橘與白／白連動及 contain 邏輯；本版位無 CTA。
- OM 01／02／03／04 統一使用 `Apple/OM/launch/viewer.html` 與明確 `layout` query dispatch；未知或缺少 layout fail-closed。OM 01／02 下載入口維持，OM 03／04 不提供單張下載功能。
- OM 04 啟動檔初次缺少 executable permission；以 `chmod +x` 修正，內容 SHA-256 前後一致，`test -x`、`zsh -n` 通過，Git mode `100755`。後續新增 `.command` 必須同時驗證 executable permission、`test -x`、`zsh -n` 與 Git mode `100755`。
- Jamie 人工驗收：視覺、文字、Logo、黑白連動、單／雙／三商品智慧型置入、移動、縮放、旋轉、Reset、商品編輯器與 Viewer 構圖一致性及 Chrome 雙擊啟動 PASS。
- Codex 技術驗證：OM 04 Viewer、Canvas、對位圖、無 CTA、商品編輯器 657×486、Tooltip、既有 OM query、`node --check`、`zsh -n`、`test -x`、Git mode 與 `git diff --check` 通過。
- Code Commit：`d0f8d77ab96fc1588ec4bdcbf99a4da90fba4862`，message：`feat(om): implement Taboola 1067x600`，5 files（4 A、1 M），`210 insertions(+)`。
- Encoder、壓縮、容量控制、metadata、下載、fallback、共用輸出政策、控制台、工單、Workspace 與整批 ZIP 維持 Deferred/Pending。

## Apple - OM 05_Taboola_1067x1067

- 完成 `05_Taboola_1067x1067` descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；Canvas 1067×1067，正式輸出規格固定為 JPG，建議小於 1 MB、最大 5 MB、72 DPI。
- OM 05 使用 OM 共用 composition 基準 657×486，商品框為 `x=205,y=523,w=657,h=486`，scale 1，映射尺寸 657×486，水平及垂直偏移均為 0；沿用 shared 商品圖片 editor、Renderer 與 layout engine。
- Apple Logo、主標、副標、小字均水平置中；直式蝦皮 Logo 使用既有橘／白連動及 contain 邏輯；本版位無 CTA。
- 透過共用 `Apple/OM/launch/viewer.html?layout=05-taboola-1067x1067` 載入，未知或缺少 layout fail-closed；OM 05 不提供單張下載 UI。
- OM 05 Chrome 啟動檔 `test -x`、`zsh -n` 通過，Git mode `100755`；Jamie 實際雙擊 Chrome 啟動及視覺、商品圖片人工驗收均 PASS。
- Codex 技術驗證：Canvas、正式定位矩形、657×486 editor、1:1 映射、對位圖切換、Tooltip、無 CTA、OM 01–04 相容載入、fail-closed、`node --check` 與 `git diff --check` 通過。
- Encoder、壓縮、容量控制、metadata、下載、fallback、共用輸出政策、控制台、工單、Workspace 與整批 ZIP 維持 Deferred/Pending。
- Code Commit：`a7200acb1aceeda29117beb2a9a6e72517c4fcfd`；message：`feat(om): implement Taboola 1067x1067`；5 files，4 A、1 M。
- Apple OM 五個 Renderer 均已完成；下一個工作方向為控制台及整合需求盤點，不再新增第六個版位。

## Apple - OM 06_Google_Pmax_960x1200

- 完成 `06_Google_Pmax_960x1200` descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；Canvas 960×1200，正式輸出規格固定為 JPG、小於 5 MB、72 DPI。
- OM 06 使用 OM 共用 composition 基準 657×486，商品框為 `x=110,y=595,w=741,h=550`；等比映射比例 `1.1278538812785388`，映射尺寸約 `741×548.1369863013699 px`，水平偏移 `0`，垂直置中偏移約 `0.931506849315042 px`。
- Apple Logo、主標、副標、小字水平置中；直式蝦皮 Logo 使用既有橘／白連動及 contain 邏輯；本版位無 CTA，不新增商品大小滑桿。
- 透過共用 `Apple/OM/launch/viewer.html?layout=06-google-pmax-960x1200` 載入；對位圖僅供 Viewer overlay 校稿，不進正式 Renderer；OM 06 不提供單張下載 UI。
- OM 06 啟動檔 `test -x`、`zsh -n` 通過，Git mode `100755`；HTTP smoke test 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作均 PASS。
- Encoder、壓縮、容量控制、metadata、下載、fallback、控制台串聯、共用輸出政策、Excel、Workspace 與整批 ZIP 維持 Deferred/Pending。
- Code Commit：`4bffeda81470e03253732d80eabe7709c2c7f970`；message：`feat(om): implement Google Pmax 960x1200 renderer`；parent：`c721150190eb0027d81836174e640f5a8b540907`；5 files，4 A、1 M。
- Current State：OM 01–07 Renderer 已完成；OM 控制台目前仍串聯 01–05；OM 08–09 Pending。下一個待製作版位為 `08_Google_Pmax_1200x1200`。

## Apple - OM 07_Google_Pmax_1200x628

- 完成 `07_Google_Pmax_1200x628` descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；Canvas 1200×628，正式輸出規格固定為 JPG、小於 5 MB、72 DPI。
- OM 07 使用 OM 共用 composition 基準 657×486，商品框為 `x=609,y=129,w=564,h=418`；等比映射比例 `0.8584474885844748`，映射尺寸約 `564×417.20547945205476 px`，水平偏移 `0`，垂直置中偏移約 `0.39726027397261987 px`。
- Apple Logo、主標、副標、小字靠左對齊；橫式蝦皮 Logo 使用既有橘／白連動及 contain 邏輯；本版位無 CTA，不新增商品大小滑桿。
- 透過共用 `Apple/OM/launch/viewer.html?layout=07-google-pmax-1200x628` 載入；對位圖僅供 Viewer overlay 校稿，不進正式 Renderer；OM 07 不提供單張下載 UI。
- OM 07 啟動檔 `test -x`、`zsh -n` 通過，Git mode `100755`；HTTP smoke test 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作均 PASS。
- Encoder、壓縮、容量控制、metadata、下載、fallback、控制台串聯、共用輸出政策、Excel、Workspace 與整批 ZIP 維持 Deferred/Pending。
- Code Commit：`ff6314c890308b9a783d008cacdde632c232bd79`；message：`feat(om): implement Google Pmax 1200x628 renderer`；parent：`d48132c86aeaec22640f13159338e03e9d5b536e`；5 files，4 A、1 M。
- Current State：OM 01–07 Renderer 已完成；OM 控制台目前仍串聯 01–05；OM 08–09 Pending。下一個待製作版位為 `08_Google_Pmax_1200x1200`。

## Apple - OM 08_Google_Pmax_1200x1200

- 完成 `08_Google_Pmax_1200x1200` descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；Canvas 1200×1200，正式輸出規格固定為 JPG、小於 5 MB、72 DPI。
- OM 08 使用 OM 共用 composition 基準 657×486，商品框為 `x=201,y=566,w=798,h=591`；等比映射比例 `1.2146118721461188`，映射尺寸約 `798×590.3013698630137 px`，水平偏移 `0`，垂直置中偏移約 `0.34931506849312655 px`。
- Apple Logo、主標、副標、小字水平置中；直式蝦皮 Logo 使用既有橘／白連動及 contain 邏輯；本版位無 CTA，不新增商品大小滑桿。
- 透過共用 `Apple/OM/launch/viewer.html?layout=08-google-pmax-1200x1200` 載入；對位圖僅供 Viewer overlay 校稿，不進正式 Renderer；OM 08 不提供單張下載 UI。
- OM 08 啟動檔 `test -x`、`zsh -n` 通過，Git mode `100755`；HTTP smoke test 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作 PASS。
- Encoder、壓縮、容量控制、metadata、下載、fallback、控制台串聯、共用輸出政策、Excel、Workspace 與整批 ZIP 維持 Deferred/Pending。
- Code Commit：`dffb4c6bef9b56cdc500372ed855b2c5f7654241`；message：`feat(om): implement Google Pmax 1200x1200 renderer`；parent：`7645431d17b4ccd9ec4b78c8c875ec2712c6647f`；5 files，4 A、1 M。
- Current State：OM 01–08 Renderer 已完成；OM 控制台目前仍串聯 01–05；OM 09 Pending。下一個待製作版位為 `09_CPAS_1080x1080`。

## Apple - OM 09_CPAS_1080x1080

- 完成 `09_CPAS_1080x1080` descriptor、entry JS、CPAS 橘／白素材、對位 PNG 與 Chrome 啟動檔；Canvas 1080×1080，正式輸出規格固定為 JPG、小於 300 MB、72 DPI。
- OM 09 使用 OM 共用 composition 基準 657×486，商品框為 `x=208,y=540,w=664,h=493`；等比映射比例 `1.0106544901065448`，映射尺寸約 `664×491.1780821917808 px`，水平偏移 `0`，垂直置中偏移約 `0.9109589041096058 px`。
- Apple Logo、主標、副標、小字水平置中；CPAS 素材使用既有 1035×1053 RGBA 透明畫布，包含右上 CPAS 掛標及左下蝦皮 Logo，依 Apple Logo 黑／白模式切換橘／白素材；本版位無 CTA，不新增商品大小滑桿。
- 透過共用 `Apple/OM/launch/viewer.html?layout=09-cpas-1080x1080` 載入；對位圖僅供 Viewer overlay 校稿，不進正式 Renderer；OM 09 不提供單張下載 UI。
- OM 09 啟動檔 `test -x`、`zsh -n` 通過，Git mode `100755`；HTTP smoke test 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作 PASS。
- Encoder、壓縮、容量控制、metadata、下載、fallback、控制台串聯、共用輸出政策、Excel、Workspace 與整批 ZIP 維持 Deferred/Pending。
- Code Commit：`4a74ed0467a2be56babe29d9bc593868f0a93a39`；message：`feat(om): implement CPAS 1080x1080 renderer`；parent：`826ca1405dcab8513b3b72f89ea17d2753b71d07`；7 files，6 A、1 M。
- Current State：OM 01–09 Renderer 已完成；OM 控制台目前仍串聯 01–05；沒有待製作 Renderer。下一個開發項目為將 OM 06–09 一次串聯至既有 OM 正式控制台。
