/**
 * ============================================================================
 *  東華返鄉快車｜Cloudflare Worker × TDX 台鐵即時餘票代理
 * ============================================================================
 *
 *  功能：
 *    1. 在伺服器端使用 TDX_CLIENT_ID / TDX_CLIENT_SECRET 取得 OAuth Token，
 *       金鑰不會出現在 GitHub Pages 前端。
 *    2. 查詢「台鐵指定起訖站當日時刻表（DailyTrainTimetable/OD）」。
 *    3. 查詢「台鐵即時餘票狀態（AvailableSeatStatus）」。
 *    4. 將時刻表與餘票依車次整合成一份 JSON 回傳前端。
 *    5. TDX 沒設定、逾時、額度用完或任何異常時，自動回傳備援模擬資料，
 *       並標註 isMock: true，確保期末 Demo 畫面永遠有資料。
 *
 *  部署方式（Cloudflare Dashboard，免費方案即可）：
 *    1. 登入 Cloudflare → Workers & Pages → Create → Create Worker。
 *    2. 將本檔內容貼入編輯器，點擊 Deploy。
 *    3. 進入 Worker → Settings → Variables and Secrets，新增：
 *         TDX_CLIENT_ID      = 你的 TDX Client Id
 *         TDX_CLIENT_SECRET  = 你的 TDX Client Secret（建議設為 Secret）
 *    4. 複製 Worker 網址（例如 https://ndhu-tra-proxy.xxx.workers.dev），
 *       填入 script.js 最上方的 PROXY_API_URL。
 *
 *  測試網址：
 *    https://你的-worker.workers.dev/?origin=6240&destination=4440&date=2026-12-18
 *    https://你的-worker.workers.dev/health
 *
 *  注意：台鐵官方車站代碼請以 TDX / 台鐵官網為準：
 *    志學 6240、花蓮 7000、臺北 1000、高雄 4400、鳳山 4440。
 * ============================================================================
 */

const TDX_AUTH_URL =
  "https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token";
const TDX_API_BASE = "https://tdx.transportdata.tw/api/basic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
  "Access-Control-Max-Age": "86400",
  "Access-Control-Expose-Headers": "X-Data-Source, X-Mock-Reason, X-Response-Time",
};

