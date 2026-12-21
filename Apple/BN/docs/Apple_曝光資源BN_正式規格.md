# Apple 曝光資源 BN 正式規格

## 1. 文件範圍

本文件記錄 SBS `Apple/BN/` 目前六個正式版位、控制台操作、資料匯入、商品構圖與輸出契約。數值以目前 layout descriptor、共用 Renderer、Export config 及已驗收行為為準；對位圖只供 Viewer 校稿，不進正式輸出。

內部 ID 與顯示／輸出名稱分離。左側欄可依 Excel 勾選結果重新編號，但不改變內部 ID、資料欄位、Renderer 或輸出檔名。

## 2. 六個版位總表

| 顯示／輸出名稱 | 內部 ID | Canvas | 格式 | 大小限制 |
|---|---|---:|---|---:|
| 01_DD Card BN (APP) | `01-ddcard-bn` | 531×792 | JPG | 245 KB |
| 02_Mall HBN | `02-mall-hbn` | 1200×360 | JPG | 145 KB |
| 03_C2C POPUP BN | `04-pop-up` | 580×720 | PNG | 245 KB |
| 04_IG限動 | `05-ig` | 900×1600 | JPG | 450 KB |
| 05_SCBN(商城 Collection) | `05-scbn` | 1200×200 | JPG | 60 KB |
| 06_AR | `06-ar` | 100×100 | JPG | 不限 |

Descriptor 檔案位於 `Apple/BN/js/layout-01-ddcard-bn.js` 至 `layout-06-ar.js`。正式輸出契約位於 `Apple/BN/js/export-config.js`。

## 3. 版位規格

### 3.1 01_DD Card BN (APP)

- Canvas：531×792；背景由 style default `#0f3562` 填滿。
- Logo：`Apple/shared/assets/Apple 授權經銷商_黑.png`／`_白.png`，Canvas box `x=35,y=103,w=457,h=50`，contain、等比、置中。
- 文字：主標 `ShopeeNotoSans(content)-Medium`，40pt Photoshop／30pt Canvas，box `90,170,351,37`，上限 8；副標 Bold，60pt／45pt，box `43,221,445,57`，上限 7；小字 Medium，24pt／18pt，box `43,296,445,22`，上限 14。
- 商品區域：原始範圍 `x=37,y=339,w=456,h=315`，共用 760×527 構圖 contain 映射。有小字時維持原始範圍；無小字時以可用空間上緣 `278`、下緣 `675` 及原始高度 `315` 套用共用垂直置中公式，新範圍 Y=`319`，僅上移 `20px`，X／W／H 不變。
- CTA：固定「放心買 安心退」；box `145,675,240,44`，背景實際繪製 box `146,675,240,44`，radius 8；21.75pt Canvas、letter spacing 1.2、箭頭 11×18、gap 11、文字 X offset 2、箭頭 X offset 1。
- 對位圖：`Apple/BN/assets/對位/DD Card BN.png`。

### 3.2 02_Mall HBN

- Canvas：1200×360；背景 `#0f3562`。
- Logo：左側對齊於 box `x=640,y=76,w=490,h=50`，使用共用黑／白 PNG。
- 主標 Medium，40pt／30pt，box `640,130,490,39`，上限 8；副標 Bold，60pt／45pt，box `640,181,490,56`，上限 7；小字 1／2 Regular，24pt／18pt，box `640,255,490,22`、`640,284,490,22`，各上限 14。
- 商品原始區域：`x=162,y=76,w=340,h=235`；獨立縮放最大區域 `x=83,y=76,w=498,h=235`。
- CTA：固定「放心買 安心退」；box `938,290,240,44`，radius 8；21.75pt、letter spacing 1.2、箭頭 11×18、gap 11、文字 X offset 2、箭頭 X offset 1。
- 對位圖：`Apple/BN/assets/對位/HBN.png`。

### 3.3 03_C2C POPUP BN

