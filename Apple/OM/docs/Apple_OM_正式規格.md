# Apple - OM 正式規格

## 1. 文件範圍與狀態

本文件是 SBS `Apple/OM/` 的 Living Spec，記錄 OM 五個正式版位的已確認規格與實作狀態。已完成數值以實際 descriptor、shared Renderer、Viewer 與 Jamie 人工驗收為準；尚未製作的版位只記錄已核准的目標規格，不代表功能已完成。

Apple - OM 沿用 `Apple/shared/` 的 Canvas Renderer、文字測量、Logo 判斷、商品圖片編輯器、商品構圖 Renderer 與 Preview。OM 第一個獨立版位已完成；OM 控制台、Excel 工單、首頁入口、完整 OM Workspace 整合及跨版位構圖一致性驗證尚未完成。

## 2. 五個版位總表

| 顯示／輸出名稱 | Canvas | 格式 | 檔案大小 | CTA | 狀態 |
|---|---:|---|---|---|---|
| 01_Ad2_Bottomstory | 640×320 | JPG | 小於 400 KB | 無 | 已完成、已驗收 |
| 02_pixnet_sidesticker_260x480 | 260×480 | PNG | 小於 150 KB | 「立即逛」 | Pending |
| 03_pixnet_sidesticker_672x560 | 672×560 | JPG 或 PNG | 小於 150 KB | 「立即逛」 | Pending |
| 04_Taboola_1067x600 | 1067×600 | JPG 或 PNG | 建議小於 1 MB，最大 5 MB | 無 | Pending |
| 05_Taboola_1067x1067 | 1067×1067 | JPG 或 PNG | 建議小於 1 MB，最大 5 MB | 無 | Pending |

## 3. 01_Ad2_Bottomstory 已完成規格

### 3.1 基本輸出

- Canvas：640×320 px。
- 背景預設：`#f8f8f8`。
- 輸出格式：JPG。
- 輸出檔名：`Ad2_Bottomstory_640x320.jpg`。
- 輸出限制：小於 400 KB。
- CTA：不適用，不繪製 CTA。

### 3.2 文字

文字由 shared Renderer 以 ink-box 量測及繪製；定位矩形是對位範圍，不是 baseline。

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 32 | 24 | 8 | `x=32,y=127,w=280,h=30` |
| 副標 | ShopeeNotoSans(content)-Bold | 40 | 30 | 7 | `x=32,y=162,w=280,h=38` |
| 小字 | ShopeeNotoSans(content)-Medium | 18 | 13.5 | 14 | `x=32,y=206,w=280,h=17` |

換算沿用 BN 已驗證方式：Canvas pt = Photoshop pt × 72 / 96。字數沿用 shared weighted count：中文 1 unit，英文／數字／符號 0.5 unit。

### 3.3 Logo

- Apple Logo 定位矩形：`x=32,y=93,w=280,h=29`。
- Apple Logo 素材：`Apple/shared/assets/Apple 授權經銷商_黑.png`、`Apple/shared/assets/Apple 授權經銷商_白.png`。
- 右上蝦皮 Logo 定位矩形：`x=502,y=10,w=125,h=30`。
- 蝦皮 Logo 素材：`Apple/OM/assets/蝦皮購物_橘.png`、`Apple/OM/assets/蝦皮購物_白.png`。
- Logo 皆維持原始比例 contain，不強制拉伸。
- Logo mode 沿用 shared luminance 判斷：Apple 黑色版本連動蝦皮橘色版本；Apple 白色版本連動蝦皮白色版本。

### 3.4 商品圖片與對位

- OM 商品圖片共用構圖基準：657×486 px。
- Ad2 商品置入範圍：`x=327,y=48,w=300,h=224`。
- 由 OM 657×486 直接等比映射至商品框：`min(300/657,224/486)=0.45662100456621`。
- 完整構圖對應高度約 221.9178 px，垂直置中位置約 `y=49.0411`；不強制拉伸、不額外裁切。
- 對位圖：`Apple/OM/assets/對位/Ad2_Bottomstory_640x320.png`。
- 對位圖只在獨立 Viewer 以 DOM overlay 顯示，不進正式 Canvas 或 JPG。

