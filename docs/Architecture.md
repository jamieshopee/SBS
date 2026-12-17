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
        ├── js/                        # OM descriptor 與版位 Renderer 接線
        ├── launch/                    # 共用 viewer.html 與各版位啟動檔
        └── docs/                      # OM Living Spec
```

## 入口與控制台

根層 `tools.json` 將 Apple - 曝光資源指向 `Apple/BN/console.html?item=online-bn&style=smart-locker`。Apple - OM 首頁入口仍未接入；目前完成五個獨立版位 Viewer：`01_Ad2_Bottomstory`、`02_pixnet_sidesticker_260x480`、`03_pixnet_sidesticker_672x560`、`04_Taboola_1067x600` 與 `05_Taboola_1067x1067`，未建立 OM 控制台。

`Apple/BN/console.html` 載入 `Apple/shared/js/console.js`，再依 URL context 動態載入 `Apple/BN/js/online-bn.js`。BN 目前使用 `style=smart-locker`；正式控制台內有六個版位。左側編號依目前可見版位重新連續顯示，不改變內部 layout ID。

## 共用與 BN 專屬邊界

### SBS 全平台共用

- `js/banwords.js`：禁用詞載入、一般文字／正則比對、排除、替換與警告結果。
- `assets/banwords.xlsx`：禁用詞 source of truth。
- 根層 `fonts/`：正式 Web 字型。

### Apple 共用

`Apple/shared/js/` 內的 `controls.js`、`layout-engine.js`、`product-composition.js`、`product-composition-renderer.js`、`product-composition-editor.js`、`preview.js`、`text-validation.js`、`logo-auto.js` 與 `export.js` 可供 BN 與已完成的 OM 獨立 Viewer 使用，不應複製第二套核心。

`layout-engine.js` 的 CTA Renderer 支援可選 `textOffsetY`，未指定時為 `0`，因此 BN 既有 descriptor 與輸出維持向下相容。`export.js` 另提供 OM standalone Viewer 使用的 `encodeStandalonePng()`；BN 原有 `exportWorkspace()` 呼叫方式與下載政策不變。

`Apple/shared/assets/` 保存 Apple 授權經銷商黑／白 Logo。`Apple/shared/vendor/` 保存 JSZip、pako、UPNG、UTIF、SheetJS 及各自 License。

### OM 專屬

- `01_Ad2_Bottomstory`、`02_pixnet_sidesticker_260x480`、`03_pixnet_sidesticker_672x560`、`04_Taboola_1067x600` 與 `05_Taboola_1067x1067` 各自保留 descriptor、entry JS、啟動檔與 OM 素材。
- `Apple/OM/launch/viewer.html` 是 OM 五個版位共用 Viewer；各啟動檔透過明確 `layout` query dispatch 對應 entry JS。缺少或未知 layout 時 fail-closed，不 fallback；OM 01／02 既有下載入口維持，OM 03／04／05 不提供單張下載 UI。
- OM 04 啟動檔新增後必須確認 executable permission、`test -x`、`zsh -n` 與 Git mode `100755`；`zsh -n` 單獨不代表可雙擊執行。
- OM Living Spec 位於 `Apple/OM/docs/Apple_OM_正式規格.md`；五個版位均已完成 Renderer 與人工驗收。
- OM 尚未接入控制台、Excel 工單、首頁入口或完整 Workspace 整合。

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

商品編輯器採 Draft State／Committed State；Confirm 才更新 workspace，Cancel 不影響已確認構圖。支援新增、替換、刪除、Alpha Bounds、拖曳、等比例縮放、旋轉、重疊、圖層排序、群組移動／縮放、Undo／Redo、快捷鍵與恢復自動排列。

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

先完整解析、驗證字數、HEX 與布林值，再一次更新 workspace。部分勾選只影響可見版位，不清除商品構圖。

## Workspace JSON 與 ZIP

`workspace-json.js` 維持 `SPX Lottery Show Online BN Workspace`、version `2`。JSON 保存 active／visible layout、文字、顏色、Logo mode、商品原始圖片 Data URL、完整 composition、Mall HBN／SCBN scale、CTA 與匯入來源。JSON 匯入先完整驗證，成功後才提交。

`export.js` 既有 BN 流程以 immutable workspace snapshot 逐一呼叫正式 Renderer，依 `export-config.js` 產生六個正式圖片與 JSON，再打包 ZIP。OM 02 standalone Viewer 以 `encodeStandalonePng()` 產生單張 PNG；對位圖、Viewer overlay 與編輯器 UI 不會進入輸出。OM 03 Viewer 不提供單張下載；OM 控制台、整批下載與「需人工壓縮」ZIP 分類尚未實作。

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