- 內部 ID：`04-pop-up`；Canvas 580×720；透明畫布上繪製圓角卡片 `x=53,y=27,w=475,h=658`，radius 40，卡片外維持透明。
- Logo：box `90,105,400,50`，共用黑／白 PNG，等比置中。
- 主標 Medium，40pt／30pt，box `90,172,400,38`，上限 8；副標 Bold，55pt／41.25pt，box `90,223,400,52`，上限 7；小字 1／2 Medium，28pt／21pt，box `90,285,400,28`、`90,320,400,28`，各上限 14。
- 商品區域：原始範圍 `x=90,y=338,w=400,h=277`。目前實際生效的小字判斷僅使用 `small1`；有小字時維持原始範圍，無小字時以可用空間上緣 `275`、下緣 `640` 及原始高度 `277` 套用共用垂直置中公式，新範圍 Y=`319`，僅上移 `19px`，X／W／H 不變。`small2` 不納入本規則。
- CTA：固定「逛逛去」；box `177,640,226,60`，radius 30；31.5pt Canvas、letter spacing 1.75、箭頭 18×24、gap 16、文字 X offset 1、箭頭 X offset -0.75。
- 對位圖：`Apple/BN/assets/對位/C2C POP UP.png`。

### 3.4 04_IG限動

- 內部 ID：`05-ig`；Canvas 900×1600；JPG；背景 `#0f3562`。
- Logo：box `x=161,y=382,w=580,h=82`，共用黑／白 PNG，等比置中。
- IG 掛標：`Apple/BN/assets/IG掛標.png`，固定 900×162，位置 `x=0,y=119`，不隨 Logo mode 變色。
- 主標 Medium，70pt／52.5pt，box `175,487,550,65`，上限 8；副標 Bold，88pt／66pt，box `136,570,630,82`，上限 7；小字 Medium，40pt／30pt，box `136,670,630,37`，上限 14。
- 商品區域：原始範圍 `x=71,y=791,w=760,h=527`。有小字時維持原始範圍；無小字時以可用空間上緣 `652`、下緣 `1318` 及原始高度 `527` 套用共用垂直置中公式，新範圍 Y=`721.5`，僅上移 `69.5px`，X／W／H 不變；保留原始商品框底部至 Canvas 底部的 `282px` 留白。
- CTA：不適用；右側不顯示 CTA 控制。
- 對位圖：`Apple/BN/assets/對位/IG.png`。

### 3.5 05_SCBN(商城 Collection)

- 內部 ID：`05-scbn`；Canvas 1200×200；固定白底。
- 可變色背景圓角矩形：`x=28,y=46,w=1143,h=154`；radius top-left 30、top-right 30、bottom-left 0、bottom-right 0；預設 `#0f3562`。
- 廠商名稱：`ShopeeNotoSans(content)-Medium`，36pt／27pt，box `88,72,500,42`，上限 9；顏色獨立，預設 `#ffffff`。
- 案型文字：Bold，60pt／45pt，box `88,120,500,56`，上限 7；內容與顏色共用副標狀態。
- 商品區域：`x=669,y=56,w=194,h=134`；獨立縮放最大區域 `x=616,y=56,w=300,h=134`。
- CTA：固定「逛逛去」；box `941,95,184,61`，radius 30；27.75pt、letter spacing 0.75、箭頭 15×18、gap 7、文字 X offset 1、箭頭 X offset 0。
- 對位圖：`Apple/BN/assets/對位/SCBN.png`。

### 3.6 06_AR

- 內部 ID：`06-ar`；Canvas 100×100；JPG；背景預設 `#0f3562`。
- 不使用 Logo、商品圖片或 CTA。
- 第一行與第二行均為 `ShopeeNotoSans(content)-Medium`，混合字重規則為 Han Medium、其他字元 Bold；24pt／18pt；box 分別 `14,23.5,72,25`、`14,51.5,72,25`；各上限 3。
- 兩行文字內容獨立；顏色共用副標色。
- 對位圖：`Apple/BN/assets/對位/AR.png`。

## 4. 共用操作規格

### 4.1 控制台

