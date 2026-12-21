# Apple - OM 正式規格

## 1. 文件範圍與狀態

本文件是 SBS `Apple/OM/` 的 Living Spec，記錄 OM 九個正式版位的已確認規格與實作狀態。已完成數值以實際 descriptor、shared Renderer、Viewer 與 Jamie 人工驗收為準；尚未製作的版位只記錄已核准的目標規格，不代表功能已完成。

Apple - OM 沿用 `Apple/shared/` 的 Canvas Renderer、文字測量、Logo 判斷、商品圖片編輯器、商品構圖 Renderer 與 Preview。OM 01–09 Renderer、首頁入口、九個版位控制台串聯、Excel 工單匯入、Workspace JSON 暫存／還原及完整專案 ZIP 已完成；正式下載入口仍僅為完整專案 ZIP。

## 2. 九個版位總表

| 顯示／輸出名稱 | Canvas | 格式 | 檔案大小 | CTA | 狀態 |
|---|---:|---|---|---|---|
| 01_Ad2_Bottomstory | 640×320 | JPG | 小於 400 KB | 無 | 已完成、已驗收 |
| 02_pixnet_sidesticker_260x480 | 260×480 | PNG | 小於 153,600 bytes | 「立即逛」 | 已完成、已驗收 |
| 03_pixnet_sidesticker_672x560 | 672×560 | JPG | 小於 153,600 bytes | 「立即逛」 | 已完成、Jamie 驗收 PASS |
| 04_Taboola_1067x600 | 1067×600 | JPG | 建議小於 1 MB，最大 5 MB | 無 | 已完成、Jamie 驗收 PASS |
| 05_Taboola_1067x1067 | 1067×1067 | JPG | 建議小於 1 MB，最大 5 MB | 無 | 已完成、Jamie 驗收 PASS |
| 06_Google_Pmax_960x1200 | 960×1200 | JPG | 小於 5 MB | 無 | 已完成、Jamie 驗收 PASS |
| 07_Google_Pmax_1200x628 | 1200×628 | JPG | 小於 5 MB | 無 | 已完成、Jamie 驗收 PASS |
| 08_Google_Pmax_1200x1200 | 1200×1200 | JPG | 小於 5 MB | 無 | 已完成、Jamie 驗收 PASS |
| 09_CPAS_1080x1080 | 1080×1080 | JPG | 小於 300 MB | 無 | 已完成、Jamie 驗收 PASS |

## 2.1 OM 控制台整合

- 正式入口：`Apple/OM/console.html?item=om&style=om-default`。
- OM 使用專屬 orchestration：`Apple/OM/js/registry.js` 與 `Apple/OM/js/console-om.js`，沿用 BN 最終控制台 UI shell、`online-bn` variant、shared CSS 及操作方式。
- 左側主標為「ＯＭ」；九個控制台版位依正式順序顯示，長版位名稱可自動換行並使按鈕增高。
- OM 01–09 Renderer 已接入中央 Preview、版位切換及右側 descriptor-driven 控制項；OM 01／04／05／06／07／08／09 無 CTA，OM 02／03 保留固定「立即逛」CTA 的顏色控制。
- OM 01／02 的獨立 Viewer 下載入口暫時保留；OM 控制台不新增單張下載，Excel 工單匯入、Workspace JSON 暫存／還原及完整專案 ZIP 已啟用。BN／OM 均不提供單獨圖片或 JSON 下載。
- Excel 工單或 JSON 暫存檔成功匯入後，若目前 `visibleLayouts` 尚有未加入的正式版位，左側欄底部顯示「＋ 增加版位」。操作區固定於底部，版位清單獨立捲動；未匯入、Reset 後或全部九個正式版位已加入時，整個操作區隱藏且不保留空白。
- 「增加版位」使用共用 Add Placement Modal，僅列出尚未加入的版位，顯示名稱不含前置編號，支援 Checkbox 多選。未選擇時「確認新增」disabled；取消、ESC 或 backdrop 關閉不修改工作區。新增版位承接目前 Workspace 的共用設定，原有版位順序、位置、顯示編號及編輯狀態均保留；新增版位接續於清單底部，同批新增版位依正式 `LAYOUTS` 順序排列，確認後切換至該批第一個新增版位。

OM 控制台不改寫既有 Renderer，也不改變既有版位視覺規格。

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

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=01-ad2-bottomstory`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 01_Ad2_Bottomstory（Chrome）.command`。
- 沿用 SBS 本機 HTTP Server 與 4179；不建立第二套 Server。
- 本版位使用共用 Viewer；OM 控制台另由共用 orchestration 載入，本版位規格不重複定義控制台 UI。

## 3.6 02_pixnet_sidesticker_260x480 已完成規格

### 3.6.1 基本輸出與色彩

- Canvas：260×480 px。
- 輸出格式：PNG；容量限制為小於 `153600` bytes。
- 正常輸出寫入 72 DPI `pHYs` metadata。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA 預設底色：`#eac968`；文字與箭頭：`#000000`。
- 固定 CTA 文案：`立即逛`。

### 3.6.2 文字、Logo 與定位

文字沿用 shared Renderer 的 Photoshop pt 至 Canvas px 換算、字型 readiness、weighted character count 與 ink-box 定位；定位矩形不是 baseline。

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 25 | 18.75 | 8 | `x=17,y=144,w=227,h=23` |
| 副標 | ShopeeNotoSans(content)-Bold | 32 | 24 | 7 | `x=17,y=171,w=227,h=31` |
| 小字 | ShopeeNotoSans(content)-Medium | 14 | 10.5 | 14 | `x=17,y=207,w=227,h=13` |

- Shopee Logo：`x=71,y=41,w=118,h=28`；Apple Logo：`x=17,y=115,w=227,h=23`。
- Shopee 素材為 `Apple/OM/assets/蝦皮購物_橘.png`、`Apple/OM/assets/蝦皮購物_白.png`；Apple 素材為 `Apple/shared/assets/Apple 授權經銷商_黑.png`、`Apple/shared/assets/Apple 授權經銷商_白.png`。
- Logo 定位矩形與實際繪製尺寸不同；均以原始比例 contain 置中，不拉伸。
- Apple Logo 黑色時連動 Shopee 橘色 Logo；Apple Logo 白色時連動 Shopee 白色 Logo；不提供獨立 Shopee variant 控制。

### 3.6.3 商品圖片

