# SBS Architecture

## 文件定位

本文件記錄 SBS 現行實作架構，不是原始 SPX 規格的延續。所有路徑以 `/Users/jamie/Documents/SBS` 為根目錄；`/Users/jamie/Documents/SPX` 僅供歷史參考，SBS 不得修改，也不應成為 runtime dependency。

## 目錄結構

```text
SBS/
├── index.html                         # SBS 首頁
├── tools.json                         # 首頁工具入口資料
├── js/
│   ├── app.js                         # 首頁工具卡與停用入口
│   └── banwords.js                    # 全平台禁用詞核心
├── css/styles.css                     # SBS 首頁樣式
├── fonts/                             # 根層正式 Shopee Noto Sans 字型
├── assets/banwords.xlsx               # 禁用詞唯一資料來源
├── 啟動 SBS 生成器（Chrome）.command    # Port 4179 啟動檔
└── Apple/
    ├── shared/
    │   ├── assets/                    # Apple 黑／白 Logo
    │   ├── css/                       # 控制台、BN 與商品編輯器共用 CSS
    │   ├── js/                        # 共用控制、Renderer、Preview、Export 等
    │   └── vendor/                    # JSZip、pako、UPNG、UTIF、SheetJS 與 License
    ├── BN/
        ├── console.html               # BN 正式控制台入口
        ├── assets/                    # BN 對位圖與 IG 掛標
        ├── js/                        # BN registry、descriptor、匯入、Workspace、Export 設定
        ├── launch/                    # 六個獨立 Viewer 啟動檔與 viewer.html
        └── docs/                      # 本版位正式規格
    └── OM/
        ├── assets/                    # OM Logo、對位圖與後續版位素材
        ├── console.html                # OM 控制台入口
        ├── js/                        # OM registry、orchestration、descriptor 與 Renderer 接線
        ├── launch/                    # 共用 viewer.html 與各版位啟動檔
        └── docs/                      # OM Living Spec
```

## 入口與控制台

根層 `tools.json` 將 Apple - 曝光資源指向 `Apple/BN/console.html?item=online-bn&style=smart-locker`，並將 Apple - OM 指向 `Apple/OM/console.html?item=om&style=om-default`。OM 由 `registry.js` 與 `console-om.js` 負責專屬 orchestration，沿用 BN 最終控制台 UI shell、`online-bn` variant、shared CSS 與 controls；九個 Renderer 均已接入控制台。

`Apple/BN/console.html` 載入 `Apple/shared/js/console.js`，再依 URL context 動態載入 `Apple/BN/js/online-bn.js`。BN 目前使用 `style=smart-locker`；正式控制台內有六個版位。左側編號依目前可見版位重新連續顯示，不改變內部 layout ID；追加版位接續目前清單底部，原有位置與編號不重排。

## 共用與 BN 專屬邊界

### SBS 全平台共用

- `js/banwords.js`：禁用詞載入、一般文字／正則比對、排除、替換與警告結果。
- `assets/banwords.xlsx`：禁用詞 source of truth。
- 根層 `fonts/`：正式 Web 字型。

### Apple 共用

`Apple/shared/js/` 內的 `controls.js`、`layout-engine.js`、`product-composition.js`、`product-composition-renderer.js`、`product-composition-editor.js`、`preview.js`、`text-validation.js`、`logo-auto.js`、`export.js` 與 `add-placement-modal.js` 可供 BN 與 OM 控制台／獨立 Viewer 使用，不應複製第二套核心。`controls.js` 支援向下相容的 optional disabled 設定；BN 未指定時維持原有行為。Add Placement UI 由共用 Modal 提供，BN／OM orchestration 各自管理 runtime import state 與 `visibleLayouts`。

`layout-engine.js` 的 CTA Renderer 支援可選 `textOffsetY`，未指定時為 `0`，因此 BN 既有 descriptor 與輸出維持向下相容。`export.js` 另提供 OM standalone Viewer 使用的 `encodeStandalonePng()`；BN 原有 `exportWorkspace()` 呼叫方式與下載政策不變。

`Apple/shared/assets/` 保存 Apple 授權經銷商黑／白 Logo。`Apple/shared/vendor/` 保存 JSZip、pako、UPNG、UTIF、SheetJS 及各自 License。

### OM 專屬