const JSON_HEADERS = {
  ...CORS_HEADERS,
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

/* ============================================================================
 * 車站名稱對照（台鐵官網完整站名表，與前端選單一致）
 * ==========================================================================*/
const STATION_NAMES = {
  "0900": "基隆",
  "0910": "三坑",
  "0920": "八堵",
  "0930": "七堵",
  "0940": "百福",
  "0950": "五堵",
  "0960": "汐止",
  "0970": "汐科",
  "0980": "南港",
  "0990": "松山",
  "1000": "臺北",
  "1010": "萬華",
  "1020": "板橋",
  "1030": "浮洲",
  "1040": "樹林",
  "1050": "南樹林",
  "1060": "山佳",
  "1070": "鶯歌",
  "1075": "鳳鳴",
  "1080": "桃園",
  "1090": "內壢",
  "1100": "中壢",
  "1105": "平鎮",
  "1110": "埔心",
  "1120": "楊梅",
  "1130": "富岡",
  "1140": "新富",
  "1150": "北湖",
  "1160": "湖口",
  "1170": "新豐",
  "1180": "竹北",
  "1190": "北新竹",
  "1210": "新竹",
  "1220": "三姓橋",
  "1230": "香山",
  "1240": "崎頂",
  "1250": "竹南",
  "3140": "造橋",
  "3150": "豐富",
  "3160": "苗栗",
  "3170": "南勢",
  "3180": "銅鑼",
  "3190": "三義",
  "3210": "泰安",
  "3220": "后里",
  "3230": "豐原",
  "3240": "栗林",
  "3250": "潭子",
  "3260": "頭家厝",
  "3270": "松竹",
  "3280": "太原",
  "3290": "精武",
  "3300": "臺中",
  "3310": "五權",
  "3320": "大慶",
  "3330": "烏日",
  "3340": "新烏日",
  "3350": "成功",
  "3360": "彰化",
  "3370": "花壇",
  "3380": "大村",
  "3390": "員林",
  "3400": "永靖",
  "3410": "社頭",
  "3420": "田中",
  "3430": "二水",
  "3450": "林內",
  "3460": "石榴",
  "3470": "斗六",
  "3480": "斗南",
  "3490": "石龜",
  "4050": "大林",
  "4060": "民雄",
  "4070": "嘉北",
  "4080": "嘉義",
  "4090": "水上",
  "4100": "南靖",
  "4110": "後壁",
  "4120": "新營",
  "4130": "柳營",
  "4140": "林鳳營",
  "4150": "隆田",
  "4160": "拔林",
  "4170": "善化",
  "4180": "南科",
  "4190": "新市",
  "4200": "永康",
  "4210": "大橋",
  "4220": "臺南",
  "4230": "林森",
  "4240": "南臺南",
  "4250": "保安",
  "4260": "仁德",
  "4270": "中洲",
  "4290": "大湖",
  "4300": "路竹",
  "4310": "岡山",
  "4320": "橋頭",
  "4330": "楠梓",
  "4340": "新左營",
  "4350": "左營",
  "4360": "內惟",
  "4370": "美術館",
  "4380": "鼓山",
  "4390": "三塊厝",
  "4400": "高雄",
  "4410": "民族",
  "4420": "科工館",
  "4430": "正義",
  "4440": "鳳山",
  "4450": "後庄",
  "4460": "九曲堂",
  "4470": "六塊厝",
  "5000": "屏東",
  "2110": "談文",
  "2120": "大山",
  "2130": "後龍",
  "2140": "龍港",
  "2150": "白沙屯",
  "2160": "新埔",
  "2170": "通霄",
  "2180": "苑裡",
  "2190": "日南",
  "2200": "大甲",
  "2210": "臺中港",
  "2220": "清水",
  "2230": "沙鹿",
  "2240": "龍井",
  "2250": "大肚",
  "2260": "追分",
  "7390": "暖暖",
  "7380": "四腳亭",
  "7360": "瑞芳",
  "7350": "猴硐",
  "7330": "三貂嶺",
  "7320": "牡丹",
  "7310": "雙溪",
  "7300": "貢寮",
  "7290": "福隆",
  "7280": "石城",
  "7270": "大里",
  "7260": "大溪",
  "7250": "龜山",
  "7240": "外澳",
  "7230": "頭城",
  "7220": "頂埔",
  "7210": "礁溪",
  "7200": "四城",
  "7190": "宜蘭",
  "7180": "二結",
  "7170": "中里",
  "7160": "羅東",
  "7150": "冬山",
  "7140": "新馬",
  "7130": "蘇澳新站",
  "7120": "蘇澳",
  "7110": "永樂",
  "7100": "東澳",
  "7090": "南澳",
  "7080": "武塔",
  "7070": "漢本",
  "7060": "和平",
  "7050": "和仁",
  "7040": "崇德",
  "7030": "新城",
  "7020": "景美",
  "7010": "北埔",
  "7000": "花蓮",
  "6250": "吉安",
  "6240": "志學",
  "6230": "平和",
  "6220": "壽豐",
  "6210": "豐田",
  "6200": "林榮新光",
  "6190": "南平",
  "6180": "鳳林",
  "6170": "萬榮",
  "6160": "光復",
  "6150": "大富",
  "6140": "富源",
  "6130": "瑞穗",
  "6120": "三民",
  "6110": "玉里",
  "6100": "東里",
  "6090": "東竹",
  "6080": "富里",
  "6070": "池上",
  "6060": "海端",
  "6050": "關山",
  "6040": "瑞和",
  "6030": "瑞源",
  "6020": "鹿野",
  "6010": "山里",
  "6000": "臺東",
  "5010": "歸來",
  "5020": "麟洛",
  "5030": "西勢",
  "5040": "竹田",
  "5050": "潮州",
  "5060": "崁頂",
  "5070": "南州",
  "5080": "鎮安",
  "5090": "林邊",
  "5100": "佳冬",
  "5110": "東海",
  "5120": "枋寮",
  "5130": "加祿",
  "5140": "內獅",
  "5160": "枋山",
  "5190": "大武",
  "5200": "瀧溪",
  "5210": "金崙",
  "5220": "太麻里",
  "5230": "知本",
  "5240": "康樂",
  "7331": "大華",
  "7332": "十分",
  "7333": "望古",
  "7334": "嶺腳",
  "7335": "平溪",
  "7336": "菁桐",
  "1191": "千甲",
  "1192": "新莊",
  "1193": "竹中",
  "1201": "上員",
  "1202": "榮華",
  "1203": "竹東",
  "1204": "橫山",
  "1205": "九讚頭",
  "1206": "合興",
  "1207": "富貴",
  "1208": "內灣",
  "3431": "源泉",
  "3432": "濁水",
  "3433": "龍泉",
  "3434": "集集",
  "3435": "水里",
  "3436": "車埕",
  "4271": "長榮大學",
  "4272": "沙崙",
  "1194": "六家",
  "7361": "海科館",
  "7362": "八斗子",
};

/* ============================================================================
 * 模擬時刻表：只作為 TDX 異常時的備援，資料標註 isMock: true
 * ==========================================================================*/
const MOCK_SCHEDULES = {
  "6240-4440": [
    { trainNo: "308", trainType: "新自強 EMU3000", dep: "08:12", arr: "12:48", via: "經南迴線" },
    { trainNo: "318", trainType: "一般自強", dep: "11:24", arr: "16:35", via: "經南迴線" },
    { trainNo: "324", trainType: "新自強 EMU3000", dep: "14:06", arr: "18:38", via: "經南迴線" },
    { trainNo: "332", trainType: "新自強 EMU3000", dep: "17:18", arr: "21:50", via: "經南迴線" },
    { trainNo: "708", trainType: "莒光號", dep: "19:05", arr: "00:42", via: "經南迴線" },
  ],
  "4440-6240": [
    { trainNo: "303", trainType: "新自強 EMU3000", dep: "07:20", arr: "11:54", via: "經南迴線" },
    { trainNo: "313", trainType: "一般自強", dep: "10:42", arr: "15:52", via: "經南迴線" },
    { trainNo: "323", trainType: "新自強 EMU3000", dep: "14:15", arr: "18:49", via: "經南迴線" },
    { trainNo: "327", trainType: "新自強 EMU3000", dep: "16:50", arr: "21:26", via: "經南迴線" },
  ],
  "6240-1000": [
    { trainNo: "411", trainType: "新自強 EMU3000", dep: "07:45", arr: "10:32", via: "經北迴線" },
    { trainNo: "421", trainType: "普悠瑪", dep: "10:55", arr: "13:34", via: "經北迴線" },
    { trainNo: "431", trainType: "太魯閣", dep: "13:48", arr: "16:28", via: "經北迴線" },
    { trainNo: "439", trainType: "普悠瑪", dep: "16:40", arr: "19:18", via: "經北迴線" },
    { trainNo: "445", trainType: "新自強 EMU3000", dep: "19:22", arr: "22:08", via: "經北迴線" },
    { trainNo: "251", trainType: "一般自強", dep: "20:30", arr: "23:45", via: "經北迴線" },
  ],
  "1000-6240": [
    { trainNo: "408", trainType: "太魯閣", dep: "07:40", arr: "10:19", via: "經北迴線" },
    { trainNo: "418", trainType: "新自強 EMU3000", dep: "10:15", arr: "13:02", via: "經北迴線" },
    { trainNo: "426", trainType: "普悠瑪", dep: "13:20", arr: "15:58", via: "經北迴線" },
    { trainNo: "438", trainType: "新自強 EMU3000", dep: "17:50", arr: "20:36", via: "經北迴線" },
    { trainNo: "448", trainType: "普悠瑪", dep: "19:55", arr: "22:34", via: "經北迴線" },
  ],
  "7000-4400": [
    { trainNo: "306", trainType: "新自強 EMU3000", dep: "07:10", arr: "12:02", via: "經南迴線" },
    { trainNo: "318", trainType: "一般自強", dep: "11:08", arr: "16:48", via: "經南迴線" },
    { trainNo: "324", trainType: "新自強 EMU3000", dep: "13:50", arr: "18:50", via: "經南迴線" },
    { trainNo: "332", trainType: "新自強 EMU3000", dep: "17:02", arr: "22:02", via: "經南迴線" },
    { trainNo: "372", trainType: "莒光號", dep: "18:35", arr: "00:25", via: "經南迴線" },
  ],
  "4400-7000": [
    { trainNo: "303", trainType: "新自強 EMU3000", dep: "07:08", arr: "12:08", via: "經南迴線" },
    { trainNo: "313", trainType: "一般自強", dep: "10:30", arr: "16:08", via: "經南迴線" },
    { trainNo: "323", trainType: "新自強 EMU3000", dep: "14:02", arr: "19:03", via: "經南迴線" },
    { trainNo: "327", trainType: "新自強 EMU3000", dep: "16:38", arr: "21:40", via: "經南迴線" },
  ],
  "7000-1000": [
    { trainNo: "411", trainType: "新自強 EMU3000", dep: "07:45", arr: "10:20", via: "經北迴線" },
    { trainNo: "421", trainType: "普悠瑪", dep: "10:55", arr: "13:30", via: "經北迴線" },
    { trainNo: "431", trainType: "太魯閣", dep: "13:48", arr: "16:20", via: "經北迴線" },
    { trainNo: "439", trainType: "普悠瑪", dep: "16:40", arr: "19:10", via: "經北迴線" },
    { trainNo: "445", trainType: "新自強 EMU3000", dep: "19:22", arr: "21:55", via: "經北迴線" },
  ],
  "1000-7000": [
    { trainNo: "408", trainType: "太魯閣", dep: "07:40", arr: "10:05", via: "經北迴線" },
    { trainNo: "426", trainType: "普悠瑪", dep: "13:20", arr: "15:50", via: "經北迴線" },
    { trainNo: "438", trainType: "新自強 EMU3000", dep: "17:50", arr: "20:20", via: "經北迴線" },
    { trainNo: "448", trainType: "普悠瑪", dep: "19:55", arr: "22:25", via: "經北迴線" },
  ],
  "1000-4400": [
    { trainNo: "110", trainType: "新自強 EMU3000", dep: "06:30", arr: "10:30", via: "經西部幹線" },
    { trainNo: "116", trainType: "一般自強", dep: "09:00", arr: "13:30", via: "經西部幹線" },
    { trainNo: "120", trainType: "新自強 EMU3000", dep: "12:00", arr: "16:00", via: "經西部幹線" },
    { trainNo: "124", trainType: "一般自強", dep: "15:30", arr: "20:00", via: "經西部幹線" },
    { trainNo: "132", trainType: "新自強 EMU3000", dep: "18:00", arr: "22:00", via: "經西部幹線" },
  ],
  "4400-1000": [
    { trainNo: "111", trainType: "新自強 EMU3000", dep: "06:30", arr: "10:30", via: "經西部幹線" },
    { trainNo: "117", trainType: "一般自強", dep: "09:00", arr: "13:30", via: "經西部幹線" },
    { trainNo: "121", trainType: "新自強 EMU3000", dep: "12:00", arr: "16:00", via: "經西部幹線" },
    { trainNo: "125", trainType: "一般自強", dep: "15:30", arr: "20:00", via: "經西部幹線" },
    { trainNo: "133", trainType: "新自強 EMU3000", dep: "18:00", arr: "22:00", via: "經西部幹線" },
  ],
};

/* 讓示範路線一定有「有票／緊張／售完」三種狀態，Demo 更有戲劇效果 */
const MOCK_SEAT_OVERRIDES = {
  "6240-4440": { "308": "O", "318": "L", "324": "X", "332": "X", "708": "O" },
  "4440-6240": { "303": "O", "313": "L", "323": "X", "327": "X" },
  "6240-1000": { "411": "O", "421": "L", "431": "O", "439": "X", "445": "L", "251": "X" },
  "1000-6240": { "408": "O", "418": "L", "426": "X", "438": "O", "448": "X" },
  "7000-4400": { "306": "O", "318": "L", "324": "X", "332": "X", "372": "O" },
  "4400-7000": { "303": "O", "313": "L", "323": "X", "327": "X" },
};

/* ============================================================================
 * 全域 Token 與記憶體快取（Cloudflare Worker isolate 內有效）
 * ==========================================================================*/
let tokenCache = { token: "", expiresAt: 0 };
const memoryCache = new Map();

/* ============================================================================
 * 基本工具
 * ==========================================================================*/
function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

function errorResponse(status, message, extra = {}) {
  return jsonResponse({ ok: false, error: message, ...extra }, status);
}

function cacheGet(key) {
  const item = memoryCache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return item.value;
}

function cacheSet(key, value, ttlMs) {
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlMs });
  if (memoryCache.size > 120) {
    const now = Date.now();
    for (const [k, v] of memoryCache) {
      if (now > v.expiresAt) memoryCache.delete(k);
    }
    // 若還是太多，刪除最早加入的幾筆
    while (memoryCache.size > 100) {
      memoryCache.delete(memoryCache.keys().next().value);
    }
  }
}

