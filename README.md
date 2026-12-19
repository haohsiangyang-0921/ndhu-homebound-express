# 東華返鄉快車：台鐵餘票與搶票小幫手

國立東華大學期末專題。前端使用靜態網頁（GitHub Pages），後端使用 Cloudflare Worker 作為免費 Serverless Proxy，代理交通部 TDX 台鐵時刻表與即時餘票 API。

## 功能

- 台鐵即時班次與餘票查詢（TDX v3 API）
- 熱門返鄉路線快選：志學 ➔ 鳳山、鳳山 ➔ 志學、志學 ➔ 臺北、臺北 ➔ 志學、花蓮 ➔ 高雄
- 完整車站下拉選單（台鐵官網 243 站、官方 TDX StationID，依幹線分組）、起訖站互換、日期與時段／車種篩選
- 內建新手教學彈窗：第一次進入自動顯示，右上角「教學」按鈕可再次開啟
- 餘票狀態標籤：🟢 尚有餘票、🟡 座位緊張、🔴 已售完、⚪ 尚未開放訂票
- 一鍵下載 `.ics` 行程檔，可匯入 Google／Apple／Outlook 日曆
- 首頁右側台灣地圖會隨選取的起訖站即時標示位置與連線
- 28 天開賣日與二次釋票（開賣後第 2 天 09:00）計算機
- 一鍵複製搶票提醒文字
- 盯票清單（localStorage）：新增、狀態切換、備註、重查、刪除、重置範例、清空
- 三層備援：TDX 即時資料 → Worker 模擬資料（`isMock: true`）→ 前端內建展示資料
- 響應式版面（手機、平板、桌機）

## 檔案結構

```text
.
├── index.html      # 前端頁面
├── style.css       # 視覺樣式（深夜藍 #0F2C59 × 台鐵橘 #F97316）
├── script.js       # 前端邏輯（第一行 PROXY_API_URL 需填入 Worker 網址）
├── worker.js       # Cloudflare Worker：TDX Proxy／CORS／快取／備援
├── wrangler.toml   # 選用：Wrangler CLI 部署設定
└── README.md
```

## 快速本機預覽

直接在資料夾執行：

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

開啟 `http://127.0.0.1:8765/index.html`。

在尚未填入 Worker 網址前，前端會進入「前端展示模式」，使用內建展示班次與模擬餘票，所有互動仍可正常操作。

## 部署架構

```text
GitHub Pages（index.html / style.css / script.js）
        │  GET ?origin=6240&destination=4440&date=2026-12-18
        ▼
Cloudflare Worker（worker.js）
        │  環境變數：TDX_CLIENT_ID、TDX_CLIENT_SECRET
        │  取得 TDX OAuth Token、CORS、整合時刻表與餘票
        ▼
TDX 台鐵 API
```

前端不保存任何金鑰；TDX Client Secret 只放在 Cloudflare Worker 的環境變數。

---

## 待你完成的部署步驟

以下兩件事需要你的個人帳號驗證，無法由他人代辦：**申請 TDX 金鑰**、**部署 Cloudflare Worker**。GitHub Repo 與 GitHub Pages 已建立完成。

### 步驟 1：申請 TDX 金鑰（免費）

1. 前往 TDX 運輸資料流通服務網站：<https://tdx.transportdata.tw/>
2. 註冊帳號並登入會員專區。
3. 建立應用程式或取得金鑰，記下：
   - `Client ID`
   - `Client Secret`
4. 金鑰只會用於 Cloudflare Worker 環境變數，請勿上傳到 GitHub 或寫進前端檔案。

### 步驟 2：建立 Cloudflare Worker

1. 登入 Cloudflare Dashboard：<https://dash.cloudflare.com/>
2. 左側選單進入 **Workers & Pages** → **Create** → **Create Worker**。
3. Worker 名稱可填 `ndhu-tra-proxy`，按 **Deploy**。
4. 進入 Worker → **Edit code**，把編輯器內容全部刪除，貼上本專案的 `worker.js` 完整內容，再按 **Deploy**。
5. 回到 Worker 頁面 → **Settings** → **Variables and Secrets**，新增兩個變數：
   - `TDX_CLIENT_ID`：填入步驟 1 的 Client ID
   - `TDX_CLIENT_SECRET`：填入步驟 1 的 Client Secret（可選 Secret 類型）
6. 按 **Save and deploy** 讓變數生效。

> 也可以使用 Wrangler CLI 部署（需先安裝 Node.js）：
>
> ```powershell
> npx wrangler login
> npx wrangler deploy
> npx wrangler secret put TDX_CLIENT_ID
> npx wrangler secret put TDX_CLIENT_SECRET
> ```
>
> `wrangler.toml` 已設定 `name = "ndhu-tra-proxy"`、`main = "worker.js"`。