- `01_Ad2_Bottomstory`、`02_pixnet_sidesticker_260x480`、`03_pixnet_sidesticker_672x560`、`04_Taboola_1067x600` 與 `05_Taboola_1067x1067` 各自保留 descriptor、entry JS、啟動檔與 OM 素材。
- `Apple/OM/launch/viewer.html` 是 OM 01–09 版位共用 Viewer；各啟動檔透過明確 `layout` query dispatch 對應 entry JS。缺少或未知 layout 時 fail-closed，不 fallback；OM 01／02 既有下載入口維持，OM 03／04／05／06／07／08／09 不提供單張下載 UI。
- OM 04 啟動檔新增後必須確認 executable permission、`test -x`、`zsh -n` 與 Git mode `100755`；`zsh -n` 單獨不代表可雙擊執行。
- OM Living Spec 位於 `Apple/OM/docs/Apple_OM_正式規格.md`；01–09 已完成 Renderer 與人工驗收，沒有待製作 Renderer。
- OM 已接入首頁入口及專屬控制台，控制台已串聯 01–09；Excel 工單、Workspace JSON 暫存／還原及完整專案 ZIP 已完成。BN／OM 共用輸出策略已接入，僅提供完整專案 ZIP，不提供單獨圖片或 JSON 下載。

### BN 專屬

- 六個 `layout-*.js` descriptor 與 `registry.js`。
- `work-order-import.js` 的 BN 工作表與儲存格契約。
- `workspace-json.js` 的 BN JSON format、version、欄位與六版位設定。
- `export-config.js` 與 BN 輸出檔名、尺寸、格式、容量限制。
- `online-bn.js` 的 BN 版位清單、可見版位、控制台協調與 BN 匯入／輸出接線。
- `assets/對位/`、`IG掛標.png` 與六個 Viewer launcher。

共用模組不應反向依賴 BN 的 layout ID 或輸出契約；BN 專屬設定由 descriptor、registry、匯入與 export config 提供。

## Renderer 與 Preview 資料流

```text
layout descriptor + style + workspace/state
        ↓
createInitialState()
        ↓
Preview → renderLayoutToCanvas()
        ├─ 背景／圓角卡片
        ├─ Logo variant（Auto／黑／白）
        ├─ 文字 ink-box 繪製與字型 readiness gate
        ├─ product-composition-renderer
        └─ CTA（適用版位）
```

`preview.js` 只負責呼叫正式 Renderer、掛上 Canvas 與等比縮放；Manual Verification Viewer 的對位圖是 DOM overlay，不進 Canvas、不進 Export。

商品原始圖片以 Data URL 保存在 `productComposition.items[]`，每個 item 保留 `sourceName`、intrinsic size、Alpha Bounds、x／y、scale、rotation、zIndex。shared editor、Renderer 與 layout engine 透過 `compositionSize` 使用同一座標基準：BN 未指定時維持 760×527；OM 呼叫端指定 657×486，直接等比映射至版位 `productImage.box`，不經 BN 中間尺寸映射。尺寸不污染其他 editor instance，也不改變 BN 預設行為。

`compositionSize` 同步影響 editor／overlay Canvas、CSS aspect ratio、pointer 座標、移動、縮放、旋轉、邊界限制、自動排列、validation、商品 Renderer 與 layout engine。BN 與 OM 共用同一套商品圖片編輯器，不複製 editor。

適用版位的商品圖片範圍由 `Apple/shared/js/layout-engine.js` 的 `resolveProductImageGeometry()` 統一解析。descriptor 保留原始 `productImage.box`，另提供核准的剩餘可用空間 `topY`／`bottomY`；當目前實際生效的 `small1` 為空字串或僅包含空白時，依「新 Y＝（可用空間上緣 Y＋可用空間下緣 Y－原始商品框高度）÷ 2」建立僅改變 Y 的暫時範圍，有小字時直接使用原始範圍。此功能目前啟用於 BN 01、BN 03、BN 04、OM 02、OM 03、OM 06、OM 08、OM 09；OM 03 是依實際版面構成核准新增的橫式版位，OM 08／OM 09 是依實際版面構成核准新增的正方形版位，不代表其他橫式或正方形版位自動啟用。不覆寫 descriptor、不累積位移、不改變商品構圖或智慧置入；OM 03／OM 06／OM 08 的 `scaling.maxBox` 同步套用相同 Y 軸位移，OM 09 無 `scaling.maxBox`。適用條件不以 Canvas 長寬比例作為唯一判斷依據；OM 08／OM 09 本次採 Canvas 底部作為可用空間下緣，不代表其他無 CTA 版位必須使用相同邊界。Preview 與 Export 均經由同一正式 Renderer 使用此解析結果，Workspace schema、UI 與非目標版位維持不變。