- OM composition 基準：`657×486`。
- 商品框：原始範圍 `x=16,y=236,w=228,h=169`。有小字時維持原始範圍；無小字時以可用空間上緣 `202`、下緣 `421` 及原始高度 `169` 套用共用垂直置中公式，新範圍 Y=`227`，僅上移 `9px`，X／W／H 不變。
- 由 657×486 直接等比映射至商品框，比例為 `min(228/657,169/486)=0.3470319635`，完整構圖約為 `228×168.6575 px`，垂直置中。
- 不使用 BN `760×527` 中間映射、不拉伸、不額外裁切；保留單／雙／三商品、移動、縮放、旋轉、重疊及圖層順序。

### 3.6.4 CTA

CTA 使用既有 BN `drawCta()` shared Renderer，沿用逐字 `measureText`、actualBoundingBox ink bounds、letter spacing、文字與箭頭整組水平置中及三點 path 箭頭繪製方式。

```text
box: { x: 59, y: 421, width: 142, height: 36 }
radius: 18
photoshopPt: 23.666666666666668
canvasPt: 17.75
family: regular
letterSpacing: -1.3333333333333333
arrowWidth: 10
arrowHeight: 12
gap: 8
textOffsetX: 1
textOffsetY: -1
arrowOffsetX: 1
```

最終 Chrome Renderer bounds：文字 `x=89..154,y=427..448`；箭頭 `x=163..171,y=434..444`。`textOffsetY=-1` 僅將文字向上移動 1 Canvas pixel；箭頭、底色矩形、字級、字距及水平位置不變。Jamie 最終 CTA 人工校稿：PASS。

### 3.6.5 Viewer、對位圖與啟動檔

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=02-pixnet-sidesticker-260x480`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 02_pixnet_sidesticker_260x480（Chrome）.command`，沿用 Port 4179。
- 對位圖：`Apple/OM/assets/對位/pixnet_sidesticker_260x480.png`；只以 Viewer DOM overlay 校稿，不進正式 PNG。
- Viewer 保留 `[hidden] { display:none !important; }`，Tooltip 初始隱藏，hover／focus 時顯示。

### 3.6.6 Standalone PNG 輸出狀態

`Apple/shared/js/export.js` 新增 `encodeStandalonePng()`，OM Viewer 依序保留原生 PNG、UPNG 無損 PNG 與 UPNG 256 色 PNG 候選，並寫入 72 DPI metadata；有效候選超過容量時保留有效無損或原生 PNG 並顯示人工壓縮警示，無有效 PNG 時阻止下載。

已驗證正常 Chrome 輸出：18,318 bytes、260×480、有效 RGBA PNG、`pHYs=2835×2835 pixels/meter`（約 72 DPI），小於 `153600` bytes。

上述為 OM 02 standalone PNG 階段的歷史限制；目前完整專案 ZIP 已接入 BN／OM 共用輸出策略。真實瀏覽器 encoder／metadata／超限 ZIP 故障注入未獨立執行，僅以 exact-source 暫時性測試及程式路徑確認，不記為完整故障注入 PASS。

### 3.6.7 共用輸出政策

以下策略已由 `Apple/shared/js/export.js` 接入 BN／OM：

- 分離容量、metadata、圖片有效性與完整輸出合規狀態。
- 壓縮失敗或容量超限時，只要仍有有效圖片即允許下載，優先保留有效無損 fallback；不得將超限圖片宣稱為合規。
- 無有效圖片時阻止下載；其他非容量錯誤須提供正確警示。
- 整批 ZIP 將有效但容量超限圖片放入「需人工壓縮」資料夾；全部合規時不建立空資料夾。
- 保留既有 Workspace JSON，並統一 BN／OM PNG、JPG 輸出與壓縮政策。
- OM 01–09 控制台串聯、Excel 工單匯入、完整 Workspace JSON 及完整專案 ZIP 已完成；不提供單獨圖片或 JSON 下載。

### 3.7 03_pixnet_sidesticker_672x560 已完成規格

#### 3.7.1 基本輸出與色彩

- Canvas：672×560 px。
- 正式輸出格式：JPG；容量嚴格小於 `153600` bytes；72 DPI。
- 實際 Encoder、容量控制、metadata 與整批 ZIP 整合尚未實作及驗證，均為 Deferred/Pending，不宣稱本輪輸出驗收 PASS。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA 預設底色：`#eac968`；文字與箭頭：`#000000`。
- 固定 CTA 文案：`立即逛`。

#### 3.7.2 文字、Logo 與定位

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 40 | 30 | 8 | `x=151,y=95,w=371,h=38` |
| 副標 | ShopeeNotoSans(content)-Bold | 51 | 38.25 | 7 | `x=151,y=140,w=371,h=50` |
| 小字 | ShopeeNotoSans(content)-Medium | 22 | 16.5 | 14 | `x=151,y=198,w=371,h=21` |

- Apple Logo 定位矩形：`x=151,y=49,w=371,h=38`；素材沿用 shared 黑／白 Logo。
- 直式蝦皮 Logo 定位矩形：`x=572,y=20,w=75,h=103`；素材為 `Apple/OM/assets/直式蝦皮購物_橘.png`、`Apple/OM/assets/直式蝦皮購物_白.png`。
- Apple 黑色 Logo 連動直式蝦皮橘色 Logo；Apple 白色 Logo 連動直式蝦皮白色 Logo。
- Logo 皆以原始比例 contain 置中，不拉伸。
- Photoshop pt 至 Canvas pt 沿用既有換算：`Photoshop pt × 0.75`。

#### 3.7.3 CTA

CTA 沿用 shared `drawCta()` 及 OM 02 已驗收的算法與等比參數；底色矩形為 `x=224,y=492,w=224,h=56,radius=28`。

```text
photoshopPt: 36.81481481481482
canvasPt: 27.61111111111111
family: regular
letterSpacing: -2.074074074074074
arrowWidth: 15.555555555555555
arrowHeight: 18.666666666666668
gap: 12.444444444444445
textOffsetX: 1.5555555555555556
textOffsetY: -0.5555555555555556
arrowOffsetX: 2.5555555555555556
```

`textOffsetY` 為文字單獨向下 1 Canvas px 的最終校稿修正；`arrowOffsetX` 為箭頭單獨向右 1 Canvas px 的最終校稿修正；其他參數不變。Jamie 最終 CTA 人工校稿：PASS。

#### 3.7.4 商品圖片與對位