function hashString(input) {
  let hash = 2166136261;
  const text = String(input);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function normalizeTime(value) {
  const text = String(value || "").trim();
  const match = text.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  // TDX 跨日班次可能回傳 24:xx，換算成 00:xx，前端會以「+1」標示。
  const hour = String(Number(match[1]) % 24).padStart(2, "0");
  return `${hour}:${match[2]}`;
}

function timeToMinutes(time) {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

function minutesToDuration(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours <= 0) return `${mins}分鐘`;
  return `${hours}小時${String(mins).padStart(2, "0")}分`;
}

function seatStatusToText(status) {
  switch (String(status || "").toUpperCase()) {
    case "O":
      return "🟢 尚有餘票";
    case "L":
      return "🟡 座位緊張";
    case "X":
      return "🔴 已售完（建議盯票撿漏）";
    default:
      return "⚪ 尚未開放訂票";
  }
}

function normalizeSeatStatus(value) {
  const status = String(value || "").toUpperCase();
  return status === "O" || status === "L" || status === "X" ? status : null;
}

/* ============================================================================
 * 日期規則：台鐵乘車日前 28 天 00:00 開賣；週五多開放當週六、日
 * ==========================================================================*/
function utcDateFromString(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function dateStringFromUtc(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysToDateString(dateString, days) {
  const date = utcDateFromString(dateString);
  date.setUTCDate(date.getUTCDate() + days);
  return dateStringFromUtc(date);
}

function dayOfWeek(dateString) {
  return utcDateFromString(dateString).getUTCDay();
}

function taiwanTodayString() {
  // Cloudflare Worker 以 UTC 運行；+8 小時後取 UTC 欄位即為台灣日期
  const now = new Date();
  const taiwanNow = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  return dateStringFromUtc(taiwanNow);
}

function getFirstOpenDate(dateString) {
  const dow = dayOfWeek(dateString);
  let baseDate = dateString;
  if (dow === 6) baseDate = addDaysToDateString(dateString, -1); // 週六與週五同組
  if (dow === 0) baseDate = addDaysToDateString(dateString, -2); // 週日與週五同組
  return addDaysToDateString(baseDate, -28);
}

function isPastDate(dateString, today = taiwanTodayString()) {
  return dateString < today;
}

function isBookingOpen(dateString, today = taiwanTodayString()) {
  if (isPastDate(dateString, today)) return false;
  return today >= getFirstOpenDate(dateString);
}

/* ============================================================================
 * 車種、經由路線
 * ==========================================================================*/
function getTrainTypeName(trainInfo) {
  return (
    trainInfo?.TrainTypeName?.Zh_tw ||
    trainInfo?.TrainTypeName?.En ||
    trainInfo?.TrainTypeName ||
    ""
  );
}

function normalizeTrainType(name, code) {
  const text = String(name || "");
  const codeText = String(code || "");

  if (/普悠瑪/.test(text)) return { type: "普悠瑪", group: "new-tze-chiang", reserved: true };
  if (/太魯閣/.test(text)) return { type: "太魯閣", group: "new-tze-chiang", reserved: true };
  if (/3000|EMU3000/i.test(text)) {
    return { type: "新自強 EMU3000", group: "new-tze-chiang", reserved: true };
  }
  if (/自強/.test(text)) return { type: "一般自強", group: "tze-chiang", reserved: true };
  if (/莒光/.test(text)) return { type: "莒光號", group: "chu-kuang", reserved: true };
  if (/區間快/.test(text)) return { type: "區間快", group: "local", reserved: false };
  if (/區間/.test(text)) return { type: "區間車", group: "local", reserved: false };
  if (/復興/.test(text)) return { type: "復興號", group: "local", reserved: false };

  switch (codeText) {
    case "1":
      return { type: "太魯閣", group: "new-tze-chiang", reserved: true };
    case "2":
      return { type: "普悠瑪", group: "new-tze-chiang", reserved: true };
    case "3":
      return { type: "一般自強", group: "tze-chiang", reserved: true };
    case "4":
      return { type: "莒光號", group: "chu-kuang", reserved: true };
    case "5":
      return { type: "復興號", group: "local", reserved: false };
    case "6":
    case "7":
      return { type: "區間車", group: "local", reserved: false };
    case "10":
      return { type: "區間快", group: "local", reserved: false };
    case "11":
      return { type: "新自強 EMU3000", group: "new-tze-chiang", reserved: true };
    default:
      return { type: text || "其他列車", group: "other", reserved: false };
  }
}

function isEastStation(id) {
  const value = Number(id);
  return value >= 6000 && value <= 7390;
}

function isSouthStation(id) {
  const value = Number(id);
  return value >= 4000 && value <= 5230;
}

function isNorthStation(id) {
  const value = Number(id);
  return value >= 900 && value <= 1250;
}

function getViaText(trainInfo, origin, destination) {
  const tripLine = Number(trainInfo?.TripLine);
  if (tripLine === 1) return "經山線";
  if (tripLine === 2) return "經海線";
  if (tripLine === 3) return "經成追線";
  if (tripLine === 4) return "經南迴線";

  const east = isEastStation(origin) || isEastStation(destination);
  const south = isSouthStation(origin) || isSouthStation(destination);
  const north = isNorthStation(origin) || isNorthStation(destination);

  if (isEastStation(origin) && isEastStation(destination)) return "經東部幹線";
  if (east && south) return "經南迴線";
  if (east && north) return "經北迴線";
  if (north && south) return "經西部幹線";
  return "直達";
}

/* ============================================================================
 * HTTP 工具：Token、TDX 請求、逾時控制
 * ==========================================================================*/
async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (_) {
        data = null;
      }
    }

    if (!response.ok) {
      const upstreamMessage =
        data?.message ||
        data?.error_description ||
        data?.error ||
        (text ? text.slice(0, 180) : "") ||
        `HTTP ${response.status}`;
      const error = new Error(`TDX HTTP ${response.status}：${upstreamMessage}`);
      error.status = response.status;
      error.body = data;
      throw error;
    }

    if (data === null) throw new Error("TDX 回傳非 JSON 格式");
    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeoutError = new Error(`TDX 請求逾時（${timeoutMs} ms）`);
      timeoutError.status = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function getAccessToken(env) {
  const now = Date.now();
  if (tokenCache.token && now < tokenCache.expiresAt) return tokenCache.token;

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: String(env.TDX_CLIENT_ID || ""),
    client_secret: String(env.TDX_CLIENT_SECRET || ""),
  });

  const data = await fetchJsonWithTimeout(
    TDX_AUTH_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: body.toString(),
    },
    12000
  );

  const token = data?.access_token;
  if (!token) throw new Error("TDX 未回傳 access_token");

  const expiresIn = Number(data.expires_in) || 3600;
  tokenCache = {
    token,
    expiresAt: now + Math.max(60, expiresIn - 300) * 1000,
  };
  return token;
}