OM 控制台以同一份 page-memory `workspace.productComposition` 跨目前九個控制台版位保存商品構圖，明確傳入 `COMPOSITION_SIZE={ width: 657, height: 486 }`。OM Viewer 也直接使用同一基準；先前 OM Confirm 錯誤的根因是 `getCompositionScaleLimit()` 漏傳 `COMPOSITION_SIZE`，回落至 BN 預設 760×527；修正後 OM Confirm、editor validation 與 Renderer 均使用 657×486，未修改 shared editor 或 BN 預設。

OM 03、05、06、08 沿用 BN Mall HBN 的商品大小控制；OM 03 最大商品框為 `x=36,y=238,w=600,h=234`，OM 05 最大商品框為 `x=61,y=523,w=945,h=486`，OM 06 最大商品框為 `x=55,y=596,w=850,h=548`，OM 08 最大商品框為 `x=62,y=566,w=1075,h=591`。各版位比例獨立保存，切換保留，Reset 恢復 100%；OM 01／02／04／07／09 不顯示滑桿。最大比例依實際商品 Composition 可見範圍及最大商品框動態計算，不使用固定正式上限。

商品編輯器採 Draft State／Committed State；Confirm 才更新 workspace，Cancel 不影響已確認構圖。支援新增、替換、刪除、Alpha Bounds、拖曳、等比例縮放、旋轉、重疊、圖層排序、群組移動／縮放、Undo／Redo、快捷鍵與恢復自動排列。

### 商品圖片 Alpha Bounds threshold 修正（2026-12-21）

商品圖片的 Alpha Bounds 由 `Apple/shared/js/product-composition.js` 的 `detectAlphaBounds()` 統一判定；現行有效像素為 Alpha `>= 2`，因此 Alpha=0 與 Alpha=1 不納入有效邊界，Alpha `>= 2` 才納入。此修正同時適用 Apple-BN 六個版位與 Apple-OM 九個版位，新增／替換圖片沿用既有解碼流程，並由既有智慧置入流程套用至初始縮放、置中與選取框。問題分類為 Bug，不是 UX 或 Architecture 重設。

既有 Workspace 保存的 `alphaBounds` 不重新計算、不遷移，Workspace schema／version 不變；Reset 仍沿用目前 `item.alphaBounds`。原始 Data URL、RGBA 像素、透明度、`null` fallback、排列規則、Renderer、Editor、compositionSize、暫存與匯出流程均維持不變。BN compositionSize 為 760×527，OM compositionSize 為 657×486。

## 文字、Logo 與顏色

加權字數規則由 `text-validation.js` 提供：中文 1 unit，英文／數字／符號 0.5 unit；超限 rollback，不靜默截斷。共用主標、副標、小字及個別 SCBN／AR 欄位依 descriptor 的 `textOrder` 與 `colorKey` 決定。

Logo 使用 `logo-auto.js` 的 sRGB relative luminance 判斷；Auto threshold 為 `0.498708`，深色背景使用白色 Logo，淺色背景使用黑色 Logo，手動模式固定使用指定 variant。CTA 文案由各 descriptor 固定，不接受使用者輸入；CTA 顏色由共用 workspace 控制。

## Excel 匯入

`Apple/BN/js/work-order-import.js` 只讀取名稱包含「曝光資源總覽」的工作表，不寫死年月或完整名稱，也不讀取 Apple OM 工作表。

正式欄位：

| 來源 | 用途 |
|---|---|
| B13 | SCBN 廠商名稱 |
| B14 | 共用主標 |
| B15 | 共用副標／SCBN 案型文字 |
| B16 | 共用小字 |
| B17／B18 | AR 兩行文字 |
| B20～B24、C23 | 文字／背景／CTA 顏色 |
| B30、B34、B38、B46、B42、B44 | 六個版位勾選 |

先完整解析、驗證字數、HEX 與布林值，再一次更新 workspace。部分勾選只影響初始可見版位，不清除商品構圖；成功匯入後，若 `visibleLayouts` 尚有正式版位未加入，左側固定底部操作區提供共用 Add Placement Modal。未匯入、Reset 後或全部版位已加入時，操作區隱藏且不保留空白。