- OM composition 基準：`657×486`。
- 商品框：原始範圍 `x=178,y=238,w=316,h=234`。實際生效的小字欄位為 `small1`；有小字時維持原始範圍，無 `small1` 或僅包含空白時，以副標下緣 `190` 至 CTA 上緣 `492` 的可用空間套用共用垂直置中公式，新範圍為 `x=178,y=224,w=316,h=234`，僅上移 `14px`，X／W／H 不變。
- 無小字時 `scaling.maxBox` 同步由原始 `x=36,y=238,w=600,h=234` 移至 `x=36,y=224,w=600,h=234`，兩個框與副標、CTA 的間距皆為 `34px`。重新輸入 `small1` 後恢復原始位置，反覆切換不產生累積位移。
- 由 657×486 直接等比映射，比例為 `0.4809741248097412`，完整構圖約 `316×233.75342465753423 px`，垂直置中偏移約 `0.123287671232885 px`。
- 不使用 BN `760×527` 中間映射、不拉伸、不額外裁切；保留單／雙／三商品、移動、縮放、旋轉、Reset 及商品編輯器操作。
- 對位圖：`Apple/OM/assets/對位/pixnet_sidesticker_672x560.png`；只供 Viewer DOM overlay 校稿，不進正式 Renderer。

#### 3.7.5 共用 Viewer 與啟動檔

- `Apple/OM/launch/` 僅保留一個共用 `viewer.html`。
- 版位以 `layout` query dispatch：`01-ad2-bottomstory`、`02-pixnet-sidesticker-260x480`、`03-pixnet-sidesticker-672x560`。
- 缺少或未知 layout 時 fail-closed，不 fallback 至其他版位。
- 各版位保留獨立 descriptor、entry JS 與 Chrome 啟動檔；OM 01／02 既有下載入口保留，OM 03 無單張下載 UI。
- OM 02 原獨立 Viewer 已移除；OM 03 開發期間的獨立 Viewer 未提交且已移除。

### 3.8 04_Taboola_1067x600 已完成規格

#### 3.8.1 基本輸出與色彩

- Canvas：1067×600 px。
- 正式輸出格式：固定 JPG；建議小於 1 MB，最大 5 MB；72 DPI。
- Encoder、容量控制、metadata、下載及 ZIP 整合尚未實作及驗證，均為 Deferred/Pending，不宣稱本輪輸出驗收 PASS。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA：無，不建立 CTA descriptor、控制項或繪製。

#### 3.8.2 文字、Logo 與定位

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 51 | 38.25 | 8 | `x=66,y=264,w=450,h=49` |
| 副標 | ShopeeNotoSans(content)-Bold | 64 | 48 | 7 | `x=66,y=319,w=450,h=63` |
| 小字 | ShopeeNotoSans(content)-Medium | 28 | 21 | 14 | `x=66,y=391,w=450,h=28` |

- Apple Logo：`x=66,y=209,w=450,h=47`，沿用 shared 黑／白素材及既有靠左定位方式，不在定位框內水平置中。
- 橫式蝦皮 Logo：`x=840,y=20,w=201,h=49`，素材為 `Apple/OM/assets/蝦皮購物_橘.png`、`Apple/OM/assets/蝦皮購物_白.png`。
- Apple 黑色 Logo 連動蝦皮橘色 Logo；Apple 白色 Logo 連動蝦皮白色 Logo。
- Logo 維持原始比例 contain，不拉伸。
- Photoshop pt 至 Canvas pt 沿用既有換算：`Photoshop pt × 0.75`。

#### 3.8.3 商品圖片與對位

- OM composition 基準：`657×486`。
- 商品框：`x=541,y=114,w=501,h=371`。
- 由 657×486 直接等比映射，比例為 `0.7625570776255708`，映射尺寸約 `501×370.6027397260274 px`，水平偏移 `0px`，垂直置中偏移約 `0.19863013698630994px`。
- 不使用 BN `760×527` 中間映射、不拉伸、不額外裁切；沿用 shared 商品圖片 editor、Renderer 與 layout engine。
- 對位圖：`Apple/OM/assets/對位/Taboola_1067x600.png`；只供 Viewer DOM overlay 校稿，不進正式 Renderer。

#### 3.8.4 共用 Viewer、啟動檔與驗收

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=04-taboola-1067x600`。
- Entry JS：`Apple/OM/js/om-taboola-1067x600.js`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 04_Taboola_1067x600（Chrome）.command`。
- `Apple/OM/launch/` 維持單一 `viewer.html`；未知或缺少 layout fail-closed；OM 01／02 既有下載入口保留，OM 03／04 無單張下載功能。
- OM 04 啟動檔曾因缺少 executable permission 無法雙擊；以 `chmod +x` 修正後為 `-rwxr-xr-x`、`test -x PASS`、`zsh -n PASS`，Git mode `100755`，檔案內容 SHA-256 前後維持 `416088a1f54758910471c8574d414bd8ef8235810d8e96e895965c3a3db857be`。
- Jamie 人工驗收：視覺、文字、Logo、黑白連動、單／雙／三商品、移動、縮放、旋轉、Reset、商品編輯器與 Viewer 構圖一致性、Chrome 雙擊啟動均 PASS。

### 3.9 05_Taboola_1067x1067 已完成規格

#### 3.9.1 基本輸出與色彩

- Canvas：1067×1067 px。
- 正式輸出格式：固定 JPG；建議小於 1 MB，最大 5 MB；72 DPI；不提供格式選擇。
- Encoder、壓縮、容量控制、metadata、下載及 ZIP 整合尚未實作及驗證，均為 Deferred/Pending，不宣稱輸出驗收 PASS。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA：無，不建立 CTA descriptor、控制項或繪製。

#### 3.9.2 文字、Logo 與定位

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 78 | 58.5 | 8 | `x=179,y=225,w=710,h=73` |
| 副標 | ShopeeNotoSans(content)-Bold | 100 | 75 | 7 | `x=179,y=310,w=710,h=98` |
| 小字 | ShopeeNotoSans(content)-Medium | 43 | 32.25 | 14 | `x=179,y=424,w=710,h=42` |

- Apple Logo：`x=179,y=135,w=710,h=73`；原始尺寸 680×100，contain 後為 `496.4×73`，水平置中後 `x=285.8`。
- 直式蝦皮 Logo：`x=909,y=24,w=120,h=165`；原始尺寸 83×112，contain 後為 `120×161.9277108433735`，垂直置中偏移 `1.536144578313255px`。
- Apple Logo、主標、副標、小字均水平置中；原始 PNG 抗鋸齒外擴像素不納入正式 descriptor。
- Apple 黑色 Logo 連動蝦皮橘色 Logo；Apple 白色 Logo 連動蝦皮白色 Logo；Logo 不拉伸。

#### 3.9.3 商品圖片與對位