右側區塊包含匯入、商品圖片（適用版位）、背景色、Logo、文字與顏色、CTA（適用版位）及底部下載／重設。文字區塊預設收合；商品圖片位於匯入區塊下方。中央 Preview 滾輪只在可見版位間切換，400ms 防連跳；Ctrl／Cmd＋滾輪保留瀏覽器縮放。

Excel 工單或 JSON 暫存檔成功匯入後，若目前 `visibleLayouts` 尚有未加入的正式版位，左側欄底部顯示「＋ 增加版位」。操作區固定於左側欄底部，版位清單獨立捲動；未匯入、Reset 後或全部六個正式版位已加入時，整個操作區隱藏且不保留空白。

「增加版位」使用共用 Add Placement Modal，僅列出尚未加入的版位，顯示名稱不含前置編號，支援 Checkbox 多選。未選擇時「確認新增」disabled；取消、ESC 或 backdrop 關閉不修改工作區。新增版位承接目前 Workspace 的共用設定，原有版位順序、位置、顯示編號及編輯狀態均保留；新增版位接續於清單底部，同批新增版位依正式 `LAYOUTS` 順序排列，確認後切換至該批第一個新增版位。

### 4.2 Logo、文字與 CTA

Logo Auto 使用共用亮度判斷，也可手動黑色／白色。主標、副標、小字依 descriptor 欄位共用顏色；SCBN 廠商名稱獨立。CTA 文案固定為 DDcard／Mall HBN「放心買 安心退」、POP UP／SCBN「逛逛去」；使用者只能調整 CTA 底色與字色，箭頭與文字同色。IG、AR 無 CTA。

### 4.3 商品構圖

共用構圖基準為 760×527、透明背景，最多 3 張原始圖片。每張圖片保存原始 Data URL 與獨立 Alpha Bounds、位置、scale、rotation、zIndex。支援 PNG、JPEG、WebP 及目前已接入的 TIFF 解碼；保留半透明像素，不破壞性裁切。商品可個別移動、縮放、旋轉及重疊，整組可移動／等比例縮放；不允許有效幾何越界。

#### 商品圖片 Alpha Bounds threshold 修正（2026-12-21）

商品圖片有效邊界由共用 `detectAlphaBounds()` 判定；現行有效像素條件為 Alpha `>= 2`，Alpha `0` 與 `1` 不納入邊界計算。新增及替換商品圖片沿用既有解碼流程取得新的 Alpha Bounds，再依既有智慧置入規則計算初始縮放、置中與選取框。這是 Alpha 邊界判定 Bug 修正，不是 UX 或商品圖片編輯器架構調整。

既有 Workspace 已保存的 `alphaBounds` 維持原樣，不重新計算、不進行資料遷移，也不修改 Workspace schema 或 version。恢復自動排列仍沿用目前 `item.alphaBounds`；原始 Data URL、RGBA 像素、透明度、無有效像素時的 `null` fallback，以及既有排列、操作與輸出規則均維持不變。

新增、替換、刪除、Reset、Confirm、Cancel、Undo／Redo、Command／Ctrl 快捷鍵與圖層排序均由 `product-composition-editor.js` 管理。排序只改變順序／zIndex，不改變商品變形資料。

#### 商品圖片編輯器 UI／UX Improvement（2026-12-21）

Apple-BN 與 Apple-OM 共用 `Apple/shared/js/product-composition-editor.js`。商品圖片編輯器已移除右上角 X 關閉按鈕，保留右下角「取消」與「確認」；原 X 與取消按鈕共用 `close(false)` 關閉邏輯，本次僅移除重複 UI 操作入口。Undo／Redo 沿用既有靠右排列，未額外調整版面。

取消、確認、draft、history stack、ESC、背景點擊及所有商品圖片編輯功能維持不變；本次不涉及 Architecture、Workspace schema、Renderer、商品圖片智慧置入規則或其他功能。實際 Code Diff 僅移除 X DOM 與 `.sbs-editor-close` CSS，共兩份檔案、兩行刪除。Code Diff Review、`node --check`、靜態 Regression assertions、`git diff --check` 與 Jamie Manual Validation（2026-12-21）均 PASS。Code Commit：`b47c47f272d8d48092003e8b8062c9353a0d636a`；message：`refactor(apple): remove redundant product editor close button`。