OM 使用 `Apple/OM/js/work-order-import.js`，沿用相同的 SheetJS、Boolean、文字加權字數、HEX 色碼及禁用詞驗證。OM 直接讀取 B13～B22、C21，以及 B28／E28 至 B60／E60 的九組勾選／檔名欄位；單一實際工作表未包含 BN 工作表名稱片段時，OM 採單一工作表 fallback。B17 商品檔名只保存為工單資料，不作為圖片匯入。

OM 匯入結果保存九個正式 Layout ID 的 output metadata：OM 02 為 PNG，其餘版位為 JPG。全部未勾選或全部勾選顯示九個版位；部分勾選建立目前 `visibleLayouts`。追加版位接續現有清單底部，同批新增版位依正式 `LAYOUTS` 順序排列，保留原有位置與編號，不改變 Layout ID、Renderer、商品縮放狀態或檔名。OM Excel 匯入、Workspace JSON 暫存／還原及完整專案 ZIP 已啟用。

## Workspace JSON 與 ZIP

BN `workspace-json.js` 維持 `SPX Lottery Show Online BN Workspace`、version `2`；OM 使用 `SPX Lottery Show Online OM Workspace`、version `1`、`styleId=om-default`。OM JSON 保存 active／visible layout、九個正式 Layout ID、文字、顏色、Logo mode、CTA、Excel 工單資料與狀態、B17 商品檔名 metadata、輸出檔名／格式、商品原始圖片 Data URL、完整 657×486 composition，以及 OM 03／05／06／08 的獨立商品縮放狀態。`visibleLayouts` 以目前清單順序保存，因此追加版位重新匯入後不恢復全域正式排序。JSON schema 未因 Add Placement 修改；JSON 匯入先完整驗證，成功後才提交。

`export.js` 以 immutable workspace snapshot 逐一呼叫正式 Renderer，依各自 `export-config.js` 產生正式圖片與 Workspace JSON，再打包完整專案 ZIP。OM 使用 `Apple_OM_MMDD.zip` 與根目錄 `Apple_OM_MMDD.json`；BN 維持 `Apple曝光資源_MMDD.zip` 與 `Apple曝光資源_MMDD.json`。同一次下載共用日期，依目前 `visibleLayouts` 順序輸出，追加版位沿用既有正式 layout ID、輸出檔名、metadata、格式及壓縮規則；對位圖、Viewer overlay 與編輯器 UI 不會進入輸出。BN／OM 均不提供單獨圖片或 JSON 下載。

容量依最終有效輸出檔案的實際 bytes 判斷。符合容量限制的圖片放在 ZIP 根目錄；有效但超過正式上限的圖片放入 `需人工壓縮`，不建立空資料夾且不重複放在根目錄。Encoder／壓縮失敗時保留符合格式與尺寸的有效備援；沒有有效候選時報錯。圖片有效性、容量狀態及 72 DPI metadata 寫入結果分開判斷；OM 04／05 超過建議 1MB 但未超過正式 5MB 上限時不分類為需人工壓縮。有效圖片超限時仍保留 Workspace JSON。

## 全平台禁用詞

`SBS/js/banwords.js` 由 SheetJS 讀取 `SBS/assets/banwords.xlsx` 的 `禁用語` 工作表，保留 SPX 已確認的欄位與比對規則：禁用詞、改字、排除及自訂提示訊息。

- 有替換文字：自動替換並顯示提示。
- 無替換文字：保留原文並顯示警告。
- 符合排除條件：不替換、不警告。
- 手動欄位、Excel 匯入與 JSON 匯入均檢查。
- 下載前再次檢查所有文案；仍有未處理禁用詞時阻擋 ZIP。
- 資料載入失敗時停用文字輸入、匯入與下載，避免繞過檢查。

核心不依賴 Apple、BN、OM 或任何版位；未來 OM 應直接使用同一模組。

## 第三方與字型

正式字型位於根層 `fonts/`，包括 Regular、Medium、Bold。Canvas Renderer 按 descriptor 使用字重並在正式字型 readiness 通過後繪製。第三方函式庫與 License 位於 `Apple/shared/vendor/`：SheetJS、JSZip、pako、UPNG、UTIF。