- OM composition 基準：`657×486`。
- 商品框：`x=205,y=523,w=657,h=486`。
- Scale：`1`；映射尺寸 `657×486`；水平及垂直偏移均為 `0`，editor 與 Viewer 為 1:1 構圖。
- 沿用 shared product composition editor、Renderer 與 layout engine，不經 BN `760×527` 中間映射；保留單／雙／三商品、移動、縮放、旋轉及 Reset。
- 對位圖：`Apple/OM/assets/對位/Taboola_1067x1067.png`，尺寸 1067×1067；僅供 Viewer overlay 校稿，不進正式 Renderer。

#### 3.9.4 共用 Viewer、啟動檔與驗收

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=05-taboola-1067x1067`。
- Entry JS：`Apple/OM/js/om-taboola-1067x1067.js`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 05_Taboola_1067x1067（Chrome）.command`，沿用 Port 4179。
- `Apple/OM/launch/` 僅保留單一 `viewer.html`；未知或缺少 layout fail-closed；OM 03／04／05 無單張下載 UI。
- 啟動檔 `test -x`、`zsh -n` 通過，Git mode `100755`；Jamie 實際雙擊 Chrome 啟動 PASS。
- Jamie 人工驗收：文字、Logo、視覺定位、顏色、Logo 黑白連動、對位圖、單／雙／三商品智慧型置入、移動、縮放、旋轉、Reset 及商品編輯器與 Viewer 1:1 構圖一致性均 PASS。

### 3.10 06_Google_Pmax_960x1200 已完成規格

#### 3.10.1 基本輸出與色彩

- Canvas：960×1200 px。
- 正式輸出格式：固定 JPG；容量小於 5 MB；72 DPI。
- Encoder、壓縮、容量控制、metadata、下載及 ZIP 整合尚未實作及驗證，均為 Deferred/Pending，不宣稱輸出驗收 PASS。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA：無，不建立 CTA descriptor、控制項或繪製。

#### 3.10.2 文字、Logo 與定位

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 78 | 58.5 | 8 | `x=125,y=310,w=710,h=73` |
| 副標 | ShopeeNotoSans(content)-Bold | 100 | 75 | 7 | `x=125,y=395,w=710,h=98` |
| 小字 | ShopeeNotoSans(content)-Medium | 43 | 32.25 | 14 | `x=125,y=509,w=710,h=41` |

- Apple Logo：`x=125,y=220,w=710,h=73`；直式蝦皮 Logo：`x=802,y=24,w=120,h=165`。
- Apple Logo、主標、副標、小字均水平置中；沿用 OM 05 的黑白／橘白 Logo 連動及 contain 邏輯。
- 對位圖：`Apple/OM/assets/對位/Google_Pmax_960x1200.png`，尺寸 960×1200；僅供 Viewer overlay 校稿，不進正式 Renderer。

#### 3.10.3 商品圖片與對位

- OM composition 基準：`657×486`。
- 商品框：原始範圍 `x=110,y=595,w=741,h=550`。有小字時維持原始範圍；無小字時以可用空間上緣 `493`、Canvas 底部 `1200` 及原始高度 `550` 套用共用垂直置中公式，新範圍 Y=`571.5`，僅上移 `23.5px`，X／W／H 不變。`productImage.box` 與 `scaling.maxBox` 同步套用相同 Y 軸位移量；既有 `maxBox` 的 X／W／H 不變。
- 等比映射比例：`1.1278538812785388`；映射尺寸約 `741×548.1369863013699 px`；水平偏移 `0`；垂直置中偏移約 `0.931506849315042 px`。
- 新增商品大小滑桿；沿用 OM 03／05 已驗證的控制項、動態最大比例、各版位獨立狀態及 Reset 邏輯。最大商品框為 `x=55,y=596,w=850,h=548`；沿用 shared product composition editor、Renderer 與 layout engine，不經 BN `760×527` 中間映射。

#### 3.10.4 共用 Viewer、啟動檔與驗收

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=06-google-pmax-960x1200`。
- Descriptor：`Apple/OM/js/layout-06-google-pmax-960x1200.js`；Entry JS：`Apple/OM/js/om-google-pmax-960x1200.js`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 06_Google_Pmax_960x1200（Chrome）.command`，沿用 Port 4179；Git mode `100755`。
- `node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作 PASS。
- OM 03 無小字商品圖片垂直置中驗收（2026-12-21）：有／無／純空白小字、反覆切換、商品編輯器與大小／排列／旋轉／縮放、Workspace 暫存下載／重新匯入，以及 Preview／Export 實際輸出一致性均 PASS；Codex 自動化驗證亦 PASS。

### 3.11 07_Google_Pmax_1200x628 已完成規格

#### 3.11.1 基本輸出與色彩

- Canvas：1200×628 px。
- 正式輸出格式：固定 JPG；容量小於 5 MB；72 DPI。
- Encoder、壓縮、容量控制、metadata、下載及 ZIP 整合尚未實作及驗證，均為 Deferred/Pending，不宣稱輸出驗收 PASS。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA：無，不建立 CTA descriptor、控制項或繪製。

#### 3.11.2 文字、Logo 與定位

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 57 | 42.75 | 8 | `x=74,y=275,w=507,h=55` |
| 副標 | ShopeeNotoSans(content)-Bold | 72 | 54 | 7 | `x=74,y=337,w=507,h=70` |
| 小字 | ShopeeNotoSans(content)-Medium | 31 | 23.25 | 14 | `x=74,y=418,w=507,h=31` |

- Apple Logo：`x=74,y=213,w=507,h=52`；橫式蝦皮 Logo：`x=945,y=24,w=226,h=54`。
- Apple Logo、主標、副標、小字均靠左對齊；沿用 OM 04 的黑白／橘白 Logo 連動及 contain 邏輯。
- 對位圖：`Apple/OM/assets/對位/Google_Pmax_1200x628.png`，尺寸 1200×628；僅供 Viewer overlay 校稿，不進正式 Renderer。

#### 3.11.3 商品圖片與對位

- OM composition 基準：`657×486`。
- 商品框：`x=609,y=129,w=564,h=418`。
- 等比映射比例：`0.8584474885844748`；映射尺寸約 `564×417.20547945205476 px`；水平偏移 `0`；垂直置中偏移約 `0.39726027397261987 px`。
- 不新增商品大小滑桿；沿用 shared product composition editor、Renderer 與 layout engine，不經 BN `760×527` 中間映射。

#### 3.11.4 共用 Viewer、啟動檔與驗收

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=07-google-pmax-1200x628`。
- Descriptor：`Apple/OM/js/layout-07-google-pmax-1200x628.js`；Entry JS：`Apple/OM/js/om-google-pmax-1200x628.js`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 07_Google_Pmax_1200x628（Chrome）.command`，沿用 Port 4179；Git mode `100755`。
- `node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作 PASS。

