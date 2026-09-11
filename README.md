# Pet Commerce Link Hub

好厝邊寵物用品店專用導流頁（Link-in-bio），以單頁靜態網站整合品牌與分類連結，適合部署在 GitHub Pages。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-brightgreen)](https://goodneighborpet.github.io/pet-commerce-link-hub/)

線上預覽: <https://goodneighborpet.github.io/pet-commerce-link-hub/>

## 品牌指南前端網址

- 柏萊富：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/blackwood_buying_guide.html>
- 法米納：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/farmina-buying-guide.html>
- 活力零食：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/gootoe.html>
- 瑪恩吉：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/monge_buying_guide.html>
- 自然平衡：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/natural_balance_buying_guide.html>
- 耐吉斯：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/ngs_buying_guide.html>
- 瑞威：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/real_power_buying_guide.html>
- 法國皇家：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/royal_canin_buying_guide.html>
- 優格：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/toma_pro_buying_guide.html>
- 愛喜雅：<https://goodneighborpet.github.io/pet-commerce-link-hub/guides/brands/aixia_buying_guide.html>

## 專案特色

- 單頁靜態網站，無後端、無建置流程
- Bento Grid 卡片式版面，支援桌面/平板/手機
- 品牌卡 + 商品分類卡，集中導流到外部賣場
- 視覺風格以玻璃擬態與漸層卡片為主

## 目前內容

### 品牌卡

- Royal Canin
- Farmina
- TOMA-PRO（優格）
- CIAO
- Solution（耐吉斯）
- Natural Balance（自然平衡）

### 商品分類卡

- 貓乾糧
- 狗乾糧
- 貓濕糧
- 狗濕糧
- 零食專區
- 保健品

## Banner 設定與圖片尺寸

首頁 Banner 建議準備以下圖片：

- 桌面版（`> 1024 px`）：`1200 x 700 px`，必要
- 平板版（`769 - 1024 px`）：`1200 x 570 px`，選用；未提供時使用桌面版圖片
- 手機版（`<= 768 px`）：`750 x 420 px`

圖片請放在 `assets/images/banners/`。檔名、裁切安全區域、輪播與連結設定請參考 [Banner 圖片與設定說明](assets/images/banners/README.md)。

## 404 頁面

專案根目錄已包含 `404.html`。GitHub Pages 會自動在訪問不存在的路徑時顯示此頁面，無需額外設定。

## 專案結構

```text
pet-commerce-link-hub/
├── index.html
├── 404.html
├── README.md
├── assets/
│   ├── favicon.ico
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── config.js
│   │   └── main.js
│   └── images/
│       ├── banners/
│       │   ├── README.md
│       │   └── banner-*.(png|jpg)
│       ├── logos/
│       │   ├── royal-canin.png
│       │   ├── farmina.png
│       │   ├── toma-pro_logo.jpg
│       │   ├── solution_logo.jpg
│       │   └── natural-balance_logo.jpg
│       ├── brand/
│       └── icon/
└── .gitignore
```

## 快速開始

```bash
git clone https://github.com/goodneighborpet/pet-commerce-link-hub.git
cd pet-commerce-link-hub
```

直接用瀏覽器開啟 `index.html`，或使用 VS Code Live Server 預覽。

## Web Hub APP（PWA）

只有 `index.html` 提供 APP 安裝 CTA 與首次造訪提示。所有安裝使用同一份
`manifest.webmanifest`，啟動後進入 Web Hub 首頁；`guides/brands/` 沒有安裝 UI，
也沒有獨立 APP。APP 圖示由 `assets/images/brand/good_neighbor_pet_store_logo.png` 縮放產生。

- 首次進入約 1.6 秒後顯示安裝提示；手機版精簡內容、安裝方式預設收合，PC 版保留完整介紹與優惠。關閉後不再自動提醒，可點右下角「安裝 APP」重開。
- 視窗標示購物車與結帳使用 7-ELEVEN 賣貨便平台；頂部關閉鈕、先逛逛與 Escape 都可關閉。
- 支援原生安裝的瀏覽器需點擊按鈕才會出現系統確認；iPhone／iPad、APP 內建瀏覽器與其他瀏覽器顯示對應操作說明。
- 以獨立 APP 模式啟動時隱藏 CTA；目前瀏覽器收到安裝完成事件後也會隱藏。一般瀏覽器分頁無法在所有平台可靠辨識既有安裝。
- 首頁基本資源會預先快取；Service Worker 啟用後瀏覽過的指南與本機圖片可離線使用。未快取頁面顯示 `offline.html`。外部字型、賣場與下單需要連線。
- 首次提示記錄使用此站路徑專用的 localStorage；清除網站資料後會再提示。儲存被封鎖時只在當頁記住。

PWA 必須透過 HTTPS 或 `http://localhost`／`http://127.0.0.1` 測試，直接開啟 HTML 檔案不會啟用。
本機可執行 `python -m http.server 8000`，再開啟 `http://localhost:8000/`。
GitHub Pages 的 `/pet-commerce-link-hub/` 子路徑已使用相對網址支援。

每次發布修改後，請遞增 `sw.js` 的 `VERSION`（例如 `v1` → `v2`）。新版本先完成快取，
等舊版分頁與 APP 全部關閉後再啟用，避免混用資源；只清除此專案的舊快取。
連線時頁面與資源優先取用網路，因此一般重新整理也能取得最新內容。

驗收：用全新瀏覽器設定檔開啟首頁，確認首次提示、手機精簡版與 PC 完整版、購物連結、手動開啟／關閉、重訪、安裝與 APP 啟動首頁；
瀏覽指南後切換離線，確認首頁、已看指南及未快取頁面的離線提示。
另以實際 iPhone／Android 驗證加入主畫面流程。

`scripts/test-pwa.mjs` 提供無額外套件的 Chrome 自動驗證（Node.js 22+）；啟動方式見檔案開頭。
請使用獨立測試設定檔與本機網址，測試會清除此本機來源的網站資料。

## 常用調整項目

### 1) 修改品牌或分類連結

編輯 `index.html` 內對應卡片的 `href`:

```html
<a class="bento-card brand-card" href="https://example.com" target="_blank" rel="noopener noreferrer">
```

### 2) 更新品牌 Logo

1. 將圖片放到 `assets/images/logos/`
2. 在 `index.html` 對應卡片改 `<img src="...">`
3. 若圖片有留白邊，可在 `assets/css/style.css` 調整該品牌卡片的 logo wrapper / image 樣式

### 3) 調整卡片樣式

- 主要檔案: `assets/css/style.css`
- 品牌卡背景可搜尋: `.brand-card.<brand-name>`

### 4) 功能開關

編輯 `assets/js/config.js`:

```javascript
window.CONFIG = {
  banner: { enabled: true },
  scrollAnimation: { enabled: true },
  parallax: { enabled: false }
};
```

## 部署到 GitHub Pages

1. 推送到 `main` 分支
2. GitHub Repository -> `Settings` -> `Pages`
3. Source 選 `Deploy from a branch`，分支選 `main` / root

部署完成後網址:

`https://<username>.github.io/pet-commerce-link-hub/`

## 授權

MIT License
# pet-commerce-link-hub