#### 商品圖片編輯器標題文案 UI Copy Improvement（2026-12-21）

Apple-BN 與 Apple-OM 共用商品圖片編輯器；左上角可見標題由「商品圖片編輯器」改為「商品圖片編輯」。本次僅修改 `Apple/shared/js/product-composition-editor.js` 的 `h2` 標題文字；`aria-label`、CSS、元件名稱、變數、函式及所有功能邏輯維持不變，不代表元件正式名稱變更。Code Diff Stat：1 file changed，1 insertion、1 deletion。Code Diff Review、`node --check`、`git diff --check` 與 Jamie Manual Validation（2026-12-21）均 PASS。Code Commit：`da57ab18b99863584b44d472cfc2a512863885d8`；message：`refactor(apple): simplify product editor title`；parent：`66ac01f95750fd8ca7d77acbeea25706965823bd`。

適用版位的商品範圍由共用 Renderer 依目前 `small1` 內容解析：空字串及僅包含空白均視為無小字，依「新 Y＝（可用空間上緣 Y＋可用空間下緣 Y－原始商品框高度）÷ 2」重新計算 Y；有小字時使用 descriptor 原始商品範圍。此規則適用 BN 01、BN 03、BN 04；僅改變 Y，X／W／H、商品構圖、智慧置入及其他版位行為不變。

### 4.4 Excel、JSON、Export

Excel、JSON 都採先驗證後提交；空白文字合法，超過上限拒絕，不截斷。Excel 不讀取商品欄位；商品由編輯器管理。JSON 內嵌商品原始圖片與構圖，匯入後仍可個別編輯。追加版位會保存於目前 `visibleLayouts` 及 Workspace JSON，重新匯入後保留追加順序。ZIP 只包含目前輸出範圍的正式圖片與一份完整 JSON，不包含 overlay 或 UI；追加版位沿用既有正式 layout ID、輸出檔名、格式、metadata 及壓縮規則。

### 4.5 禁用詞

禁用詞共用核心為 `SBS/js/banwords.js`，資料為 `SBS/assets/banwords.xlsx`。替換規則、排除規則、自訂提示、手動欄位、Excel、JSON 與下載前檢查均依根層 [`Architecture.md`](../../../docs/Architecture.md)；本文件不重複定義另一套規則。

## 5. 已確認限制與驗證狀態

- 六個版位已通過 Jamie 視覺及功能人工驗收。
- Add Placement 已完成並通過 Jamie BN／OM 第二輪人工驗收；BN 六個正式版位與 OM 九個正式版位的總數及未加入清單均由既有 `LAYOUTS` 提供，不寫死數量。
- 正式控制台 Port 4179；獨立 Viewer Port 4178。
- 對位 overlay 僅供人工校稿，不參與正式輸出。
- Apple - OM 九個 Renderer、控制台串聯、Excel、Workspace JSON 及完整專案 ZIP 已完成；OM 使用專屬 schema、輸出契約及 `Apple_OM_` 命名，不影響本 BN 規格。
- Excel／JSON／ZIP 的實際使用仍須維持既有 JSON version 2、輸出命名與容量契約。

BN／OM 共用 Export 策略由 `Apple/shared/js/export.js` 執行：容量依最終有效輸出檔案實際 bytes 判斷；正常圖片放在 ZIP 根目錄，有效但超過正式上限的圖片放入「需人工壓縮」資料夾，無超限圖片不建立空資料夾。Encoder／壓縮失敗時保留符合 BN 指定格式與尺寸的有效備援；無有效圖片時報錯。圖片有效性、容量狀態及 72 DPI metadata 寫入結果分開判斷，metadata failure 不等同容量超限；Workspace JSON 在有效圖片超限時仍保留。BN 正式版位、`Apple曝光資源_MMDD.zip`／`Apple曝光資源_MMDD.json` 命名、JSON version 2、尺寸、格式、容量限制及 UI／UX 維持不變。