### 3.12 08_Google_Pmax_1200x1200 已完成規格

#### 3.12.1 基本輸出與色彩

- Canvas：1200×1200 px。
- 正式輸出格式：固定 JPG；容量小於 5 MB；72 DPI。
- Encoder、壓縮、容量控制、metadata、下載及 ZIP 整合尚未實作及驗證，均為 Deferred/Pending，不宣稱輸出驗收 PASS。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA：無，不建立 CTA descriptor、控制項或繪製。

#### 3.12.2 文字、Logo 與定位

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 87 | 65.25 | 8 | `x=201,y=253,w=799,h=82` |
| 副標 | ShopeeNotoSans(content)-Bold | 112 | 84 | 7 | `x=201,y=349,w=799,h=110` |
| 小字 | ShopeeNotoSans(content)-Medium | 48 | 36 | 14 | `x=201,y=477,w=799,h=46` |

- Apple Logo：`x=201,y=152,w=799,h=82`；直式蝦皮 Logo：`x=1022,y=27,w=136,h=185`。
- Apple Logo、主標、副標、小字均水平置中；沿用 OM 05 的黑白／橘白 Logo 連動及 contain 邏輯。
- 對位圖：`Apple/OM/assets/對位/Google_Pmax_1200x1200.png`，尺寸 1200×1200；僅供 Viewer overlay 校稿，不進正式 Renderer。

#### 3.12.3 商品圖片與對位

- OM composition 基準：`657×486`。
- 商品框：原始範圍 `x=201,y=566,w=798,h=591`。實際生效的小字欄位為 `small1`；有小字時維持原始範圍，無 `small1` 或僅包含空白時，以副標下緣 `459` 至 Canvas 底部 `1200` 的可用空間套用共用垂直置中公式，新範圍為 `x=201,y=534,w=798,h=591`，僅上移 `32px`，X／W／H 不變。
- 無小字時 `scaling.maxBox` 同步由原始 `x=62,y=566,w=1075,h=591` 移至 `x=62,y=534,w=1075,h=591`；商品框與副標、Canvas 底部的間距皆為 `75px`。重新輸入 `small1` 後恢復原始位置，反覆切換不產生累積位移。
- 等比映射比例：`1.2146118721461188`；映射尺寸約 `798×590.3013698630137 px`；水平偏移 `0`；垂直置中偏移約 `0.34931506849312655 px`。
- 新增商品大小滑桿；沿用 OM 03／05 已驗證的控制項、動態最大比例、各版位獨立狀態及 Reset 邏輯。最大商品框為 `x=62,y=566,w=1075,h=591`；沿用 shared product composition editor、Renderer 與 layout engine，不經 BN `760×527` 中間映射。

#### 3.12.4 共用 Viewer、啟動檔與驗收

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=08-google-pmax-1200x1200`。
- Descriptor：`Apple/OM/js/layout-08-google-pmax-1200x1200.js`；Entry JS：`Apple/OM/js/om-google-pmax-1200x1200.js`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 08_Google_Pmax_1200x1200（Chrome）.command`，沿用 Port 4179；Git mode `100755`。
- `node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作 PASS。
- OM 08 無小字商品圖片垂直置中驗收（2026-12-21）：有／無／純空白小字、反覆切換、商品編輯器與大小／排列／旋轉／縮放、Workspace 暫存下載／重新匯入，以及 Preview／Export 實際輸出一致性均 PASS；Codex 自動化驗證亦 PASS。

### 3.13 09_CPAS_1080x1080 已完成規格

#### 3.13.1 基本輸出與色彩

- Canvas：1080×1080 px。
- 正式輸出格式：固定 JPG；容量小於 300 MB；72 DPI。
- Encoder、壓縮、容量控制、metadata、下載及 ZIP 整合尚未實作及驗證，均為 Deferred/Pending，不宣稱輸出驗收 PASS。
- 預設背景：`#f8f8f8`；主標、副標、小字：`#000000`。
- CTA：無，不建立 CTA descriptor、控制項或繪製。

#### 3.13.2 文字、Logo 與定位

| 欄位 | 字型 | Photoshop pt | Canvas pt | 字數上限 | 定位矩形 |
|---|---|---:|---:|---:|---|
| 主標 | ShopeeNotoSans(content)-Medium | 79 | 59.25 | 8 | `x=181,y=257,w=719,h=75` |
| 副標 | ShopeeNotoSans(content)-Bold | 101 | 75.75 | 7 | `x=181,y=343,w=719,h=101` |
| 小字 | ShopeeNotoSans(content)-Medium | 43 | 32.25 | 14 | `x=181,y=459,w=719,h=42` |

- Apple Logo：`x=181,y=166,w=719,h=75`；Apple Logo、主標、副標、小字均水平置中。
- CPAS 素材合成框：`x=45,y=0,w=1035,h=1053`；使用 `Apple/OM/assets/CPAS_橘.png` 與 `Apple/OM/assets/CPAS_白.png`，素材自身包含右上 CPAS 掛標及左下蝦皮 Logo，不拆分、不重製、不重複繪製。
- 兩張 CPAS 素材均為 1035×1053 RGBA；Apple Logo 黑色時使用橘色素材，白色時使用白色素材，不新增獨立掛標切換控制。
- 對位圖：`Apple/OM/assets/對位/CPAS_1080x1080.png`，尺寸 1080×1080；僅供 Viewer overlay 校稿，不進正式 Renderer。

#### 3.13.3 商品圖片與對位

- OM composition 基準：`657×486`。
- 商品框：原始範圍 `x=208,y=540,w=664,h=493`。實際生效的小字欄位為 `small1`；有小字時維持原始範圍，無 `small1` 或僅包含空白時，以副標下緣 `444` 至 Canvas 底部 `1080` 的可用空間套用共用垂直置中公式，新範圍為 `x=208,y=515.5,w=664,h=493`，僅上移 `24.5px`，X／W／H 不變，保留小數精度。
- 本版位無 `scaling.maxBox`，不新增；商品框與副標、Canvas 底部的間距皆為 `71.5px`。重新輸入 `small1` 後恢復原始位置，反覆切換不產生累積位移。
- 等比映射比例：`1.0106544901065448`；映射尺寸約 `664×491.1780821917808 px`；水平偏移 `0`；垂直置中偏移約 `0.9109589041096058 px`。
- 不新增商品大小滑桿；沿用 shared product composition editor、Renderer 與 layout engine，不經 BN `760×527` 中間映射。

#### 3.13.4 共用 Viewer、啟動檔與驗收