### 步驟 3：驗證 Worker

1. 健康檢查：
   ```text
   https://你的worker.workers.dev/health
   ```
   應看到 `"ok": true` 與 `"configured": true`。

2. 查詢測試（志學 ➔ 鳳山）：
   ```text
   https://你的worker.workers.dev/?origin=6240&destination=4440&date=2026-12-18
   ```
   成功時應看到：
   - `"ok": true`
   - `"source": "tdx"`
   - `"isMock": false`
   - `"trains"` 陣列包含班次、時刻、車種與 `seatStatus`

   若 TDX 暫時無回應或金鑰未設定，Worker 仍會回傳 HTTP 200 與 `"isMock": true` 的備援模擬資料，並在 `warning`、`mockReason` 說明原因，確保 Demo 不中斷。

### 步驟 4：把 Worker 網址填入前端

打開 `script.js`，把第一行改成你的 Worker 網址（結尾不用加斜線）：

```js
const PROXY_API_URL = "https://你的worker.workers.dev";
```

存檔後提交並推送到 GitHub：

```powershell
git add script.js
git commit -m "config: set Cloudflare Worker proxy URL"
git push
```

GitHub Pages 會自動重新部署，約 1–2 分鐘後生效。

> 若更新了 `style.css` 或 `script.js` 卻看到舊畫面，請把 `index.html` 裡的 `style.css?v=1`、`script.js?v=1` 改成 `?v=2` 以清除瀏覽器快取。

---

## Worker API 說明

| 用途 | 路徑與參數 |
|---|---|
| 首頁說明／健康檢查 | `/`（無參數）、`/health` |
| 全時段班次＋餘票 | `/?origin=6240&destination=4440&date=2026-12-18` |
| 強制重新查詢（略過快取） | 上述網址加 `&refresh=1` |
| 單一班次餘票重查 | `/?origin=6240&destination=4440&date=2026-12-18&trainNo=308&refresh=1` |
| 強制使用模擬資料 | 上述網址加 `&mock=1` |

參數也可使用 `from`／`to` 代替 `origin`／`destination`。日期格式為 `YYYY-MM-DD`。

### 使用的 TDX v3 端點

- 時刻表：`/v3/Rail/TRA/DailyTrainTimetable/OD/{origin}/to/{destination}/{date}`
- 餘票：`/v3/Rail/TRA/AvailableSeatStatus/TrainDate/{date}/OD/{origin}/to/{destination}/DepartureTime/0000/to/2359`
- 單車次餘票：`/v3/Rail/TRA/AvailableSeatStatus/TrainDate/{date}/TrainNo/{trainNo}/OD/{origin}/to/{destination}`
- OAuth Token：`https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token`

### 餘票狀態代碼

| TDX 代碼 | 前端顯示 |
|---|---|
| `O` | 🟢 尚有餘票 |
| `L` | 🟡 座位緊張 |
| `X` | 🔴 已售完（建議盯票撿漏） |
| 尚未開放 | ⚪ 尚未開放訂票 |

## 車站代碼更正

本專案使用台鐵官方 TDX StationID，特別注意：

- **志學是 `6240`**（`7150` 是冬山）
- **鳳山是 `4440`**（`4410` 是民族）
- 花蓮 `7000`、臺北 `1000`、高雄 `4400`

## 常見問題

**Q：畫面一直顯示「前端展示模式」？**
A：`script.js` 第一行的 `PROXY_API_URL` 還是 placeholder，或 Worker 網址打錯。請確認已填入 `https://你的worker.workers.dev` 並重新推送。

**Q：Worker 回傳 `isMock: true`？**
A：到 Cloudflare Worker 的 Variables and Secrets 確認 `TDX_CLIENT_ID`、`TDX_CLIENT_SECRET` 已設定且重新 Deploy；TDX 額度用完或暫時無回應時也會自動退回模擬資料。

**Q：「重新整理餘票」沒有更新？**
A：Worker 全量查詢有 60 秒記憶體快取；卡片重查會帶 `refresh=1` 直接向 TDX 查詢。TDX 官方資料本身更新也需要時間。

**Q：GitHub Pages 顯示 404？**
A：等待 1–2 分鐘讓 Pages 建置完成；確認 Repo → Settings → Pages 的 Source 為 `main` 分支、根目錄 `/`。

**Q：TDX 免費額度夠嗎？**
A：期末 Demo 足夠。Worker 已做 Token 快取與查詢結果快取以降低呼叫次數。