async function fetchTdxJson(path, token, env, timeoutMs = 15000) {
  const doFetch = (accessToken) =>
    fetchJsonWithTimeout(
      `${TDX_API_BASE}${path}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      },
      timeoutMs
    );

  try {
    return await doFetch(token);
  } catch (error) {
    if (error.status === 401) {
      tokenCache = { token: "", expiresAt: 0 };
      const freshToken = await getAccessToken(env);
      return doFetch(freshToken);
    }
    throw error;
  }
}

/* ============================================================================
 * TDX 路徑
 * ==========================================================================*/
function buildTimetablePath(origin, destination, date) {
  return `/v3/Rail/TRA/DailyTrainTimetable/OD/${origin}/to/${destination}/${date}?$format=JSON&$top=1000`;
}

// TDX 餘票 API 限制：單次 DepartureTime 區段不可超過 8 小時。
// 因此拆成三個 7 小時 59 分的區段，完整覆蓋 00:00–23:59。
const SEAT_TIME_WINDOWS = [
  { from: "0000", to: "0759" },
  { from: "0800", to: "1559" },
  { from: "1600", to: "2359" },
];

function buildSeatPath(origin, destination, date, from = "0000", to = "0759") {
  return `/v3/Rail/TRA/AvailableSeatStatus/TrainDate/${date}/OD/${origin}/to/${destination}/DepartureTime/${from}/to/${to}?$format=JSON&$top=1000`;
}

function buildSingleTrainSeatPath(origin, destination, date, trainNo) {
  return `/v3/Rail/TRA/AvailableSeatStatus/TrainDate/${date}/TrainNo/${encodeURIComponent(
    trainNo
  )}/OD/${origin}/to/${destination}?$format=JSON`;
}

async function fetchSeatStatusesAllDay(origin, destination, date, token, env) {
  const results = await Promise.allSettled(
    SEAT_TIME_WINDOWS.map((window) =>
      fetchTdxJson(
        buildSeatPath(origin, destination, date, window.from, window.to),
        token,
        env,
        18000
      )
    )
  );

  const seatMap = new Map();
  let succeeded = 0;
  let firstError = null;
  let updateTime = "";

  for (const result of results) {
    if (result.status !== "fulfilled") {
      if (!firstError) firstError = result.reason;
      continue;
    }
    succeeded += 1;
    const payload = result.value;
    if (payload?.UpdateTime && String(payload.UpdateTime) > updateTime) {
      updateTime = payload.UpdateTime;
    }
    for (const [trainNo, record] of parseSeatStatuses(payload)) {
      seatMap.set(trainNo, record);
    }
  }

  if (succeeded === 0) {
    throw firstError || new Error("TDX 餘票查詢失敗");
  }

  return {
    seatMap,
    updateTime,
    totalWindows: SEAT_TIME_WINDOWS.length,
    succeededWindows: succeeded,
  };
}

/* ============================================================================
 * 解析 TDX 時刻表
 * ==========================================================================*/
function parseTimetable(payload, origin, destination) {
  const list =
    payload?.TrainTimetables || payload?.TrainTimetable || payload?.Items || [];
  if (!Array.isArray(list)) return [];

  const trains = [];

  for (const item of list) {
    const info = item?.TrainInfo || {};
    if (Number(info.SuspendedFlag) === 1) continue;

    const stopTimes = Array.isArray(item?.StopTimes) ? item.StopTimes : [];
    const originIndex = stopTimes.findIndex(
      (stop) => String(stop.StationID) === String(origin)
    );
    if (originIndex < 0) continue;

    let destinationIndex = -1;
    for (let i = originIndex + 1; i < stopTimes.length; i += 1) {
      if (String(stopTimes[i].StationID) === String(destination)) {
        destinationIndex = i;
        break;
      }
    }
    if (destinationIndex < 0) continue;

    const originStop = stopTimes[originIndex];
    const destinationStop = stopTimes[destinationIndex];
    const dep = normalizeTime(originStop.DepartureTime || originStop.ArrivalTime);
    const arr = normalizeTime(destinationStop.ArrivalTime || destinationStop.DepartureTime);
    if (!dep || !arr) continue;

    const depMinutes = timeToMinutes(dep);
    let arrMinutes = timeToMinutes(arr);
    let arrNextDay = false;
    if (arrMinutes < depMinutes) {
      arrMinutes += 24 * 60;
      arrNextDay = true;
    }

    const trainNo = String(info.TrainNo || "").trim();
    if (!trainNo) continue;

    const typeInfo = normalizeTrainType(getTrainTypeName(info), info.TrainTypeCode);

    trains.push({
      trainNo,
      trainType: typeInfo.type,
      group: typeInfo.group,
      isReserved: typeInfo.reserved,
      trainTypeCode: String(info.TrainTypeCode || ""),
      dep,
      arr,
      arrNextDay,
      duration: minutesToDuration(arrMinutes - depMinutes),
      durationMinutes: arrMinutes - depMinutes,
      via: getViaText(info, origin, destination),
      startingStation: info.StartingStationName?.Zh_tw || STATION_NAMES[origin] || origin,
      endingStation: info.EndingStationName?.Zh_tw || STATION_NAMES[destination] || destination,
      note: info.Note || "",
      seatStatus: null,
      seatStatusText: "⚪ 尚未開放訂票",
      price: null,
      seatUpdatedAt: "",
      isMock: false,
      seatIsMock: false,
    });
  }

  trains.sort((a, b) => timeToMinutes(a.dep) - timeToMinutes(b.dep));
  return trains;
}

/* ============================================================================
 * 解析 TDX 餘票
 * ==========================================================================*/
function parseSeatStatuses(payload) {
  const list =
    payload?.AvailableSeatStatuses || payload?.AvailableSeats || payload?.Items || [];
  const map = new Map();
  if (!Array.isArray(list)) return map;

  for (const item of list) {
    const trainNo = String(item?.TrainNo || "").trim();
    if (!trainNo) continue;
    map.set(trainNo, {
      seatStatus: normalizeSeatStatus(item.StandardSeatStatus),
      price: item.ODFare?.Adult ?? null,
      updateTime: item.UpdateTime || payload?.UpdateTime || "",
      departureTime: normalizeTime(item.DepartureTime),
      arrivalTime: normalizeTime(item.ArrivalTime),
    });
  }
  return map;
}

/* ============================================================================
 * 模擬資料
 * ==========================================================================*/
function getMockSeatStatus(trainNo, date, origin, destination) {
  const routeKey = `${origin}-${destination}`;
  const override = MOCK_SEAT_OVERRIDES[routeKey]?.[String(trainNo)];
  if (override) return override;

  const hash = hashString(`${trainNo}|${date}|${origin}|${destination}`) % 100;
  if (hash < 45) return "O";
  if (hash < 65) return "L";
  return "X";
}

function generateMockSchedule(origin, destination) {
  const seed = hashString(`${origin}-${destination}`);
  const templates = [
    { dep: "06:50", type: "新自強 EMU3000", baseMinutes: 210 },
    { dep: "09:35", type: "一般自強", baseMinutes: 240 },
    { dep: "12:40", type: "新自強 EMU3000", baseMinutes: 220 },
    { dep: "16:15", type: "普悠瑪", baseMinutes: 200 },
    { dep: "19:25", type: "莒光號", baseMinutes: 300 },
  ];

  return templates.map((template, index) => {
    const depMinutes = timeToMinutes(template.dep) + ((seed + index * 17) % 25);
    const durationMinutes = Math.max(
      45,
      template.baseMinutes + ((seed + index * 11) % 40) - 20
    );
    const arrMinutes = (depMinutes + durationMinutes) % (24 * 60);
    const dep = `${String(Math.floor(depMinutes / 60) % 24).padStart(2, "0")}:${String(
      depMinutes % 60
    ).padStart(2, "0")}`;
    const arr = `${String(Math.floor(arrMinutes / 60)).padStart(2, "0")}:${String(
      arrMinutes % 60
    ).padStart(2, "0")}`;
    const trainNo = String(100 + ((seed + index * 37) % 280));

    return {
      trainNo,
      trainType: template.type,
      dep,
      arr,
      via: getViaText({}, origin, destination),
    };
  });
}

function buildMockTrains(origin, destination, date) {
  const routeKey = `${origin}-${destination}`;
  const schedule = MOCK_SCHEDULES[routeKey] || generateMockSchedule(origin, destination);
  const bookingOpen = isBookingOpen(date);
  const past = isPastDate(date);

  return schedule.map((train) => {
    const typeInfo = normalizeTrainType(train.trainType, train.trainTypeCode);
    const depMinutes = timeToMinutes(train.dep);
    let arrMinutes = timeToMinutes(train.arr);
    let arrNextDay = false;
    if (arrMinutes < depMinutes) {
      arrMinutes += 24 * 60;
      arrNextDay = true;
    }

    let seatStatus = null;
    let seatStatusText = "🎫 自由座（不對號）";
    if (typeInfo.reserved) {
      if (past) {
        seatStatusText = "⚪ 乘車日期已過";
      } else if (!bookingOpen) {
        seatStatusText = "⚪ 尚未開放訂票";
      } else {
        seatStatus = getMockSeatStatus(train.trainNo, date, origin, destination);
        seatStatusText = seatStatusToText(seatStatus);
      }
    }

    return {
      trainNo: String(train.trainNo),
      trainType: typeInfo.type,
      group: typeInfo.group,
      isReserved: typeInfo.reserved,
      trainTypeCode: String(train.trainTypeCode || ""),
      dep: train.dep,
      arr: train.arr,
      arrNextDay,
      duration: minutesToDuration(arrMinutes - depMinutes),
      durationMinutes: arrMinutes - depMinutes,
      via: train.via || getViaText({}, origin, destination),
      startingStation: train.startingStation || STATION_NAMES[origin] || origin,
      endingStation: train.endingStation || STATION_NAMES[destination] || destination,
      note: train.note || "備援模擬班次",
      seatStatus,
      seatStatusText,
      price: null,
      seatUpdatedAt: "",
      isMock: true,
      seatIsMock: true,
    };
  });
}

function applyMockSeatStatuses(trains, date, origin, destination) {
  for (const train of trains) {
    if (!train.isReserved) {
      train.seatStatus = null;
      train.seatStatusText = "🎫 自由座（不對號）";
      train.seatIsMock = false;
      continue;
    }
    const status = getMockSeatStatus(train.trainNo, date, origin, destination);
    train.seatStatus = status;
    train.seatStatusText = seatStatusToText(status);
    train.seatIsMock = true;
  }
}

function applyNoSeatStatuses(trains, message = "⚪ 尚未開放訂票") {
  for (const train of trains) {
    if (!train.isReserved) {
      train.seatStatus = null;
      train.seatStatusText = "🎫 自由座（不對號）";
      continue;
    }
    train.seatStatus = null;
    train.seatStatusText = message;
  }
}

/* ============================================================================
 * 回應建構
 * ==========================================================================*/
function buildRoute(origin, destination) {
  return {
    origin,
    destination,
    originName: STATION_NAMES[origin] || origin,
    destinationName: STATION_NAMES[destination] || destination,
  };
}

function buildMeta({ origin, destination, date, trains, source, isMock, seatIsMock, warning, mockReason, extra = {} }) {
  return {
    ok: true,
    source,
    isMock,
    seatIsMock,
    bookingOpen: isBookingOpen(date),
    past: isPastDate(date),
    route: buildRoute(origin, destination),
    date,
    firstOpenDate: getFirstOpenDate(date),
    count: trains.length,
    updatedAt: new Date().toISOString(),
    warning: warning || "",
    mockReason: mockReason || "",
    trains,
    ...extra,
  };
}

function mockResponse(origin, destination, date, reason, extra = {}) {
  const trains = buildMockTrains(origin, destination, date);
  const body = buildMeta({
    origin,
    destination,
    date,
    trains,
    source: "mock",
    isMock: true,
    seatIsMock: true,
    warning:
      reason ||
      "TDX 暫時無法取得資料，已啟用 Worker 備援模擬資料，畫面仍可正常操作。",
    mockReason: reason || "",
    extra: { degraded: true, ...extra },
  });

  return jsonResponse(body, 200, {
    "X-Data-Source": "mock",
    "X-Mock-Reason": encodeURIComponent(String(reason || "fallback")),
  });
}

/* ============================================================================
 * 單一車次餘票查詢（卡片上的「重新整理餘票」）
 * ==========================================================================*/
function mockSingleTrainResponse(origin, destination, date, trainNo, reason) {
  const past = isPastDate(date);
  const bookingOpen = !past && isBookingOpen(date);
  const status = bookingOpen ? getMockSeatStatus(trainNo, date, origin, destination) : null;
  const seatStatusText = past
    ? "⚪ 乘車日期已過"
    : bookingOpen
      ? seatStatusToText(status)
      : "⚪ 尚未開放訂票";

  return jsonResponse(
    {
      ok: true,
      source: "mock",
      isMock: true,
      seatIsMock: true,
      bookingOpen,
      past,
      trainNo,
      seatStatus: status,
      seatStatusText,
      updatedAt: new Date().toISOString(),
      warning: reason,
      mockReason: reason,
    },
    200,
    {
      "X-Data-Source": "mock",
      "X-Mock-Reason": encodeURIComponent(String(reason || "fallback")),
    }
  );
}

async function handleSingleTrainSeat(env, origin, destination, date, trainNo) {
  if (isPastDate(date)) {
    return jsonResponse({
      ok: true,
      source: "booking-closed",
      isMock: false,
      seatIsMock: false,
      bookingOpen: false,
      past: true,
      trainNo,
      seatStatus: null,
      seatStatusText: "⚪ 乘車日期已過",
      updatedAt: new Date().toISOString(),
    });
  }

  if (!isBookingOpen(date)) {
    return jsonResponse({
      ok: true,
      source: "booking-closed",
      isMock: false,
      seatIsMock: false,
      bookingOpen: false,
      past: false,
      trainNo,
      seatStatus: null,
      seatStatusText: "⚪ 尚未開放訂票",
      updatedAt: new Date().toISOString(),
    });
  }

  try {
    const token = await getAccessToken(env);
    const payload = await fetchTdxJson(
      buildSingleTrainSeatPath(origin, destination, date, trainNo),
      token,
      env,
      18000
    );
    const map = parseSeatStatuses(payload);
    const record = map.get(String(trainNo));
    const status = record?.seatStatus || null;

    return jsonResponse({
      ok: true,
      source: "tdx",
      isMock: false,
      seatIsMock: false,
      bookingOpen: true,
      past: false,
      trainNo,
      seatStatus: status,
      seatStatusText: status
        ? seatStatusToText(status)
        : "⚪ 暫無餘票資料（可能為自由座或尚未釋出）",
      price: record?.price ?? null,
      updatedAt:
        record?.updateTime || payload?.UpdateTime || new Date().toISOString(),
      warning: status ? "" : "TDX 未回傳此車次的標準座位狀態。",
    });
  } catch (error) {
    const mockStatus = getMockSeatStatus(trainNo, date, origin, destination);
    return jsonResponse(
      {
        ok: true,
        source: "mock",
        isMock: true,
        seatIsMock: true,
        bookingOpen: true,
        past: false,
        trainNo,
        seatStatus: mockStatus,
        seatStatusText: seatStatusToText(mockStatus),
        updatedAt: new Date().toISOString(),
        warning: `即時餘票查詢失敗，暫以模擬狀態顯示（${error.message}）。`,
        mockReason: error.message,
      },
      200,
      {
        "X-Data-Source": "mock",
        "X-Mock-Reason": encodeURIComponent(String(error.message || "fallback")),
      }
    );
  }
}

/* ============================================================================
 * 主查詢：時刻表 + 餘票整合
 * ==========================================================================*/
async function handleFullQuery(env, origin, destination, date, refresh) {
  const cacheKey = `full:${origin}:${destination}:${date}`;
  if (!refresh) {
    const cached = cacheGet(cacheKey);
    if (cached) {
      return jsonResponse(cached, 200, {
        "X-Data-Source": cached.source || "cache",
        "X-Cache": "HIT",
      });
    }
  }

  const token = await getAccessToken(env);
  const bookingOpen = isBookingOpen(date);
  const past = isPastDate(date);
  const shouldFetchSeat = bookingOpen && !past;

  const [timetableResult, seatResult] = await Promise.allSettled([
    fetchTdxJson(buildTimetablePath(origin, destination, date), token, env, 14000),
    shouldFetchSeat
      ? fetchSeatStatusesAllDay(origin, destination, date, token, env)
      : Promise.resolve(null),
  ]);

  if (timetableResult.status === "rejected") {
    throw timetableResult.reason;
  }

  const timetablePayload = timetableResult.value;
  const trains = parseTimetable(timetablePayload, origin, destination);
  if (trains.length === 0) {
    throw new Error("TDX 查無此起訖站直達班次");
  }

  let seatIsMock = false;
  let warning = "";
  let seatUpdatedAt = "";
  let seatDataAvailable = false;

  if (!shouldFetchSeat) {
    applyNoSeatStatuses(
      trains,
      past ? "⚪ 乘車日期已過" : "⚪ 尚未開放訂票"
    );
  } else if (seatResult.status === "rejected") {
    seatIsMock = true;
    warning = `台鐵即時餘票暫時無法取得，已以模擬狀態顯示（${seatResult.reason.message}）。`;
    applyMockSeatStatuses(trains, date, origin, destination);
  } else {
    const seatData = seatResult.value;
    const seatMap = seatData.seatMap;
    seatUpdatedAt = seatData.updateTime || "";
    seatDataAvailable = true;

    for (const train of trains) {
      if (!train.isReserved) {
        train.seatStatus = null;
        train.seatStatusText = "🎫 自由座（不對號）";
        continue;
      }
      const record = seatMap.get(train.trainNo);
      if (record) {
        train.seatStatus = record.seatStatus;
        train.seatStatusText = record.seatStatus
          ? seatStatusToText(record.seatStatus)
          : "⚪ 暫無餘票資料";
        train.price = record.price;
        train.seatUpdatedAt = record.updateTime || "";
      } else {
        train.seatStatus = null;
        train.seatStatusText = "⚪ 暫無餘票資料";
      }
    }

    // 若 API 成功但完全沒有回傳任何餘票（常見於資料尚未更新），
    // 為了 Demo 穩定仍補上模擬狀態，並清楚標註。
    if (seatMap.size === 0) {
      seatIsMock = true;
      warning = "TDX 未回傳即時餘票資料，已以模擬狀態顯示。";
      applyMockSeatStatuses(trains, date, origin, destination);
    }
  }

  const body = buildMeta({
    origin,
    destination,
    date,
    trains,
    source: seatIsMock ? "tdx+timetable" : "tdx",
    isMock: seatIsMock,
    seatIsMock,
    warning,
    extra: {
      timetableUpdatedAt:
        timetablePayload?.UpdateTime || new Date().toISOString(),
      seatUpdatedAt,
      seatDataAvailable,
      degraded: seatIsMock,
    },
  });

  cacheSet(cacheKey, body, seatIsMock ? 20000 : 60000);

  return jsonResponse(body, 200, {
    "X-Data-Source": body.source,
    "X-Cache": "MISS",
  });
}

/* ============================================================================
 * Worker 進入點
 * ==========================================================================*/
export default {
  async fetch(request, env = {}) {
    const startedAt = Date.now();

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== "GET") {
      return errorResponse(405, "僅支援 GET 請求");
    }

    const url = new URL(request.url);
    const cleanPath = url.pathname.replace(/\/+$/, "") || "/";

    const hasQuery =
      url.searchParams.has("origin") ||
      url.searchParams.has("from") ||
      url.searchParams.has("destination") ||
      url.searchParams.has("to") ||
      url.searchParams.has("date");

    // 首頁說明：只有在「沒有查詢參數」時才顯示。
    // 前端直接把 Worker 根網址當 API 使用（/?origin=...），必須讓它進入查詢流程。
    if (cleanPath === "/health" || (cleanPath === "/" && !hasQuery)) {
      return jsonResponse({
        ok: true,
        service: "東華返鄉快車｜TDX 台鐵餘票代理",
        configured: Boolean(env.TDX_CLIENT_ID && env.TDX_CLIENT_SECRET),
        time: new Date().toISOString(),
        usage: {
          query:
            "/?origin=6240&destination=4440&date=2026-12-18",
          singleTrain:
            "/?origin=6240&destination=4440&date=2026-12-18&trainNo=308",
          health: "/health",
        },
      });
    }

    if (!["/", "/api", "/query"].includes(cleanPath)) {
      return errorResponse(404, "找不到此路徑，請使用 / 或 /api 查詢");
    }

    const origin = sanitizeStationId(
      url.searchParams.get("origin") || url.searchParams.get("from")
    );
    const destination = sanitizeStationId(
      url.searchParams.get("destination") || url.searchParams.get("to")
    );
    const date = sanitizeDate(url.searchParams.get("date"));
    const trainNo = String(url.searchParams.get("trainNo") || "").trim();
    const refresh = url.searchParams.get("refresh") === "1";
    const forceMock = url.searchParams.get("mock") === "1";

    if (!origin || !destination) {
      return errorResponse(
        400,
        "請提供有效的 origin / destination 車站代碼（例如 origin=6240&destination=4440）"
      );
    }
    if (origin === destination) {
      return errorResponse(400, "出發站與抵達站不可相同");
    }
    if (!date) {
      return errorResponse(400, "請提供有效日期，格式為 YYYY-MM-DD");
    }
    if (trainNo && !/^[0-9A-Za-z]{1,10}$/.test(trainNo)) {
      return errorResponse(400, "trainNo 格式不正確");
    }

    if (forceMock) {
      return trainNo
        ? mockSingleTrainResponse(
            origin,
            destination,
            date,
            trainNo,
            "前端要求強制使用模擬資料（mock=1）"
          )
        : mockResponse(origin, destination, date, "前端要求強制使用模擬資料（mock=1）");
    }

    if (!env.TDX_CLIENT_ID || !env.TDX_CLIENT_SECRET) {
      return trainNo
        ? mockSingleTrainResponse(
            origin,
            destination,
            date,
            trainNo,
            "TDX_CLIENT_ID / TDX_CLIENT_SECRET 尚未設定，已使用備援模擬資料。"
          )
        : mockResponse(
            origin,
            destination,
            date,
            "TDX_CLIENT_ID / TDX_CLIENT_SECRET 尚未設定，已使用備援模擬資料。"
          );
    }

    try {
      const result = trainNo
        ? await handleSingleTrainSeat(env, origin, destination, date, trainNo)
        : await handleFullQuery(env, origin, destination, date, refresh);

      result.headers.set("X-Response-Time", `${Date.now() - startedAt}ms`);
      return result;
    } catch (error) {
      return mockResponse(
        origin,
        destination,
        date,
        `TDX 查詢失敗：${error.message}`,
        { upstreamStatus: error.status || null }
      );
    }
  },
};

/* ============================================================================
 * 參數清洗
 * ==========================================================================*/
function sanitizeStationId(value) {
  const text = String(value || "").trim();
  return /^\d{3,4}$/.test(text) ? text : "";
}

function sanitizeDate(value) {
  const text = String(value || "").trim().replace(/\//g, "-");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return "";
  }
  return text;
}