- 共用 Viewer：`Apple/OM/launch/viewer.html?layout=09-cpas-1080x1080`。
- Descriptor：`Apple/OM/js/layout-09-cpas-1080x1080.js`；Entry JS：`Apple/OM/js/om-cpas-1080x1080.js`。
- Chrome 啟動檔：`Apple/OM/launch/啟動 09_CPAS_1080x1080（Chrome）.command`，沿用 Port 4179；Git mode `100755`。
- `node --check`、`zsh -n`、`test -x`、HTTP smoke test 與 `git diff --check` 通過。
- Jamie Chrome Viewer 人工校稿：文字、Logo、定位、商品構圖及操作 PASS。

## 4. 商品圖片共用架構

BN 與 OM 共用同一套 `Apple/shared/js/product-composition-editor.js`，不複製 editor。BN 未傳入 `compositionSize` 時使用全域預設 760×527；OM 各獨立版位由呼叫端指定 657×486。OM 尺寸不修改全域預設，也不污染其他 editor instance 或 BN。

#### 商品圖片編輯器 UI／UX Improvement（2026-12-21）

Apple-BN 與 Apple-OM 共用商品圖片編輯器；已移除右上角 X 關閉按鈕，保留右下角「取消」與「確認」。原 X 與取消按鈕共用 `close(false)` 關閉邏輯，本次僅移除重複 UI 操作入口。Undo／Redo 沿用既有靠右排列，未額外調整版面。

取消、確認、draft、history stack、ESC、背景點擊及所有商品圖片編輯功能維持不變；本次不涉及 Architecture、Workspace schema、Renderer、商品圖片智慧置入規則或其他功能。實際 Code Diff 僅移除 X DOM 與 `.sbs-editor-close` CSS，共兩份檔案、兩行刪除。Code Diff Review、`node --check`、靜態 Regression assertions、`git diff --check` 與 Jamie Manual Validation（2026-12-21）均 PASS。Code Commit：`b47c47f272d8d48092003e8b8062c9353a0d636a`；message：`refactor(apple): remove redundant product editor close button`。

#### 商品圖片編輯器標題文案 UI Copy Improvement（2026-12-21）

Apple-BN 與 Apple-OM 共用商品圖片編輯器；左上角可見標題由「商品圖片編輯器」改為「商品圖片編輯」。本次僅修改 `Apple/shared/js/product-composition-editor.js` 的 `h2` 標題文字；`aria-label`、CSS、元件名稱、變數、函式及所有功能邏輯維持不變，不代表元件正式名稱變更。Code Diff Stat：1 file changed，1 insertion、1 deletion。Code Diff Review、`node --check`、`git diff --check` 與 Jamie Manual Validation（2026-12-21）均 PASS。Code Commit：`da57ab18b99863584b44d472cfc2a512863885d8`；message：`refactor(apple): simplify product editor title`；parent：`66ac01f95750fd8ca7d77acbeea25706965823bd`。

`normalizeCompositionSize()` 驗證呼叫端尺寸。有效尺寸由 editor 傳入：

1. editor Canvas 與 overlay Canvas 實際尺寸。
2. CSS aspect ratio 與 stage 顯示比例。
3. pointer 座標換算。
4. 移動、縮放、旋轉、群組操作及邊界限制。
5. 自動排列、composition validation 與 Alpha Bounds 保留流程。
6. `product-composition-renderer.js` 的 validation、mapping 與繪製中心。
7. `layout-engine.js` 至正式 Renderer 的 compositionSize 傳遞。

適用版位的有效商品範圍由 `layout-engine.js` 的 `resolveProductImageGeometry()` 解析。空字串及僅包含空白的 `small1` 均視為無小字，依 descriptor 的 `topY`／`bottomY` 與原始商品框高度套用剩餘可用空間垂直置中公式；有小字時回傳原始商品框。此解析不覆寫 descriptor、不累積位移；OM 03／OM 06／OM 08 的 `scaling.maxBox` 會跟隨相同 Y 軸位移，OM 09 無 `scaling.maxBox`。OM 08／OM 09 為依實際版面構成核准新增的正方形版位；適用條件不以 Canvas 長寬比例作為唯一判斷依據。OM 08／OM 09 本次採 Canvas 底部作為可用空間下緣，不代表其他無 CTA 版位必須使用相同邊界。BN 03 的 `small2` 差異不在本次修改範圍。

### 4.1 Root Cause 與修正

第一輪 OM 問題的根因是以 shared editor 的 760×527 構圖先映射到 OM，再以版位框裁切，造成上下留白與座標基準不一致。修正後 OM editor 直接產生 657×486 composition，Ad2 只做一次 657×486 至 300×224 的等比映射。

Tooltip 問題的根因是 OM Viewer 缺少 `[hidden] { display:none !important; }`，使 shared Tooltip 的 `display:grid` 覆蓋 hidden 狀態。修正只加入 OM Viewer 的區域 hidden 規則，保留 shared Tooltip 的 mouseenter、focus、離開及失焦行為。

#### 商品圖片 Alpha Bounds threshold 修正（2026-12-21）

商品圖片四周若存在 Alpha=1 的極低透明度殘留像素，舊版 `detectAlphaBounds()` 會將其視為有效像素，造成有效邊界過大、商品初始顯示尺寸偏小及選取框包含透明空白。問題分類為 Bug，不是 UX 或 Architecture 調整。

現行共用有效像素條件為 Alpha `>= 2`；Alpha=0 與 Alpha=1 不納入有效邊界，Alpha `>= 2` 才納入。實作位於 `Apple/shared/js/product-composition.js` 的 `detectAlphaBounds()`，判定條件為：`if (rgba[(y * width + x) * 4 + 3] < 2) continue;`。Apple-OM 九個版位與 Apple-BN 六個版位共用此修正；新增、替換及 `legacyProductImage` 初次轉換沿用既有解碼流程，恢復自動排列仍使用目前保存的 `item.alphaBounds`。

既有 Workspace 已保存的 `alphaBounds` 不重新計算、不進行資料遷移，Workspace schema／version 不變。原始 Data URL、RGBA 像素與透明度不變；既有 fallback、智慧排列、Renderer、Editor、compositionSize、暫存及匯出流程不變。OM compositionSize 維持 657×486，BN compositionSize 維持 760×527。

### 4.2 控制台商品構圖與版位大小