### 3.5 Viewer 與啟動檔

- 獨立 Viewer：`Apple/OM/launch/viewer.html`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 01_Ad2_Bottomstory（Chrome）.command`。
- 沿用 SBS 本機 HTTP Server 與 4179；不建立第二套 Server。
- 本版位目前為獨立 Viewer，不接 OM 控制台、Excel 工單或首頁入口。

## 4. 商品圖片共用架構

BN 與 OM 共用同一套 `Apple/shared/js/product-composition-editor.js`，不複製 editor。BN 未傳入 `compositionSize` 時使用全域預設 760×527；OM 呼叫端由 `Apple/OM/js/om-ad2.js` 指定 657×486。OM 尺寸不修改全域預設，也不污染其他 editor instance 或 BN。

`normalizeCompositionSize()` 驗證呼叫端尺寸。有效尺寸由 editor 傳入：

1. editor Canvas 與 overlay Canvas 實際尺寸。
2. CSS aspect ratio 與 stage 顯示比例。
3. pointer 座標換算。
4. 移動、縮放、旋轉、群組操作及邊界限制。
5. 自動排列、composition validation 與 Alpha Bounds 保留流程。
6. `product-composition-renderer.js` 的 validation、mapping 與繪製中心。
7. `layout-engine.js` 至正式 Renderer 的 compositionSize 傳遞。

### 4.1 Root Cause 與修正

第一輪 OM 問題的根因是以 shared editor 的 760×527 構圖先映射到 OM，再以版位框裁切，造成上下留白與座標基準不一致。修正後 OM editor 直接產生 657×486 composition，Ad2 只做一次 657×486 至 300×224 的等比映射。

Tooltip 問題的根因是 OM Viewer 缺少 `[hidden] { display:none !important; }`，使 shared Tooltip 的 `display:grid` 覆蓋 hidden 狀態。修正只加入 OM Viewer 的區域 hidden 規則，保留 shared Tooltip 的 mouseenter、focus、離開及失焦行為。

## 5. 驗證狀態

### Codex 自動化／技術驗證

- OM editor Canvas／overlay：657×486；aspect ratio：657 / 486。
- OM 單商品、雙商品、三商品帶入流程：完成測試。
- OM JPG：640×320，檔案大小符合小於 400 KB 限制。
- OM Tooltip：初始隱藏、hover 顯示、離開隱藏、focus 顯示。
- BN editor 預設 Canvas／overlay：760×527。
- BN TIFF runtime 縮圖：完成測試。
- BN 兩商品 ZIP 輸出：完成測試。
- 實際輸出 Workspace JSON：version 2，composition 760×527、2 個 items；以 `parseWorkspaceJson()` 還原解析通過。
- Codex 自動化拖曳未形成可確認的 BN committed gesture，因此不將該項宣稱為自動化 PASS。

### Jamie 人工驗收

- OM 01_Ad2_Bottomstory 第三輪人工校稿：PASS。
- BN 商品移動、縮放、旋轉及帶入版位後構圖：PASS。
- BN Manual Regression Validation：PASS。

## 6. 變更紀錄

- Code Commit：`618652a1ab145b05b83b95efdf08c426fb1ce9ef`
- Message：`feat(om): implement Ad2 Bottomstory and configurable product composition`
- Parent：`cbdc315eded913882d6ab22f068d3dee56e4605f`
- Commit 範圍：OM 01 descriptor、OM Viewer、Chrome launcher、Ad2 使用素材，以及 shared compositionSize 參數化與 OM Tooltip 修正。
- 本文件後續隨 02～05 版位實作逐步更新；下一個待製作版位為 `02_pixnet_sidesticker_260x480`。