- OM 控制台以同一份 page-memory `workspace.productComposition` 跨九個版位保存商品構圖，呼叫端明確傳入 `COMPOSITION_SIZE={ width: 657, height: 486 }`。
- OM Confirm 錯誤的根因是 `getCompositionScaleLimit()` 漏傳 `COMPOSITION_SIZE`，導致回落至 BN 預設 760×527；已在 OM orchestration 修正。shared 商品編輯器、BN 預設及 BN 程式未修改。
- OM 03 原始商品框為 `x=178,y=238,w=316,h=234`，最大商品框為 `x=36,y=238,w=600,h=234`。
- OM 05 原始商品框為 `x=205,y=523,w=657,h=486`，最大商品框為 `x=61,y=523,w=945,h=486`。
- OM 03／05／06／08 各自保存商品大小比例，切換版位時保留，Reset 恢復 100%；OM 01／02／04／07／09 不顯示商品大小滑桿。OM 06 最大商品框為 `x=55,y=596,w=850,h=548`；OM 08 最大商品框為 `x=62,y=566,w=1075,h=591`。所有最大比例依實際商品 Composition 可見範圍與最大商品框動態計算，不使用固定正式最大比例。

### 4.3 OM Excel 工單匯入

- OM 使用專屬 `Apple/OM/js/work-order-import.js`，沿用 BN 的 SheetJS、Boolean、文字加權字數、HEX 色碼及禁用詞驗證方式，由 `Apple/OM/js/console-om.js` 串接。
- 共用欄位：B13 廠商（9 字）、B14 主標（8 字）、B15 副標（7 字）、B16 日期／警語（14 字）、B17 商品檔名（1～3 品）、B18 主標字色、B19 副標字色、B20 日期／警語字色、B21 CTA 字色、C21 CTA 底色、B22 背景底色。B17 僅保存工單資料，不作為實際圖片匯入。
- OM 01～09 勾選與檔名欄位依序為 B28／E28、B32／E32、B36／E36、B40／E40、B44／E44、B48／E48、B52／E52、B56／E56、B60／E60；OM 02 固定 PNG，其餘八個版位固定 JPG。檔名與正式 Layout ID 綁定，保存於 OM workspace output metadata。
- 全部未勾選或全部勾選時顯示九個版位；部分勾選時依工單選擇結果建立目前 `visibleLayouts`。之後追加版位會接續於現有清單底部，同批新增版位依正式 `LAYOUTS` 順序排列；原有左側編號與位置不變，不改變正式 Layout ID、Renderer、商品縮放狀態或輸出檔名。
- Excel 匯入已啟用並通過 Jamie Chrome Manual Validation；輸出檔名／格式 metadata 已接入 Workspace JSON 與完整專案 ZIP，B17 商品檔名仍僅為 metadata，不代表商品圖片匯入。

### 4.4 OM Workspace JSON 與完整專案 ZIP

- OM Workspace JSON format 為 `SPX Lottery Show Online OM Workspace`，version `1`，`styleId=om-default`。完整保存文字、色彩、Logo、CTA、Excel 工單資料與狀態、B17 商品檔名 metadata、九個版位的選擇／Layout ID、輸出檔名／格式、商品 Data URL、657×486 composition、商品位置／大小／旋轉／排列／間距及 OM 03／05／06／08 獨立商品縮放狀態。
- JSON 匯入先驗證 format、version、style、必要資料及商品圖片資料，錯誤或非 OM Workspace 拒絕匯入；新命名 `Apple_OM_MMDD.json` 與舊命名 `OM_MMDD.json` 均維持匯入相容。
- OM 完整專案 ZIP 使用 `Apple_OM_MMDD.zip`，JSON 位於根目錄且使用相同日期；輸出目前 `visibleLayouts`，因此追加版位及其順序均保留。OM 02 為 PNG，其餘八個版位為 JPG，均依正式尺寸、容量及 72 DPI 規格輸出，不包含對位圖或 UI。
- BN／OM 均僅提供完整專案 ZIP。有效圖片依最終 bytes 判斷容量；超過正式上限的有效圖片放入「需人工壓縮」資料夾，無超限圖片不建立空資料夾；壓縮失敗時保留有效格式／尺寸備援，無有效候選時報錯；metadata failure、圖片有效性與容量狀態分開判斷，超限時仍保留 Workspace JSON。

## 5. 驗證狀態

### Codex 自動化／技術驗證

- OM 02 editor Canvas／overlay：657×486；aspect ratio：657 / 486。
- OM 02 正常 Chrome PNG：260×480、18,318 bytes、72 DPI metadata，容量符合小於 153600 bytes 限制。
- BN ZIP smoke test 與 BN C2C POPUP PNG smoke test：完成。
- BN DD Card、Mall HBN、C2C POPUP BN、SCBN 的 CTA 在 `textOffsetY` 修正前後 byte-identical。
- OM 單／雙／三商品完整自動化互動測試尚未完成；不得以此項宣稱 Codex 自動化 PASS。
- OM Tooltip：初始隱藏、hover 顯示、離開隱藏、focus 顯示。
- BN editor 預設 Canvas／overlay：760×527。
- BN TIFF runtime 縮圖：完成測試。
- BN 兩商品 ZIP 輸出：完成測試。
- 實際輸出 Workspace JSON：version 2，composition 760×527、2 個 items；以 `parseWorkspaceJson()` 還原解析通過。
- Codex 自動化拖曳未形成可確認的 BN committed gesture，因此不將該項宣稱為自動化 PASS。
- OM 03／04／05 共用 Viewer layout 的啟動、Canvas、控制項、對位圖、Tooltip、商品編輯入口及未知／缺少 layout fail-closed 已完成技術驗證；OM 05 Canvas 為 1067×1067，商品 editor 為 657×486，scale 為 1。

### Jamie 人工驗收

- OM 01_Ad2_Bottomstory 第三輪人工校稿：PASS。
- OM 02_pixnet_sidesticker_260x480 視覺、CTA、商品圖片及正常 PNG 下載人工驗收：PASS。
- BN 商品移動、縮放、旋轉及帶入版位後構圖：PASS。
- BN Manual Regression Validation：PASS。
- OM 03 `pixnet_sidesticker_672x560` Jamie 人工驗收：文字、Logo、CTA、單／雙／三商品智慧型置入、移動、縮放、旋轉、Reset、商品編輯器與 Viewer 構圖一致性均 PASS。
- OM 04 `Taboola_1067x600` Jamie 人工驗收：視覺、文字、Logo、黑白連動、單／雙／三商品智慧型置入、移動、縮放、旋轉、Reset、商品編輯器與 Viewer 構圖一致性及 Chrome 雙擊啟動均 PASS。
- OM 05 `Taboola_1067x1067` Jamie 人工驗收：Chrome 雙擊啟動、文字、Logo、視覺定位、預設顏色、Logo 黑白連動、對位圖、單／雙／三商品智慧型置入、移動、縮放、旋轉、Reset 及商品編輯器與 Viewer 1:1 構圖一致性均 PASS。
- Add Placement 第二輪 Jamie Manual Verification：Apple - BN 與 Apple - OM 的匯入後按鈕顯示、固定底部操作區、Modal 多選、去除前置編號、原有版位順序與編號保留、追加順序、自動切換、Workspace 狀態保留、暫存檔順序及 Export ZIP 相容性全部 PASS。第一輪發現的 OM 按鈕未顯示問題已加入 `itemActions` mount fallback 修正，第二輪 PASS。

## 6. 變更紀錄

- Code Commit 01：`618652a1ab145b05b83b95efdf08c426fb1ce9ef`。
- Code Commit 02：`dd5a9d258ab66ad3ba72c10268cf419b52add67f`。
- Code Commit 02 message：`feat(om): implement pixnet sidesticker 260x480`。
- Code Commit 02 parent：`d02e2ab4ec32ffdd3b79ec7b65f09e1a1c0b403a`。
- Code Commit 02 範圍：02 descriptor、OM standalone Viewer、Chrome launcher、02 對位 PNG，以及 shared standalone PNG API 與向下相容的 `textOffsetY`。
- Code Commit 02 檔案：新增 `Apple/OM/assets/對位/pixnet_sidesticker_260x480.png`、`Apple/OM/js/layout-02-pixnet-sidesticker-260x480.js`、`Apple/OM/js/om-pixnet-sidesticker-260x480.js`、`Apple/OM/launch/viewer-02-pixnet_sidesticker_260x480.html`、`Apple/OM/launch/啟動 02_pixnet_sidesticker_260x480（Chrome）.command`；修改 `Apple/shared/js/export.js`、`Apple/shared/js/layout-engine.js`。
- Code Commit 03：`d7468041cc2108230389b8e8874f1abdb7482055`；message：`feat(om): implement pixnet sidesticker 672x560 and shared viewer`；parent：`7fa29627cd35a78b2d57a3cf0b2571e5736092ef`。
- Code Commit 03 範圍：10 files，6 A、3 M、1 D；新增 OM 03 descriptor、entry JS、直式蝦皮 Logo、對位 PNG 與啟動檔；修改共用 Viewer 與 OM 01／02 啟動檔；移除 OM 02 舊獨立 Viewer。
- Code Commit 03 stat：`278 insertions(+), 41 deletions(-)`。
- Code Commit 04：`d0f8d77ab96fc1588ec4bdcbf99a4da90fba4862`；message：`feat(om): implement Taboola 1067x600`；parent：`c4562dfd83c9f7bdf0278eebe84a611e66718420`。
- Code Commit 04 範圍：5 files，4 A、1 M；新增 OM 04 descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；修改共用 Viewer。
- Code Commit 04 stat：`210 insertions(+)`。
- Code Commit 05：`a7200acb1aceeda29117beb2a9a6e72517c4fcfd`；message：`feat(om): implement Taboola 1067x1067`；parent：`ffa913e0b88c85f40d11339c003f5aae5cdd4b56`。
- Code Commit 05 範圍：5 files，4 A、1 M；新增 OM 05 descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；修改共用 Viewer；stat：`210 insertions(+)`；啟動檔 Git mode `100755`。
- Code Commit 06：`228043fbe4a76f71c10c206fad53445363bec3d4`；message：`feat(om): integrate console and per-layout product scaling`；parent：`b41ed764704e811e015931b95a538f9df1acad6f`。
- Code Commit 06 範圍：新增 OM 控制台、registry 與 orchestration；修改首頁入口、shared console bootstrap、optional disabled controls，以及 OM 03／05 商品大小設定，共 8 files。
- Code Commit 07：`4bffeda81470e03253732d80eabe7709c2c7f970`；message：`feat(om): implement Google Pmax 960x1200 renderer`；parent：`c721150190eb0027d81836174e640f5a8b540907`。
- Code Commit 07 範圍：新增 OM 06 descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；修改共用 Viewer dispatch，共 5 files，4 A、1 M；啟動檔 Git mode `100755`。
- Code Commit 08：`ff6314c890308b9a783d008cacdde632c232bd79`；message：`feat(om): implement Google Pmax 1200x628 renderer`；parent：`d48132c86aeaec22640f13159338e03e9d5b536e`。
- Code Commit 08 範圍：新增 OM 07 descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；修改共用 Viewer dispatch，共 5 files，4 A、1 M；啟動檔 Git mode `100755`。
- Code Commit 09：`dffb4c6bef9b56cdc500372ed855b2c5f7654241`；message：`feat(om): implement Google Pmax 1200x1200 renderer`；parent：`7645431d17b4ccd9ec4b78c8c875ec2712c6647f`。
- Code Commit 09 範圍：新增 OM 08 descriptor、entry JS、對位 PNG 與 Chrome 啟動檔；修改共用 Viewer dispatch，共 5 files，4 A、1 M；啟動檔 Git mode `100755`。
- Code Commit 10：`4a74ed0467a2be56babe29d9bc593868f0a93a39`；message：`feat(om): implement CPAS 1080x1080 renderer`；parent：`826ca1405dcab8513b3b72f89ea17d2753b71d07`。
- Code Commit 10 範圍：新增 OM 09 descriptor、entry JS、CPAS 橘／白素材、對位 PNG 與 Chrome 啟動檔；修改共用 Viewer dispatch，共 7 files，6 A、1 M；啟動檔 Git mode `100755`。
- Code Commit 11：`6669d74f7b9c652b228808ff955eb5ad9ded13cd`；message：`feat(om): implement Excel work order import`；parent：`97b8da10c32d3ee66a4ad70d8b7215687d696ad8`；新增 OM work-order-import.js，修改 OM console-om.js，共 2 files，186 insertions、12 deletions。
- OM 01–09 Renderer、控制台串聯、OM 03／05／06／08 商品大小調整、Excel 工單匯入、Workspace JSON 暫存／還原及完整專案 ZIP 均已完成並通過 Jamie 確認。完整 Apple OM 生成器及 Production Release 仍不宣稱完成。
- Code Commit 12：`459a259d54fa022c96a335ab0f09803dfa749097`；message：`feat(om): implement workspace persistence and project ZIP export`；parent：`84bfc705ca64ca99267f51cb83ab7efb71297d82`；5 files，557 insertions、43 deletions。
- Code Commit 12 範圍：OM Workspace JSON、OM export config、OM console／工單接線，以及 shared export 的 BN／OM 共用 ZIP、容量、metadata 與有效圖片備援策略。
