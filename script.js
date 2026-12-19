const PROXY_API_URL = "https://ndhu-tra-proxy.411587035.workers.dev";

/* ============================================================================
 * 東華返鄉快車｜前端主程式
 * ============================================================================
 *
 *  【部署設定】把上面的網址換成你的 Cloudflare Worker 網址即可查真實餘票。
 *  例如：const PROXY_API_URL = "https://ndhu-tra-proxy.yourname.workers.dev";
 *
 *  若尚未設定，前端會自動使用內建展示資料，Live Demo 不會空白或報錯。
 * ==========================================================================*/

/* ============================================================================
 * 常數與資料
 * ==========================================================================*/
const STORAGE_KEYS = {
  route: 'ndhu_tra_route_v3',
  watchlist: 'ndhu_tra_watchlist_v3',
  guideSeen: 'ndhu_tra_guide_seen_v1',
};

const OFFICIAL_BOOKING_URL =
  'https://www.railway.gov.tw/tra-tip-web/tip/tip001/tip123/query';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

/**
 * 台鐵官方車站代碼（TDX StationID），依台鐵官網站名表整理。
 * 來源：https://www.trc.com.tw/tra-tip-web/tip/tip001/tip111/view
 * 共 243 個不重複車站；跨線重複站點只列一次，志學是 6240、鳳山是 4440。
 */
const STATION_GROUPS = [
  {
    label: '西部幹線',
    stations: [
      ['0900', '基隆'],
      ['0910', '三坑'],
      ['0920', '八堵'],
      ['0930', '七堵'],
      ['0940', '百福'],
      ['0950', '五堵'],
      ['0960', '汐止'],
      ['0970', '汐科'],
      ['0980', '南港'],
      ['0990', '松山'],
      ['1000', '臺北'],
      ['1010', '萬華'],
      ['1020', '板橋'],
      ['1030', '浮洲'],
      ['1040', '樹林'],
      ['1050', '南樹林'],
      ['1060', '山佳'],
      ['1070', '鶯歌'],
      ['1075', '鳳鳴'],
      ['1080', '桃園'],
      ['1090', '內壢'],
      ['1100', '中壢'],
      ['1105', '平鎮'],
      ['1110', '埔心'],
      ['1120', '楊梅'],
      ['1130', '富岡'],
      ['1140', '新富'],
      ['1150', '北湖'],
      ['1160', '湖口'],
      ['1170', '新豐'],
      ['1180', '竹北'],
      ['1190', '北新竹'],
      ['1210', '新竹'],
      ['1220', '三姓橋'],
      ['1230', '香山'],
      ['1240', '崎頂'],
      ['1250', '竹南'],
      ['3140', '造橋'],
      ['3150', '豐富'],
      ['3160', '苗栗'],
      ['3170', '南勢'],
      ['3180', '銅鑼'],
      ['3190', '三義'],
      ['3210', '泰安'],
      ['3220', '后里'],
      ['3230', '豐原'],
      ['3240', '栗林'],
      ['3250', '潭子'],
      ['3260', '頭家厝'],
      ['3270', '松竹'],
      ['3280', '太原'],
      ['3290', '精武'],
      ['3300', '臺中'],
      ['3310', '五權'],
      ['3320', '大慶'],
      ['3330', '烏日'],
      ['3340', '新烏日'],
      ['3350', '成功'],
      ['3360', '彰化'],
      ['3370', '花壇'],
      ['3380', '大村'],
      ['3390', '員林'],
      ['3400', '永靖'],
      ['3410', '社頭'],
      ['3420', '田中'],
      ['3430', '二水'],
      ['3450', '林內'],
      ['3460', '石榴'],
      ['3470', '斗六'],
      ['3480', '斗南'],
      ['3490', '石龜'],
      ['4050', '大林'],
      ['4060', '民雄'],
      ['4070', '嘉北'],
      ['4080', '嘉義'],
      ['4090', '水上'],
      ['4100', '南靖'],
      ['4110', '後壁'],
      ['4120', '新營'],
      ['4130', '柳營'],
      ['4140', '林鳳營'],
      ['4150', '隆田'],
      ['4160', '拔林'],
      ['4170', '善化'],
      ['4180', '南科'],
      ['4190', '新市'],
      ['4200', '永康'],
      ['4210', '大橋'],
      ['4220', '臺南'],
      ['4230', '林森'],
      ['4240', '南臺南'],
      ['4250', '保安'],
      ['4260', '仁德'],
      ['4270', '中洲'],
      ['4290', '大湖'],
      ['4300', '路竹'],
      ['4310', '岡山'],
      ['4320', '橋頭'],
      ['4330', '楠梓'],
      ['4340', '新左營'],
      ['4350', '左營'],
      ['4360', '內惟'],
      ['4370', '美術館'],
      ['4380', '鼓山'],
      ['4390', '三塊厝'],
      ['4400', '高雄'],
      ['4410', '民族'],
      ['4420', '科工館'],
      ['4430', '正義'],
      ['4440', '鳳山'],
      ['4450', '後庄'],
      ['4460', '九曲堂'],
      ['4470', '六塊厝'],
      ['5000', '屏東'],
    ],
  },
  {
    label: '西部幹線-海線',
    stations: [
      ['2110', '談文'],
      ['2120', '大山'],
      ['2130', '後龍'],
      ['2140', '龍港'],
      ['2150', '白沙屯'],
      ['2160', '新埔'],
      ['2170', '通霄'],
      ['2180', '苑裡'],
      ['2190', '日南'],
      ['2200', '大甲'],
      ['2210', '臺中港'],
      ['2220', '清水'],
      ['2230', '沙鹿'],
      ['2240', '龍井'],
      ['2250', '大肚'],
      ['2260', '追分'],
    ],
  },
  {
    label: '東部幹線',
    stations: [
      ['7390', '暖暖'],
      ['7380', '四腳亭'],
      ['7360', '瑞芳'],
      ['7350', '猴硐'],
      ['7330', '三貂嶺'],
      ['7320', '牡丹'],
      ['7310', '雙溪'],
      ['7300', '貢寮'],
      ['7290', '福隆'],
      ['7280', '石城'],
      ['7270', '大里'],
      ['7260', '大溪'],
      ['7250', '龜山'],
      ['7240', '外澳'],
      ['7230', '頭城'],
      ['7220', '頂埔'],
      ['7210', '礁溪'],
      ['7200', '四城'],
      ['7190', '宜蘭'],
      ['7180', '二結'],
      ['7170', '中里'],
      ['7160', '羅東'],
      ['7150', '冬山'],
      ['7140', '新馬'],
      ['7130', '蘇澳新站'],
      ['7120', '蘇澳'],
      ['7110', '永樂'],
      ['7100', '東澳'],
      ['7090', '南澳'],
      ['7080', '武塔'],
      ['7070', '漢本'],
      ['7060', '和平'],
      ['7050', '和仁'],
      ['7040', '崇德'],
      ['7030', '新城'],
      ['7020', '景美'],
      ['7010', '北埔'],
      ['7000', '花蓮'],
      ['6250', '吉安'],
      ['6240', '志學'],
      ['6230', '平和'],
      ['6220', '壽豐'],
      ['6210', '豐田'],
      ['6200', '林榮新光'],
      ['6190', '南平'],
      ['6180', '鳳林'],
      ['6170', '萬榮'],
      ['6160', '光復'],
      ['6150', '大富'],
      ['6140', '富源'],
      ['6130', '瑞穗'],
      ['6120', '三民'],
      ['6110', '玉里'],
      ['6100', '東里'],
      ['6090', '東竹'],
      ['6080', '富里'],
      ['6070', '池上'],
      ['6060', '海端'],
      ['6050', '關山'],
      ['6040', '瑞和'],
      ['6030', '瑞源'],
      ['6020', '鹿野'],
      ['6010', '山里'],
      ['6000', '臺東'],
    ],
  },
  {
    label: '屏東-南迴線',
    stations: [
      ['5010', '歸來'],
      ['5020', '麟洛'],
      ['5030', '西勢'],
      ['5040', '竹田'],
      ['5050', '潮州'],
      ['5060', '崁頂'],
      ['5070', '南州'],
      ['5080', '鎮安'],
      ['5090', '林邊'],
      ['5100', '佳冬'],
      ['5110', '東海'],
      ['5120', '枋寮'],
      ['5130', '加祿'],
      ['5140', '內獅'],
      ['5160', '枋山'],
      ['5190', '大武'],
      ['5200', '瀧溪'],
      ['5210', '金崙'],
      ['5220', '太麻里'],
      ['5230', '知本'],
      ['5240', '康樂'],
    ],
  },
  {
    label: '平溪線',
    stations: [
      ['7331', '大華'],
      ['7332', '十分'],
      ['7333', '望古'],
      ['7334', '嶺腳'],
      ['7335', '平溪'],
      ['7336', '菁桐'],
    ],
  },
  {
    label: '內灣線',
    stations: [
      ['1191', '千甲'],
      ['1192', '新莊'],
      ['1193', '竹中'],
      ['1201', '上員'],
      ['1202', '榮華'],
      ['1203', '竹東'],
      ['1204', '橫山'],
      ['1205', '九讚頭'],
      ['1206', '合興'],
      ['1207', '富貴'],
      ['1208', '內灣'],
    ],
  },
  {
    label: '集集線',
    stations: [
      ['3431', '源泉'],
      ['3432', '濁水'],
      ['3433', '龍泉'],
      ['3434', '集集'],
      ['3435', '水里'],
      ['3436', '車埕'],
    ],
  },
  {
    label: '沙崙線',
    stations: [
      ['4271', '長榮大學'],
      ['4272', '沙崙'],
    ],
  },
  {
    label: '六家線',
    stations: [
      ['1194', '六家'],
    ],
  },
  {
    label: '深澳線',
    stations: [
      ['7361', '海科館'],
      ['7362', '八斗子'],
    ],
  },
];

const STATION_MAP = new Map();
for (const group of STATION_GROUPS) {
  for (const [id, name] of group.stations) STATION_MAP.set(id, name);
}

/* 台灣地圖上各站的投影座標（viewBox 0 0 200 300） */
const STATION_MAP_POINTS = {
  '1000': [135.44, 34.99], '1010': [134.26, 36.12], '1020': [131.57, 37.63], '1030': [130.19, 38.44],
  '1040': [128.71, 39.47], '1050': [127.58, 40.32], '1060': [126.4, 40.93], '1070': [123.69, 42.37],
  '1075': [122.34, 40.94], '1080': [120.7, 39.64], '1090': [116.65, 40.92], '1100': [114.26, 42.48],
  '1105': [113.42, 46.31], '1110': [111.2, 45.13], '1120': [108.53, 45.56], '1130': [103.93, 43.96],
  '1140': [102.8, 44.23], '1150': [101.95, 44.94], '1160': [101.08, 46.46], '1170': [97.63, 49.12],
  '1180': [98.57, 51.52], '1190': [96.73, 53.92], '1191': [98.15, 54.09], '1192': [99.5, 55.56],
  '1193': [100.18, 56.09], '1194': [100.76, 54.01], '1201': [101.95, 56.38], '1202': [103.94, 58.7],
  '1203': [104.78, 59.51], '1204': [106.45, 60.92], '1205': [107.79, 60.9], '1206': [109.11, 61.22],
  '1207': [110.06, 61.31], '1208': [111.15, 62.11], '1210': [95.84, 54.49], '1220': [92.71, 55.62],
  '1230': [91.65, 57.54], '1240': [88.6, 60.72], '1250': [89.26, 63.61], '2110': [87.61, 65.99],
  '2120': [83.65, 66.84], '2130': [82.46, 69.18], '2140': [80.34, 69.53], '2150': [76.72, 73.25],
  '2160': [75.77, 75.2], '2170': [74.56, 79.06], '2180': [72.6, 82.86], '2190': [72.79, 88.04],
  '2200': [70.82, 90.7], '2210': [69.03, 93.88], '2220': [66.62, 97.11], '2230': [65.78, 99.22],
  '2240': [64.75, 102.35], '2250': [64.69, 105.78], '2260': [66.7, 108.45], '3140': [88.26, 67.14],
  '3150': [85.3, 70.12], '3160': [85, 72.84], '3170': [82.77, 76.6], '3180': [82.36, 79.4],
  '3190': [81.49, 84.67], '3210': [79.16, 91.74], '3220': [78.51, 93.49], '3230': [77.85, 97.84],
  '3240': [76.89, 99.41], '3250': [76.53, 101.19], '3260': [76.41, 102.49], '3270': [76.26, 103.71],
  '3280': [76.11, 104.96], '3290': [75.96, 106.2], '3300': [75.17, 107.12], '3310': [73.69, 107.79],
  '3320': [72.34, 108.56], '3330': [70.49, 109.39], '3340': [69.89, 109.33], '3350': [68.15, 108.94],
  '3360': [64.4, 111.52], '3370': [64.32, 116.01], '3380': [66, 118.79], '3390': [66.67, 121.21],
  '3400': [66.81, 123.69], '3410': [67.47, 126.26], '3420': [68.24, 129.21], '3430': [70.17, 132.79],
  '3431': [71.92, 133.96], '3432': [76.46, 131.09], '3433': [79.76, 131.05], '3434': [82.29, 131.74],
  '3435': [87.25, 132.38], '3436': [88.15, 131.25], '3450': [69.95, 137.03], '3460': [67.41, 139.25],
  '3470': [64.58, 140.82], '3480': [60.21, 143.93], '3490': [59.5, 146.55], '4050': [58.41, 149.61],
  '4060': [56.64, 153.23], '4070': [57.86, 157.62], '4080': [57.29, 159.25], '4090': [54.32, 162.84],
  '4100': [53.36, 164.46], '4110': [51.48, 168.2], '4120': [48.76, 172.92], '4130': [48.72, 175.22],
  '4140': [48.61, 178], '4150': [48.47, 181.95], '4160': [48.62, 183.53], '4170': [47.56, 186.66],
  '4180': [47.23, 188.72], '4190': [46.36, 191.81], '4200': [43.7, 194.19], '4210': [41.59, 195.7],
  '4220': [40.76, 197.47], '4230': [41.35, 198.49], '4240': [41.72, 200.02], '4250': [42.11, 202.53],
  '4260': [42.76, 203.28], '4270': [43.66, 204.79], '4271': [45.09, 204.56], '4272': [46.08, 203.23],
  '4290': [43.73, 206.87], '4300': [44.63, 208.78], '4310': [47.08, 213.68], '4320': [47.82, 216.15],
  '4330': [48.84, 218.85], '4340': [47.57, 221.97], '4350': [46.65, 223.01], '4360': [46.14, 223.69],
  '4370': [45.74, 224.8], '4380': [45.68, 225.6], '4390': [46.66, 225.79], '4400': [47.29, 225.78],
  '4410': [48.17, 225.84], '4420': [48.97, 225.97], '4430': [50.16, 226.19], '4440': [51.25, 226.42],
  '4450': [53.71, 225.73], '4460': [55.86, 224.44], '4470': [59.06, 223.68], '5000': [60.6, 223.44],
  '5010': [61.79, 224.75], '5020': [62.64, 226.15], '5030': [63.52, 227.61], '5040': [64.49, 229.97],
  '5050': [64.22, 232.86], '5060': [62.68, 235.79], '5070': [62.45, 237.46], '5080': [62.42, 240.16],
  '5090': [62.71, 242.27], '5100': [65.07, 243.64], '5110': [66.86, 244.83], '5120': [68.51, 247.29],
  '5130': [70.64, 250.23], '5140': [72.01, 252.19], '5160': [73.18, 255.29], '5190': [90.71, 247.51],
  '5200': [93.67, 239.92], '5210': [95.52, 234.33], '5220': [98.26, 227.42], '5230': [102.31, 220.18],
  '5240': [104.69, 215.89], '6000': [106.84, 213.56], '6010': [107.9, 208.16], '6020': [107.85, 204.15],
  '6030': [109.45, 200.7], '6040': [109.22, 198.81], '6050': [109.83, 193.6], '6060': [110.73, 189.06],
  '6070': [113.84, 187.23], '6080': [115.95, 183.02], '6090': [118.12, 179.31], '6100': [119.99, 175.64],
  '6110': [120.53, 170.95], '6120': [122.98, 163.58], '6130': [125.24, 157.78], '6140': [125.5, 151.24],
  '6150': [126.19, 149.23], '6160': [128.48, 144.43], '6170': [128.33, 140.81], '6180': [130.35, 138.09],
  '6190': [131.17, 135.24], '6200': [131.42, 133.7], '6210': [133.92, 130], '6220': [134.97, 128.37],
  '6230': [135.69, 127.28], '6240': [136.34, 125.31], '6250': [140.2, 120.51], '7000': [141.52, 118.53],
  '7010': [141.58, 115.42], '7020': [142.24, 110.83], '7030': [144.43, 107.89], '7040': [145.48, 104.37],
  '7050': [149.58, 98.8], '7060': [152.6, 94.35], '7070': [153.69, 91.42], '7080': [154.24, 82.44],
  '7090': [156.06, 81.28], '7100': [158.21, 76.94], '7110': [159.22, 72.96], '7120': [159.72, 70.84],
  '7130': [157.97, 69.79], '7140': [157.64, 69.22], '7150': [155.41, 67.58], '7160': [154.14, 64.29],
  '7170': [154.19, 63], '7180': [154.1, 62.12], '7190': [152.96, 58.23], '7200': [153.27, 55.66],
  '7210': [154.19, 52.47], '7220': [156.64, 51.14], '7230': [157.62, 49.94], '7240': [159.3, 47.98],
  '7250': [160.98, 46.31], '7260': [162.5, 43.65], '7270': [164.88, 41.4], '7280': [166.51, 40.49],
  '7290': [166.49, 37.51], '7300': [163.88, 37.03], '7310': [160.81, 35.72], '7320': [159.75, 34.12],
  '7330': [157.62, 33.58], '7331': [155.79, 34.81], '7332': [154.18, 35.51], '7333': [153.33, 36.04],
  '7334': [152.2, 36.38], '7335': [151.64, 36.73], '7336': [150.46, 36.88], '7350': [157.97, 31.88],
  '7360': [156.43, 30.14], '7361': [155.98, 27.87], '7362': [156.19, 28.05], '7380': [153.22, 30.63],
  '7390': [151.65, 30.67], '0900': [151.51, 28.32], '0910': [151.77, 29.02], '0920': [150.83, 30.18],
  '0930': [149.75, 31.41], '0940': [148.27, 32.6], '0950': [146.37, 32.59], '0960': [145.9, 33.39],
  '0970': [145.13, 33.73], '0980': [141.97, 34.53], '0990': [139.94, 34.87],
};

const QUICK_ROUTES = [
  { origin: '6240', destination: '4440', label: '志學 ➔ 鳳山' },
  { origin: '4440', destination: '6240', label: '鳳山 ➔ 志學' },
  { origin: '6240', destination: '1000', label: '志學 ➔ 臺北' },
  { origin: '1000', destination: '6240', label: '臺北 ➔ 志學' },
  { origin: '7000', destination: '4400', label: '花蓮 ➔ 高雄' },
];

/* ============================================================================
 * 前端內建展示時刻表（沒有 Worker 或連線失敗時使用）
 * ==========================================================================*/
const LOCAL_MOCK_SCHEDULES = {
  '6240-4440': [
    { trainNo: '308', trainType: '新自強 EMU3000', dep: '08:12', arr: '12:48', via: '經南迴線' },
    { trainNo: '318', trainType: '一般自強', dep: '11:24', arr: '16:35', via: '經南迴線' },
    { trainNo: '324', trainType: '新自強 EMU3000', dep: '14:06', arr: '18:38', via: '經南迴線' },
    { trainNo: '332', trainType: '新自強 EMU3000', dep: '17:18', arr: '21:50', via: '經南迴線' },
    { trainNo: '708', trainType: '莒光號', dep: '19:05', arr: '00:42', via: '經南迴線' },
  ],
  '4440-6240': [
    { trainNo: '303', trainType: '新自強 EMU3000', dep: '07:20', arr: '11:54', via: '經南迴線' },
    { trainNo: '313', trainType: '一般自強', dep: '10:42', arr: '15:52', via: '經南迴線' },
    { trainNo: '323', trainType: '新自強 EMU3000', dep: '14:15', arr: '18:49', via: '經南迴線' },
    { trainNo: '327', trainType: '新自強 EMU3000', dep: '16:50', arr: '21:26', via: '經南迴線' },
  ],
  '6240-1000': [
    { trainNo: '411', trainType: '新自強 EMU3000', dep: '07:45', arr: '10:32', via: '經北迴線' },
    { trainNo: '421', trainType: '普悠瑪', dep: '10:55', arr: '13:34', via: '經北迴線' },
    { trainNo: '431', trainType: '太魯閣', dep: '13:48', arr: '16:28', via: '經北迴線' },
    { trainNo: '439', trainType: '普悠瑪', dep: '16:40', arr: '19:18', via: '經北迴線' },
    { trainNo: '445', trainType: '新自強 EMU3000', dep: '19:22', arr: '22:08', via: '經北迴線' },
    { trainNo: '251', trainType: '一般自強', dep: '20:30', arr: '23:45', via: '經北迴線' },
  ],
  '1000-6240': [
    { trainNo: '408', trainType: '太魯閣', dep: '07:40', arr: '10:19', via: '經北迴線' },
    { trainNo: '418', trainType: '新自強 EMU3000', dep: '10:15', arr: '13:02', via: '經北迴線' },
    { trainNo: '426', trainType: '普悠瑪', dep: '13:20', arr: '15:58', via: '經北迴線' },
    { trainNo: '438', trainType: '新自強 EMU3000', dep: '17:50', arr: '20:36', via: '經北迴線' },
    { trainNo: '448', trainType: '普悠瑪', dep: '19:55', arr: '22:34', via: '經北迴線' },
  ],
  '7000-4400': [
    { trainNo: '306', trainType: '新自強 EMU3000', dep: '07:10', arr: '12:02', via: '經南迴線' },
    { trainNo: '318', trainType: '一般自強', dep: '11:08', arr: '16:48', via: '經南迴線' },
    { trainNo: '324', trainType: '新自強 EMU3000', dep: '13:50', arr: '18:50', via: '經南迴線' },
    { trainNo: '332', trainType: '新自強 EMU3000', dep: '17:02', arr: '22:02', via: '經南迴線' },
    { trainNo: '372', trainType: '莒光號', dep: '18:35', arr: '00:25', via: '經南迴線' },
  ],
  '4400-7000': [
    { trainNo: '303', trainType: '新自強 EMU3000', dep: '07:08', arr: '12:08', via: '經南迴線' },
    { trainNo: '313', trainType: '一般自強', dep: '10:30', arr: '16:08', via: '經南迴線' },
    { trainNo: '323', trainType: '新自強 EMU3000', dep: '14:02', arr: '19:03', via: '經南迴線' },
    { trainNo: '327', trainType: '新自強 EMU3000', dep: '16:38', arr: '21:40', via: '經南迴線' },
  ],
  '7000-1000': [
    { trainNo: '411', trainType: '新自強 EMU3000', dep: '07:45', arr: '10:20', via: '經北迴線' },
    { trainNo: '421', trainType: '普悠瑪', dep: '10:55', arr: '13:30', via: '經北迴線' },
    { trainNo: '431', trainType: '太魯閣', dep: '13:48', arr: '16:20', via: '經北迴線' },
    { trainNo: '439', trainType: '普悠瑪', dep: '16:40', arr: '19:10', via: '經北迴線' },
    { trainNo: '445', trainType: '新自強 EMU3000', dep: '19:22', arr: '21:55', via: '經北迴線' },
  ],
  '1000-7000': [
    { trainNo: '408', trainType: '太魯閣', dep: '07:40', arr: '10:05', via: '經北迴線' },
    { trainNo: '426', trainType: '普悠瑪', dep: '13:20', arr: '15:50', via: '經北迴線' },
    { trainNo: '438', trainType: '新自強 EMU3000', dep: '17:50', arr: '20:20', via: '經北迴線' },
    { trainNo: '448', trainType: '普悠瑪', dep: '19:55', arr: '22:25', via: '經北迴線' },
  ],
  '1000-4400': [
    { trainNo: '110', trainType: '新自強 EMU3000', dep: '06:30', arr: '10:30', via: '經西部幹線' },
    { trainNo: '116', trainType: '一般自強', dep: '09:00', arr: '13:30', via: '經西部幹線' },
    { trainNo: '120', trainType: '新自強 EMU3000', dep: '12:00', arr: '16:00', via: '經西部幹線' },
    { trainNo: '124', trainType: '一般自強', dep: '15:30', arr: '20:00', via: '經西部幹線' },
    { trainNo: '132', trainType: '新自強 EMU3000', dep: '18:00', arr: '22:00', via: '經西部幹線' },
  ],
  '4400-1000': [
    { trainNo: '111', trainType: '新自強 EMU3000', dep: '06:30', arr: '10:30', via: '經西部幹線' },
    { trainNo: '117', trainType: '一般自強', dep: '09:00', arr: '13:30', via: '經西部幹線' },
    { trainNo: '121', trainType: '新自強 EMU3000', dep: '12:00', arr: '16:00', via: '經西部幹線' },
    { trainNo: '125', trainType: '一般自強', dep: '15:30', arr: '20:00', via: '經西部幹線' },
    { trainNo: '133', trainType: '新自強 EMU3000', dep: '18:00', arr: '22:00', via: '經西部幹線' },
  ],
};

const LOCAL_MOCK_SEAT_OVERRIDES = {
  '6240-4440': { '308': 'O', '318': 'L', '324': 'X', '332': 'X', '708': 'O' },
  '4440-6240': { '303': 'O', '313': 'L', '323': 'X', '327': 'X' },
  '6240-1000': { '411': 'O', '421': 'L', '431': 'O', '439': 'X', '445': 'L', '251': 'X' },
  '1000-6240': { '408': 'O', '418': 'L', '426': 'X', '438': 'O', '448': 'X' },
  '7000-4400': { '306': 'O', '318': 'L', '324': 'X', '332': 'X', '372': 'O' },
  '4400-7000': { '303': 'O', '313': 'L', '323': 'X', '327': 'X' },
};

/* ============================================================================
 * DOM
 * ==========================================================================*/
const originSelect = document.getElementById('origin-select');
const destinationSelect = document.getElementById('destination-select');
const swapBtn = document.getElementById('swap-btn');
const dateInput = document.getElementById('travel-date');
const timeSlotSelect = document.getElementById('time-slot');
const trainTypeSelect = document.getElementById('train-type');
const searchForm = document.getElementById('search-form');
const searchSubmitBtn = document.getElementById('search-submit-btn');
const refreshAllBtn = document.getElementById('refresh-all-btn');
const quickPillBtns = Array.from(document.querySelectorAll('.pill-btn'));

const routeSummaryEl = document.getElementById('route-summary');
const asideRouteEl = document.getElementById('aside-route');
const asideNoteEl = document.getElementById('aside-note');
const mapOriginPulseEl = document.getElementById('map-origin-pulse');
const mapOriginDotEl = document.getElementById('map-origin-dot');
const mapDestinationDotEl = document.getElementById('map-destination-dot');
const mapRouteLineEl = document.getElementById('map-route-line');
const heroStatusEl = document.getElementById('hero-status');

const calcDateSummaryEl = document.getElementById('calc-date-summary');
const bookingStatusBadge = document.getElementById('booking-status-badge');
const firstOpenTimeEl = document.getElementById('first-open-time');
const firstOpenNoteEl = document.getElementById('first-open-note');
const secondReleaseTimeEl = document.getElementById('second-release-time');
const copyReminderBtn = document.getElementById('copy-reminder-btn');

const resultsSummaryEl = document.getElementById('results-summary');
const dataSourcePill = document.getElementById('data-source-pill');
const dataSourceBanner = document.getElementById('data-source-banner');
const trainListEl = document.getElementById('train-list');

const watchlistContainer = document.getElementById('watchlist-container');
const watchlistCountEl = document.getElementById('watchlist-count');
const resetDemoBtn = document.getElementById('reset-demo-btn');
const clearWatchlistBtn = document.getElementById('clear-watchlist-btn');

const toastContainer = document.getElementById('toast-container');
const guideModal = document.getElementById('guide-modal');
const guideCloseBtn = document.getElementById('guide-close-btn');
const guideDoneBtn = document.getElementById('guide-done-btn');

/* ============================================================================
 * 狀態
 * ==========================================================================*/
const state = {
  origin: '6240',
  destination: '4440',
  date: '',
  trains: [],
  filteredTrains: [],
  source: '',
  isMock: false,
  seatIsMock: false,
  bookingOpen: true,
  past: false,
  warning: '',
  lastUpdatedAt: '',
  querying: false,
  hasSearched: false,
  abortController: null,
};

let currentBooking = null;
let watchlist = [];
const noteSaveTimers = new Map();

/* ============================================================================
 * 通用工具
 * ==========================================================================*/
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

function timeToMinutes(time) {
  const match = String(time || '').match(/^(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

function minutesToDuration(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours <= 0) return `${mins}分鐘`;
  return `${hours}小時${String(mins).padStart(2, '0')}分`;
}

function getStationName(id) {
  return STATION_MAP.get(String(id)) || String(id || '');
}

function getRouteKey(origin = state.origin, destination = state.destination) {
  return `${origin}-${destination}`;
}

/* ============================================================================
 * 日期工具（全部以台灣日期字串處理，避免時區誤差）
 * ==========================================================================*/
const TW_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Taipei',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function taiwanDateString(date = new Date()) {
  try {
    const parts = TW_DATE_FORMATTER.formatToParts(date);
    const pick = (type) => parts.find((part) => part.type === type)?.value || '';
    return `${pick('year')}-${pick('month')}-${pick('day')}`;
  } catch (_) {
    const taiwanNow = new Date(date.getTime() + 8 * 60 * 60 * 1000);
    return dateStringFromUtc(taiwanNow);
  }
}

function utcDateFromString(dateString) {
  const [year, month, day] = String(dateString).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function dateStringFromUtc(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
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

function formatDateWithWeekday(dateString) {
  if (!dateString) return '--';
  const date = utcDateFromString(dateString);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}/${month}/${day}（週${WEEKDAYS[date.getUTCDay()]}）`;
}

function getDefaultTravelDate() {
  const today = taiwanDateString();
  const dow = dayOfWeek(today);
  if (dow >= 1 && dow <= 4) return addDaysToDateString(today, 5 - dow);
  return addDaysToDateString(today, 1);
}

function getFirstOpenDate(dateString) {
  const dow = dayOfWeek(dateString);
  let baseDate = dateString;
  if (dow === 6) baseDate = addDaysToDateString(dateString, -1);
  if (dow === 0) baseDate = addDaysToDateString(dateString, -2);
  return addDaysToDateString(baseDate, -28);
}

function isPastDate(dateString) {
  return dateString < taiwanDateString();
}

function isBookingOpen(dateString) {
  if (isPastDate(dateString)) return false;
  return taiwanDateString() >= getFirstOpenDate(dateString);
}

function calculateBooking(dateString) {
  const today = taiwanDateString();
  const firstOpen = getFirstOpenDate(dateString);
  const secondRelease = addDaysToDateString(firstOpen, 2);
  const past = dateString < today;
  const open = !past && today >= firstOpen;
  const daysUntilOpen = Math.max(
    0,
    Math.round((utcDateFromString(firstOpen) - utcDateFromString(today)) / 86400000)
  );
  const dow = dayOfWeek(dateString);

  let weekendNote = '平日規則：乘車日前 28 天 00:00 開放訂票。';
  if (dow === 6 || dow === 0) {
    weekendNote = '週末規則：與同週週五一起開賣（週五多開放當週六、日）。';
  } else if (dow === 5) {
    weekendNote = '週五開賣：依乘車日前 28 天 00:00 開放，並可多開放當週六、日。';
  }

  return {
    travelDate: dateString,
    firstOpen,
    secondRelease,
    secondReleaseTime: '09:00',
    past,
    open,
    daysUntilOpen,
    weekendNote,
  };
}

function formatIsoTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('zh-TW', {
      timeZone: 'Asia/Taipei',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch (_) {
    return '';
  }
}

/* ============================================================================
 * 日曆匯出（iCalendar .ics）
 * ==========================================================================*/
function formatIcsUtcDateTime(dateString, time) {
  const [year, month, day] = String(dateString).split('-').map(Number);
  const [hour, minute] = String(time).split(':').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day, hour - 8, minute, 0));
  const pad = (value) => String(value).padStart(2, '0');
  return `${utc.getUTCFullYear()}${pad(utc.getUTCMonth() + 1)}${pad(utc.getUTCDate())}T${pad(
    utc.getUTCHours()
  )}${pad(utc.getUTCMinutes())}00Z`;
}

function escapeIcsText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function foldIcsLine(line) {
  const encoder = new TextEncoder();
  const chunks = [];
  let chunk = '';
  let byteCount = 0;

  for (const char of String(line)) {
    const charBytes = encoder.encode(char).length;
    if (byteCount + charBytes > 75) {
      chunks.push(chunk);
      chunk = ` ${char}`;
      byteCount = 1 + charBytes;
    } else {
      chunk += char;
      byteCount += charBytes;
    }
  }
  chunks.push(chunk);
  return chunks.join('\r\n');
}

function buildTrainIcs(train) {
  const travelDate = state.date;
  const originName = getStationName(state.origin);
  const destinationName = getStationName(state.destination);
  const arrivalDate = train.arrNextDay ? addDaysToDateString(travelDate, 1) : travelDate;
  const seat = getSeatPresentation(train);
  const arrivalSuffix = train.arrNextDay ? '（翌日）' : '';
  const summary = `${train.trainNo} 次 ${train.trainType}｜${originName} → ${destinationName}`;
  const location = `${originName}站 → ${destinationName}站`;
  const description = [
    `車次：${train.trainNo} 次`,
    `車種：${train.trainType}`,
    `路線：${originName}站 → ${destinationName}站`,
    `時間：${train.dep} → ${train.arr}${arrivalSuffix}`,
    `車程：${train.duration}`,
    `座位狀態：${seat.text}`,
    train.via ? `行經：${train.via}` : '',
    `乘車日期：${formatDateWithWeekday(travelDate)}`,
    `台鐵訂票：${OFFICIAL_BOOKING_URL}`,
  ]
    .filter(Boolean)
    .join('\n');
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NDHU Homebound Express//TRA Itinerary//ZH-TW',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:ndhu-tra-${travelDate}-${train.trainNo}-${state.origin}-${state.destination}@homebound-express`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatIcsUtcDateTime(travelDate, train.dep)}`,
    `DTEND:${formatIcsUtcDateTime(arrivalDate, train.arr)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${OFFICIAL_BOOKING_URL}`,
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`${train.dep} ${originName}站出發：${train.trainNo} 次`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

function downloadTrainIcs(train) {
  try {
    const content = buildTrainIcs(train);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `TRA_${state.date}_${String(train.trainNo).replace(/[^\w-]/g, '')}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('已下載日曆檔，打開即可加入行程', 'success');
    return true;
  } catch (_) {
    showToast('產生日曆檔失敗，請再試一次', 'error');
    return false;
  }
}

/* ============================================================================
 * Toast 與剪貼簿
 * ==========================================================================*/
function showToast(message, type = 'info') {
  if (!toastContainer) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  while (toastContainer.children.length > 4) {
    toastContainer.firstElementChild?.remove();
  }

  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    window.setTimeout(() => toast.remove(), 220);
  }, 3000);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // fallback below
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.top = '-1000px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let success = false;
  try {
    success = document.execCommand('copy');
  } catch (_) {
    success = false;
  }
  textarea.remove();
  return success;
}

/* ============================================================================
 * 車站下拉選單與路線
 * ==========================================================================*/
function populateStationSelect(select) {
  select.innerHTML = '';
  for (const group of STATION_GROUPS) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.label;
    for (const [id, name] of group.stations) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = name;
      optgroup.appendChild(option);
    }
    select.appendChild(optgroup);
  }
}

function loadSavedRoute() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.route);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        STATION_MAP.has(String(parsed.origin)) &&
        STATION_MAP.has(String(parsed.destination)) &&
        String(parsed.origin) !== String(parsed.destination)
      ) {
        return { origin: String(parsed.origin), destination: String(parsed.destination) };
      }
    }
  } catch (_) {
    // ignore
  }
  return { origin: '6240', destination: '4440' };
}

function saveRoute() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.route,
      JSON.stringify({ origin: state.origin, destination: state.destination })
    );
  } catch (_) {
    // ignore
  }
}

function setRoute(origin, destination, options = {}) {
  const { save = true, query = false } = options;
  const nextOrigin = String(origin);
  const nextDestination = String(destination);

  if (!STATION_MAP.has(nextOrigin) || !STATION_MAP.has(nextDestination)) return false;
  if (nextOrigin === nextDestination) {
    showToast('出發站與抵達站不可相同', 'warn');
    return false;
  }

  state.origin = nextOrigin;
  state.destination = nextDestination;
  originSelect.value = nextOrigin;
  destinationSelect.value = nextDestination;

  if (save) saveRoute();
  updateQuickPills();
  updateRouteSummary();
  renderCalculator();
  if (query) queryTrains({ reason: 'route-change' });
  return true;
}

function updateQuickPills() {
  for (const button of quickPillBtns) {
    const active =
      button.dataset.origin === state.origin &&
      button.dataset.destination === state.destination;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}

function updateRouteSummary() {
  const originName = getStationName(state.origin);
  const destinationName = getStationName(state.destination);
  routeSummaryEl.textContent = `${originName} ➔ ${destinationName}｜${formatDateWithWeekday(
    state.date
  )}`;

  if (asideRouteEl) {
    const originLabel = originName.endsWith('站') ? originName : `${originName}站`;
    const destinationLabel = destinationName.endsWith('站')
      ? destinationName
      : `${destinationName}站`;
    asideRouteEl.innerHTML = `${escapeHtml(originLabel)} <b>—</b> ${escapeHtml(destinationLabel)}`;
  }
  if (asideNoteEl) {
    if (state.destination === '6240') {
      asideNoteEl.textContent = `回到東華的路，從${originName}開始`;
    } else if (state.origin === '6240') {
      asideNoteEl.textContent = `回家的路，從志學前往${destinationName}`;
    } else {
      asideNoteEl.textContent = `從${originName}出發前往${destinationName}，先把行程安排好`;
    }
  }
  updateHeroMap();
}

function updateHeroMap() {
  if (!mapOriginDotEl || !mapDestinationDotEl) return;
  const originPoint = STATION_MAP_POINTS[state.origin];
  const destinationPoint = STATION_MAP_POINTS[state.destination];

  if (!originPoint || !destinationPoint) {
    for (const el of [mapOriginPulseEl, mapOriginDotEl, mapDestinationDotEl]) {
      if (el) el.style.display = 'none';
    }
    if (mapRouteLineEl) mapRouteLineEl.setAttribute('d', '');
    return;
  }

  const [ox, oy] = originPoint;
  const [dx, dy] = destinationPoint;

  for (const el of [mapOriginPulseEl, mapOriginDotEl]) {
    if (!el) continue;
    el.style.display = '';
    el.setAttribute('cx', ox);
    el.setAttribute('cy', oy);
  }
  mapDestinationDotEl.style.display = '';
  mapDestinationDotEl.setAttribute('cx', dx);
  mapDestinationDotEl.setAttribute('cy', dy);

  if (mapRouteLineEl) {
    const isSameStation = ox === dx && oy === dy;
    mapRouteLineEl.setAttribute('d', isSameStation ? '' : `M${ox} ${oy} L${dx} ${dy}`);
  }
}

function renderSearchPrompt() {
  if (state.abortController) {
    state.abortController.abort();
    state.abortController = null;
  }
  state.querying = false;
  state.hasSearched = false;
  state.trains = [];
  state.filteredTrains = [];
  state.source = '';
  state.isMock = false;
  state.seatIsMock = false;
  state.warning = '';

  setLoadingState(false);
  trainListEl.setAttribute('aria-busy', 'false');
  resultsSummaryEl.textContent = `${getStationName(state.origin)} → ${getStationName(
    state.destination
  )}｜${formatDateWithWeekday(state.date)}｜按「查詢班次」載入資料`;
  trainListEl.innerHTML = `
    <div class="empty-state">
      <h3>路線已選好</h3>
      <p>按下「查詢班次」後，這裡會列出列車時刻與座位狀態。</p>
    </div>
  `;
  dataSourcePill.className = 'source-pill muted';
  dataSourcePill.textContent = '尚未查詢';
  dataSourceBanner.hidden = true;
  dataSourceBanner.innerHTML = '';
  updateHeroStatus();
}

/* ============================================================================
 * 28 天開賣日計算機
 * ==========================================================================*/
function renderCalculator() {
  const dateString = dateInput.value || state.date || getDefaultTravelDate();
  if (!dateString) return;

  state.date = dateString;
  const info = calculateBooking(dateString);
  const originName = getStationName(state.origin);
  const destinationName = getStationName(state.destination);

  currentBooking = {
    ...info,
    dateString,
    origin: state.origin,
    destination: state.destination,
    originName,
    destinationName,
  };

  calcDateSummaryEl.textContent = `乘車日期：${formatDateWithWeekday(dateString)}｜${originName} ➔ ${destinationName}`;
  firstOpenTimeEl.textContent = `${formatDateWithWeekday(info.firstOpen)} 00:00`;
  firstOpenNoteEl.textContent = info.weekendNote;
  secondReleaseTimeEl.textContent = `${formatDateWithWeekday(info.secondRelease)} 09:00`;

  bookingStatusBadge.className = 'booking-badge';

  if (info.past) {
    bookingStatusBadge.classList.add('past');
    bookingStatusBadge.textContent = '乘車日期已過';
  } else if (info.open) {
    bookingStatusBadge.classList.add('open');
    bookingStatusBadge.textContent = '已開放訂票';
  } else {
    bookingStatusBadge.classList.add('upcoming');
    const daysText = info.daysUntilOpen <= 1 ? '明天' : `還有 ${info.daysUntilOpen} 天`;
    bookingStatusBadge.textContent = `尚未開賣・${daysText}`;
  }

  updateRouteSummary();
}

/* ============================================================================
 * 車種與餘票呈現
 * ==========================================================================*/
function normalizeTrainType(name) {
  const text = String(name || '');
  if (/普悠瑪/.test(text)) return { type: '普悠瑪', group: 'new-tze-chiang', isReserved: true };
  if (/太魯閣/.test(text)) return { type: '太魯閣', group: 'new-tze-chiang', isReserved: true };
  if (/3000|EMU3000/i.test(text)) {
    return { type: '新自強 EMU3000', group: 'new-tze-chiang', isReserved: true };
  }
  if (/自強/.test(text)) return { type: '一般自強', group: 'tze-chiang', isReserved: true };
  if (/莒光/.test(text)) return { type: '莒光號', group: 'chu-kuang', isReserved: true };
  if (/區間快/.test(text)) return { type: '區間快', group: 'local', isReserved: false };
  if (/區間/.test(text)) return { type: '區間車', group: 'local', isReserved: false };
  if (/復興/.test(text)) return { type: '復興號', group: 'local', isReserved: false };
  return { type: text || '其他列車', group: 'other', isReserved: false };
}

function getTrainBadgeClass(train) {
  const text = `${train.trainType || ''}`;
  if (/普悠瑪/.test(text)) return 'badge-puyuma';
  if (/太魯閣/.test(text)) return 'badge-taroko';
  if (/3000|EMU3000/i.test(text)) return 'badge-emu3000';
  if (/莒光/.test(text)) return 'badge-chu-kuang';
  if (/自強/.test(text)) return 'badge-tze-chiang';
  if (train.group === 'local') return 'badge-local';
  return 'badge-other';
}

function getSeatPresentation(train) {
  if (!train.isReserved) {
    return { key: 'free', icon: '', text: '自由座（不對號）', className: 'seat-free' };
  }

  if (train.seatStatus === 'O') {
    return { key: 'available', icon: '', text: '尚有餘票', className: 'seat-available' };
  }
  if (train.seatStatus === 'L') {
    return { key: 'limited', icon: '', text: '座位較少', className: 'seat-limited' };
  }
  if (train.seatStatus === 'X') {
    return { key: 'soldout', icon: '', text: '目前已售完', className: 'seat-soldout' };
  }

  const workerText = String(train.seatStatusText || '').replace(/^⚪\s*/, '').trim();
  if (workerText && workerText !== '尚未開放訂票') {
    return { key: 'unknown', icon: '', text: workerText, className: 'seat-closed' };
  }
  return { key: 'closed', icon: '', text: '尚未開放訂票', className: 'seat-closed' };
}

function normalizeTrain(raw) {
  const trainType = String(raw.trainType || raw.trainTypeName || '列車');
  const typeInfo = normalizeTrainType(trainType);
  const dep = String(raw.dep || raw.departureTime || '');
  const arr = String(raw.arr || raw.arrivalTime || '');
  const depMinutes = timeToMinutes(dep);
  const arrMinutes = timeToMinutes(arr);

  return {
    trainNo: String(raw.trainNo || '').trim(),
    trainType: typeInfo.type || trainType,
    group: raw.group || typeInfo.group,
    isReserved:
      typeof raw.isReserved === 'boolean' ? raw.isReserved : typeInfo.isReserved,
    dep,
    arr,
    arrNextDay: Boolean(raw.arrNextDay || arrMinutes < depMinutes),
    duration:
      raw.duration ||
      minutesToDuration(
        arrMinutes >= depMinutes ? arrMinutes - depMinutes : arrMinutes + 1440 - depMinutes
      ),
    via: raw.via || '',
    startingStation: raw.startingStation || '',
    endingStation: raw.endingStation || '',
    seatStatus: ['O', 'L', 'X'].includes(raw.seatStatus) ? raw.seatStatus : null,
    seatStatusText: raw.seatStatusText || '',
    price:
      raw.price === null || raw.price === undefined || raw.price === ''
        ? null
        : Number.isFinite(Number(raw.price)) && Number(raw.price) > 0
          ? Number(raw.price)
          : null,
    seatUpdatedAt: raw.seatUpdatedAt || '',
    isMock: Boolean(raw.isMock),
    seatIsMock: Boolean(raw.seatIsMock),
    note: raw.note || '',
  };
}

function getFilteredTrains(trains) {
  const slot = timeSlotSelect.value;
  const type = trainTypeSelect.value;

  return trains.filter((train) => {
    const hour = Number(String(train.dep).split(':')[0]);
    let timeOk = true;
    if (slot === 'morning') timeOk = hour >= 6 && hour < 12;
    else if (slot === 'afternoon') timeOk = hour >= 12 && hour < 18;
    else if (slot === 'evening') timeOk = hour >= 18 && hour < 24;

    const typeOk = type === 'all' || train.group === type;
    return timeOk && typeOk;
  });
}

/* ============================================================================
 * 本機展示資料
 * ==========================================================================*/
function getLocalMockSeatStatus(trainNo, dateString, origin, destination) {
  const override = LOCAL_MOCK_SEAT_OVERRIDES[`${origin}-${destination}`]?.[String(trainNo)];
  if (override) return override;

  const hash = hashString(`${trainNo}|${dateString}|${origin}|${destination}`) % 100;
  if (hash < 45) return 'O';
  if (hash < 65) return 'L';
  return 'X';
}

function inferVia(origin, destination) {
  const originId = Number(origin);
  const destinationId = Number(destination);
  const east = (id) => id >= 6000 && id <= 7390;
  const south = (id) => id >= 4000 && id <= 5230;
  const north = (id) => id >= 900 && id <= 1250;

  if (east(originId) && east(destinationId)) return '經東部幹線';
  if ((east(originId) || east(destinationId)) && (south(originId) || south(destinationId))) {
    return '經南迴線';
  }
  if ((east(originId) || east(destinationId)) && (north(originId) || north(destinationId))) {
    return '經北迴線';
  }
  if ((north(originId) || north(destinationId)) && (south(originId) || south(destinationId))) {
    return '經西部幹線';
  }
  return '直達';
}

function generateLocalMockSchedule(origin, destination) {
  const seed = hashString(`${origin}-${destination}`);
  const templates = [
    { dep: '06:50', type: '新自強 EMU3000', baseMinutes: 210 },
    { dep: '09:35', type: '一般自強', baseMinutes: 240 },
    { dep: '12:40', type: '新自強 EMU3000', baseMinutes: 220 },
    { dep: '16:15', type: '普悠瑪', baseMinutes: 200 },
    { dep: '19:25', type: '莒光號', baseMinutes: 300 },
  ];

  return templates.map((template, index) => {
    const depMinutes = timeToMinutes(template.dep) + ((seed + index * 17) % 25);
    const durationMinutes = Math.max(
      45,
      template.baseMinutes + ((seed + index * 11) % 40) - 20
    );
    const arrMinutes = (depMinutes + durationMinutes) % 1440;
    const dep = `${String(Math.floor(depMinutes / 60) % 24).padStart(2, '0')}:${String(
      depMinutes % 60
    ).padStart(2, '0')}`;
    const arr = `${String(Math.floor(arrMinutes / 60)).padStart(2, '0')}:${String(
      arrMinutes % 60
    ).padStart(2, '0')}`;

    return {
      trainNo: String(100 + ((seed + index * 37) % 280)),
      trainType: template.type,
      dep,
      arr,
      via: inferVia(origin, destination),
    };
  });
}

function buildLocalMockPayload(origin, destination, dateString, reason) {
  const key = `${origin}-${destination}`;
  const schedule = LOCAL_MOCK_SCHEDULES[key] || generateLocalMockSchedule(origin, destination);
  const bookingOpen = isBookingOpen(dateString);
  const past = isPastDate(dateString);
  const originName = getStationName(origin);
  const destinationName = getStationName(destination);

  const trains = schedule.map((raw) => {
    const typeInfo = normalizeTrainType(raw.trainType);
    const depMinutes = timeToMinutes(raw.dep);
    let arrMinutes = timeToMinutes(raw.arr);
    let arrNextDay = false;
    if (arrMinutes < depMinutes) {
      arrMinutes += 1440;
      arrNextDay = true;
    }

    let seatStatus = null;
    let seatStatusText = '自由座（不對號）';

    if (typeInfo.isReserved) {
      if (past) {
        seatStatusText = '乘車日期已過';
      } else if (!bookingOpen) {
        seatStatusText = '尚未開放訂票';
      } else {
        seatStatus = getLocalMockSeatStatus(raw.trainNo, dateString, origin, destination);
        seatStatusText =
          seatStatus === 'O'
            ? '尚有餘票'
            : seatStatus === 'L'
              ? '座位較少'
              : '目前已售完';
      }
    }

    return {
      trainNo: String(raw.trainNo),
      trainType: typeInfo.type,
      group: typeInfo.group,
      isReserved: typeInfo.isReserved,
      dep: raw.dep,
      arr: raw.arr,
      arrNextDay,
      duration: minutesToDuration(arrMinutes - depMinutes),
      via: raw.via || inferVia(origin, destination),
      startingStation: originName,
      endingStation: destinationName,
      seatStatus,
      seatStatusText,
      price: null,
      seatUpdatedAt: '',
      isMock: true,
      seatIsMock: true,
      note: '前端內建展示班次',
    };
  });

  return {
    ok: true,
    source: 'local-mock',
    isMock: true,
    seatIsMock: true,
    bookingOpen,
    past,
    route: { origin, destination, originName, destinationName },
    date: dateString,
    firstOpenDate: getFirstOpenDate(dateString),
    count: trains.length,
    updatedAt: new Date().toISOString(),
    warning:
      reason ||
      '目前使用前端內建展示資料。部署 Cloudflare Worker 並填入 PROXY_API_URL 後，即可查台鐵即時餘票。',
    mockReason: reason || 'front-end demo mode',
    trains,
  };
}

/* ============================================================================
 * 查詢 Worker
 * ==========================================================================*/
function getProxyBaseUrl() {
  const raw = String(PROXY_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw || raw.includes('你的') || !/^https?:\/\//i.test(raw)) return '';
  return raw;
}

function isProxyConfigured() {
  return Boolean(getProxyBaseUrl());
}

async function fetchWithTimeout(url, timeoutMs, externalSignal) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const abortFromOutside = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', abortFromOutside, { once: true });
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (_) {
      data = null;
    }

    if (!response.ok) {
      const message = data?.error || `HTTP ${response.status}`;
      const error = new Error(message);
      error.status = response.status;
      error.data = data;
      throw error;
    }
    if (!data) throw new Error('Worker 回傳非 JSON 格式');
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('查詢逾時，請稍後再試');
      timeoutError.name = 'AbortError';
      throw timeoutError;
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) externalSignal.removeEventListener('abort', abortFromOutside);
  }
}

async function queryTrains(options = {}) {
  const { refresh = false, reason = 'manual' } = options;
  const dateString = dateInput.value || state.date;
  const origin = originSelect.value || state.origin;
  const destination = destinationSelect.value || state.destination;

  if (!dateString) {
    showToast('請先選擇乘車日期', 'warn');
    dateInput.focus();
    return;
  }
  if (origin === destination) {
    showToast('出發站與抵達站不可相同', 'warn');
    return;
  }

  state.date = dateString;
  state.origin = origin;
  state.destination = destination;
  state.hasSearched = true;
  state.querying = true;
  saveRoute();
  updateQuickPills();
  updateRouteSummary();
  renderCalculator();

  if (state.abortController) state.abortController.abort();
  const controller = new AbortController();
  state.abortController = controller;

  setLoadingState(true);
  renderLoading();
  updateHeroStatus();

  try {
    let payload = null;
    const proxyBase = getProxyBaseUrl();

    if (proxyBase) {
      const url = new URL(proxyBase);
      url.searchParams.set('origin', origin);
      url.searchParams.set('destination', destination);
      url.searchParams.set('date', dateString);
      if (refresh) url.searchParams.set('refresh', '1');

      payload = await fetchWithTimeout(url.toString(), 30000, controller.signal);

      if (!payload || !payload.ok || !Array.isArray(payload.trains)) {
        throw new Error(payload?.error || 'Worker 回傳格式異常');
      }
    } else {
      payload = buildLocalMockPayload(
        origin,
        destination,
        dateString,
        '尚未設定 PROXY_API_URL，目前使用前端內建展示資料。'
      );
    }

    if (controller.signal.aborted) return;

    applyPayload(payload, proxyBase ? 'worker' : 'local');
  } catch (error) {
    if (controller.signal.aborted || error.name === 'AbortError') {
      if (controller.signal.aborted) return;
    }

    const fallbackReason = isProxyConfigured()
      ? `Worker 連線失敗（${error.message}），已切換為前端展示資料。`
      : '尚未設定 PROXY_API_URL，目前使用前端內建展示資料。';
    const payload = buildLocalMockPayload(origin, destination, dateString, fallbackReason);

    if (!controller.signal.aborted) {
      applyPayload(payload, 'local');
      showToast('即時連線失敗，已使用展示資料，畫面不會中斷', 'warn');
    }
  } finally {
    if (state.abortController === controller) {
      state.abortController = null;
      state.querying = false;
      setLoadingState(false);
      updateHeroStatus();
      renderSourceDisplay();
    }
  }
}

function applyPayload(payload, mode) {
  state.trains = (payload.trains || []).map(normalizeTrain).filter((train) => train.trainNo);
  state.source =
    payload.source || (mode === 'local' ? 'local-mock' : isProxyConfigured() ? 'tdx' : 'local-mock');
  state.isMock = Boolean(payload.isMock);
  state.seatIsMock = Boolean(payload.seatIsMock);
  state.bookingOpen = payload.bookingOpen !== false;
  state.past = Boolean(payload.past);
  state.warning = payload.warning || payload.mockReason || '';
  state.lastUpdatedAt = payload.updatedAt || new Date().toISOString();

  if (payload.route?.originName) {
    // Worker 回傳的名稱可作為輔助，但畫面仍以本地車站表為準
  }

  renderResults();
  updateHeroStatus();
  renderSourceDisplay();
}

function setLoadingState(loading) {
  searchSubmitBtn.disabled = loading;
  searchSubmitBtn.innerHTML = loading ? '查詢中…' : '查詢班次 <span aria-hidden="true">→</span>';
  refreshAllBtn.disabled = loading;
  if (loading) {
    dataSourcePill.className = 'source-pill loading';
    dataSourcePill.textContent = '查詢中';
  }
}

function renderLoading() {
  resultsSummaryEl.textContent = `${getStationName(state.origin)} → ${getStationName(state.destination)}，正在查詢…`;
  trainListEl.setAttribute('aria-busy', 'true');
  trainListEl.innerHTML = `
    <div class="loading-panel">
      <div class="spinner" aria-hidden="true"></div>
      <h3>正在查詢列車資料</h3>
      <p>通常需要幾秒鐘，請稍候。</p>
    </div>
  `;
  dataSourceBanner.hidden = true;
}

/* ============================================================================
 * 班次渲染
 * ==========================================================================*/
function renderResults() {
  if (!state.hasSearched) {
    renderSearchPrompt();
    return;
  }

  const filtered = getFilteredTrains(state.trains);
  state.filteredTrains = filtered;

  trainListEl.setAttribute('aria-busy', 'false');
  updateResultsSummary(filtered);
  renderSourceDisplay();

  if (state.trains.length === 0) {
    trainListEl.innerHTML = `
      <div class="empty-state">
        <h3>這個日期沒有直達班次</h3>
        <p>可以換個日期，或試試附近的車站。</p>
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    trainListEl.innerHTML = `
      <div class="empty-state">
        <h3>沒有符合的班次</h3>
        <p>調整時段或車種條件，再看看其他班次。</p>
      </div>
    `;
    return;
  }

  trainListEl.innerHTML = filtered.map(renderTrainCard).join('');
}

function updateResultsSummary(filtered) {
  const sourceLabel = getSourceLabel(state.source, state.isMock, state.seatIsMock);
  const filterActive =
    timeSlotSelect.value !== 'all' || trainTypeSelect.value !== 'all';
  const filterText = filterActive ? '（已套用篩選）' : '';

  resultsSummaryEl.textContent = `${getStationName(state.origin)} ➔ ${getStationName(
    state.destination
  )}｜${formatDateWithWeekday(state.date)}｜${sourceLabel}｜顯示 ${filtered.length} / ${
    state.trains.length
  } 班${filterText}`;
}

function renderTrainCard(train) {
  const originName = getStationName(state.origin);
  const destinationName = getStationName(state.destination);
  const seat = getSeatPresentation(train);
  const badgeClass = getTrainBadgeClass(train);
  const isWatched = isTrainInWatchlist(train);
  const priceTag =
    train.price !== null && Number.isFinite(train.price)
      ? `<span class="price-tag">NT$ ${Number(train.price).toLocaleString('zh-TW')}</span>`
      : '';
  const mockTag = train.isMock
    ? '<span class="mock-tag">示意班次</span>'
    : train.seatIsMock
      ? '<span class="mock-tag">示意餘票</span>'
      : '';
  const nextDayTag = train.arrNextDay ? '<sup class="next-day">+1</sup>' : '';

  const updatedText = train.seatUpdatedAt
    ? `餘票更新 ${formatIsoTime(train.seatUpdatedAt)}`
    : train.seatIsMock
      ? state.source === 'local-mock'
        ? '展示資料狀態'
        : '備援模擬狀態'
      : '';

  const watchButton = train.isReserved
    ? isWatched
      ? `<button type="button" class="btn btn-watch is-watched" disabled>已加入盯票</button>`
      : `<button type="button" class="btn btn-secondary add-watch-btn" data-train-no="${escapeHtml(
          train.trainNo
        )}">＋ 加入盯票</button>`
    : `<span class="free-seat-note">自由座，不需劃位</span>`;

  return `
    <article class="train-card ${seat.className}" data-train-no="${escapeHtml(train.trainNo)}">
      <div class="train-main">
        <div class="train-top">
          <div class="train-id">
            <span class="train-no">${escapeHtml(train.trainNo)} 次</span>
            <span class="train-badge ${badgeClass}">${escapeHtml(train.trainType)}</span>
            ${train.via ? `<span class="via-tag">${escapeHtml(train.via)}</span>` : ''}
            ${mockTag}
            ${priceTag}
          </div>
          <span class="seat-updated">${escapeHtml(updatedText)}</span>
        </div>

        <div class="train-schedule">
          <div class="time-block">
            <strong class="time-val">${escapeHtml(train.dep)}</strong>
            <span class="station-name">${escapeHtml(originName)}</span>
          </div>

          <div class="route-line">
            <span class="duration-text">${escapeHtml(train.duration)}</span>
            <div class="line" aria-hidden="true">
              <span class="train-dot">🚆</span>
            </div>
          </div>

          <div class="time-block">
            <strong class="time-val">${escapeHtml(train.arr)}${nextDayTag}</strong>
            <span class="station-name">${escapeHtml(destinationName)}</span>
          </div>
        </div>

        <div class="train-bottom">
          <span class="seat-badge ${seat.className}">
            <span class="seat-icon" aria-hidden="true">${seat.icon}</span>
            <span>${escapeHtml(seat.text)}</span>
          </span>
        </div>
      </div>

      <div class="train-actions">
        <button type="button" class="btn btn-primary refresh-seat-btn" data-train-no="${escapeHtml(
          train.trainNo
        )}">
          查餘票
        </button>
        ${watchButton}
        <button type="button" class="btn btn-secondary add-calendar-btn" data-train-no="${escapeHtml(
          train.trainNo
        )}" aria-label="將 ${escapeHtml(train.trainNo)} 次行程加入日曆" title="下載 .ics 檔，可匯入 Google／Apple／Outlook 日曆">
          加入日曆
        </button>
        <a class="official-link" href="${OFFICIAL_BOOKING_URL}" target="_blank" rel="noopener noreferrer">
          台鐵官網訂票 ↗
        </a>
      </div>
    </article>
  `;
}

function getSourceLabel(source, isMock, seatIsMock) {
  if (!source) return '尚未查詢';
  if (source === 'local-mock') return '示意資料';
  if (source === 'mock') return '備用資料';
  if (source === 'tdx+timetable') return '即時班次／示意餘票';
  if (source === 'cache') return '即時資料（快取）';
  if (source === 'tdx') return 'TDX 即時資料';
  if (seatIsMock) return '即時班次／示意餘票';
  if (isMock) return '備用資料';
  return '資料來源';
}

function updateHeroStatus() {
  heroStatusEl.className = 'hero-status';

  if (state.querying) {
    heroStatusEl.classList.add('querying');
    heroStatusEl.innerHTML = '<span class="status-dot"></span>查詢中';
    return;
  }

  if (state.source === 'local-mock') {
    heroStatusEl.classList.add('demo');
    heroStatusEl.innerHTML = '<span class="status-dot"></span>示意資料';
    return;
  }

  if (state.isMock || state.seatIsMock) {
    heroStatusEl.classList.add('mock');
    heroStatusEl.innerHTML = '<span class="status-dot"></span>暫用備用資料';
    return;
  }

  if (state.trains.length > 0) {
    heroStatusEl.classList.add('live');
    heroStatusEl.innerHTML = '<span class="status-dot"></span>資料已更新';
    return;
  }

  heroStatusEl.innerHTML = '<span class="status-dot"></span>準備查詢';
}

function renderSourceDisplay() {
  const sourceLabel = getSourceLabel(state.source, state.isMock, state.seatIsMock);
  dataSourcePill.className = 'source-pill';

  if (state.source === 'local-mock') {
    dataSourcePill.classList.add('local');
  } else if (state.isMock || state.seatIsMock) {
    dataSourcePill.classList.add('mock');
  } else if (state.trains.length > 0) {
    dataSourcePill.classList.add('live');
  } else {
    dataSourcePill.classList.add('muted');
  }
  dataSourcePill.textContent = sourceLabel;

  if (state.source === 'local-mock') {
    dataSourceBanner.hidden = false;
    dataSourceBanner.className = 'source-banner banner-local';
    dataSourceBanner.innerHTML = `
      <strong>目前顯示示意資料</strong>
      <span>${escapeHtml(
        state.warning ||
          '尚未連接即時資料，畫面內容僅供操作示範。'
      )}</span>
    `;
    return;
  }

  if (state.isMock || state.seatIsMock) {
    dataSourceBanner.hidden = false;
    dataSourceBanner.className = 'source-banner banner-mock';
    dataSourceBanner.innerHTML = `
      <strong>部分資料暫時無法更新</strong>
      <span>${escapeHtml(
        state.warning ||
          '目前顯示備用資料，請以台鐵訂票系統的結果為準。'
      )}</span>
    `;
    return;
  }

  dataSourceBanner.hidden = true;
  dataSourceBanner.innerHTML = '';
}

/* ============================================================================
 * 單一班次重新整理餘票
 * ==========================================================================*/
async function refreshSingleTrain(trainNo) {
  const train = state.trains.find((item) => item.trainNo === String(trainNo));
  if (!train) return;
  if (!train.isReserved) {
    showToast('這班是自由座，不需要訂票', 'info');
    return;
  }

  const button = Array.from(document.querySelectorAll('.refresh-seat-btn')).find(
    (btn) => btn.dataset.trainNo === String(trainNo)
  );
  if (button) {
    button.disabled = true;
    button.classList.add('is-loading');
    button.textContent = '查詢中…';
  }

  try {
    const proxyBase = getProxyBaseUrl();
    let result = null;

    if (proxyBase) {
      const url = new URL(proxyBase);
      url.searchParams.set('origin', state.origin);
      url.searchParams.set('destination', state.destination);
      url.searchParams.set('date', state.date);
      url.searchParams.set('trainNo', String(trainNo));
      url.searchParams.set('refresh', '1');
      result = await fetchWithTimeout(url.toString(), 25000);
      if (!result || !result.ok) throw new Error(result?.error || '餘票查詢失敗');
    } else {
      const status = isBookingOpen(state.date)
        ? getLocalMockSeatStatus(trainNo, state.date, state.origin, state.destination)
        : null;
      result = {
        ok: true,
        isMock: true,
        seatIsMock: true,
        seatStatus: status,
        seatStatusText:
          status === 'O'
            ? '尚有餘票'
            : status === 'L'
              ? '座位較少'
              : status === 'X'
                ? '目前已售完'
                : '尚未開放訂票',
        updatedAt: new Date().toISOString(),
      };
    }

    train.seatStatus = ['O', 'L', 'X'].includes(result.seatStatus) ? result.seatStatus : null;
    train.seatStatusText = result.seatStatusText || '';
    train.seatIsMock = Boolean(result.seatIsMock);
    train.seatUpdatedAt = result.updatedAt || new Date().toISOString();

    updateWatchlistSeatStatus(train.trainNo, train.seatStatus, train.seatStatusText);

    renderResults();
    showToast(
      result.isMock
        ? `第 ${trainNo} 次已更新（模擬餘票）`
        : `第 ${trainNo} 次餘票已更新`,
      result.isMock ? 'warn' : 'success'
    );
  } catch (error) {
    showToast(`第 ${trainNo} 次餘票查詢失敗：${error.message}`, 'error');
    renderResults();
  }
}

/* ============================================================================
 * 盯票清單
 * ==========================================================================*/
function getWatchlistKey(dateString, trainNo, origin, destination) {
  return `${dateString}_${trainNo}_${origin}_${destination}`;
}

function getDemoWatchlist() {
  const dateString = getDefaultTravelDate();
  return [
    {
      id: getWatchlistKey(dateString, '308', '6240', '4440'),
      date: dateString,
      origin: '6240',
      destination: '4440',
      originName: '志學',
      destinationName: '鳳山',
      trainNo: '308',
      trainType: '新自強 EMU3000',
      group: 'new-tze-chiang',
      dep: '08:12',
      arr: '12:48',
      seatStatus: 'X',
      seatStatusText: '目前已售完',
      status: 'hunting',
      note: '週五返鄉首選，鎖定二次釋票 09:00',
      createdAt: Date.now(),
    },
    {
      id: getWatchlistKey(dateString, '421', '6240', '1000'),
      date: dateString,
      origin: '6240',
      destination: '1000',
      originName: '志學',
      destinationName: '臺北',
      trainNo: '421',
      trainType: '普悠瑪',
      group: 'new-tze-chiang',
      dep: '10:55',
      arr: '13:34',
      seatStatus: 'O',
      seatStatusText: '尚有餘票',
      status: 'booked',
      note: '已搶到靠窗座位！',
      createdAt: Date.now(),
    },
  ];
}

function isValidWatchItem(item) {
  return Boolean(
    item &&
      item.id &&
      item.date &&
      item.trainNo &&
      item.origin &&
      item.destination
  );
}

function loadWatchlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.watchlist);
    if (raw === null) {
      const demo = getDemoWatchlist();
      localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(demo));
      return demo;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidWatchItem) : [];
  } catch (_) {
    return getDemoWatchlist();
  }
}

function saveWatchlist(list) {
  watchlist = Array.isArray(list) ? list : [];
  try {
    localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist));
  } catch (_) {
    // ignore storage errors
  }
}

function isTrainInWatchlist(train) {
  const id = getWatchlistKey(state.date, train.trainNo, state.origin, state.destination);
  return watchlist.some((item) => item.id === id);
}

function addToWatchlist(train) {
  const item = {
    id: getWatchlistKey(state.date, train.trainNo, state.origin, state.destination),
    date: state.date,
    origin: state.origin,
    destination: state.destination,
    originName: getStationName(state.origin),
    destinationName: getStationName(state.destination),
    trainNo: train.trainNo,
    trainType: train.trainType,
    group: train.group,
    dep: train.dep,
    arr: train.arr,
    seatStatus: train.seatStatus,
    seatStatusText: train.seatStatusText,
    status: 'hunting',
    note: '',
    createdAt: Date.now(),
  };

  if (watchlist.some((existing) => existing.id === item.id)) {
    showToast('這班已經在盯票清單中', 'info');
    return;
  }

  const next = [item, ...watchlist];
  saveWatchlist(next);
  renderWatchlist();
  renderResults();
  showToast(`已加入盯票：第 ${train.trainNo} 次 ${item.originName} ➔ ${item.destinationName}`, 'success');
}

function updateWatchlistItem(id, patch) {
  const index = watchlist.findIndex((item) => item.id === id);
  if (index < 0) return null;
  watchlist[index] = { ...watchlist[index], ...patch };
  saveWatchlist(watchlist);
  return watchlist[index];
}

function updateWatchlistSeatStatus(trainNo, seatStatus, seatStatusText) {
  let changed = false;
  watchlist = watchlist.map((item) => {
    if (
      item.trainNo === String(trainNo) &&
      item.date === state.date &&
      item.origin === state.origin &&
      item.destination === state.destination
    ) {
      changed = true;
      return { ...item, seatStatus, seatStatusText };
    }
    return item;
  });
  if (changed) {
    saveWatchlist(watchlist);
    renderWatchlist();
  }
}

function renderWatchlist() {
  watchlistCountEl.textContent = String(watchlist.length);

  if (watchlist.length === 0) {
    watchlistContainer.innerHTML = `
      <div class="empty-state">
        <h3>還沒有盯票的班次</h3>
        <p>在上方班次旁選「加入盯票」，就能把它記在這裡。</p>
      </div>
    `;
    return;
  }

  watchlistContainer.innerHTML = watchlist
    .map((item) => {
      const isReserved = item.group !== 'local' && item.group !== 'other';
      const seat = getSeatPresentation({
        isReserved,
        seatStatus: item.seatStatus,
        seatStatusText: item.seatStatusText,
      });

      return `
        <article class="watch-item status-${escapeHtml(item.status || 'hunting')}" data-id="${escapeHtml(
          item.id
        )}">
          <div class="watch-main">
            <div class="watch-route">${escapeHtml(item.originName)} ➔ ${escapeHtml(
              item.destinationName
            )}</div>
            <div class="watch-train">
              第 ${escapeHtml(item.trainNo)} 次｜${escapeHtml(item.trainType || '列車')}｜${escapeHtml(
                item.dep
              )} ➔ ${escapeHtml(item.arr)}
            </div>
            <div class="watch-date">${formatDateWithWeekday(item.date)}</div>
          </div>

          <div class="watch-seat">
            <span class="seat-badge ${seat.className}">
              <span class="seat-icon" aria-hidden="true">${seat.icon}</span>
              <span>${escapeHtml(seat.text)}</span>
            </span>
          </div>

          <div class="watch-status">
            <select class="watch-status-select status-${escapeHtml(
              item.status || 'hunting'
            )}" data-id="${escapeHtml(item.id)}" aria-label="搶票狀態">
              <option value="hunting" ${item.status === 'hunting' ? 'selected' : ''}>持續留意</option>
              <option value="booked" ${item.status === 'booked' ? 'selected' : ''}>已訂到</option>
              <option value="failed" ${item.status === 'failed' ? 'selected' : ''}>不再等候</option>
            </select>
            <button type="button" class="watch-recheck-btn btn btn-ghost btn-sm" data-id="${escapeHtml(
              item.id
            )}">重查</button>
          </div>

          <div class="watch-note">
            <input
              type="text"
              class="watch-note-input"
              data-id="${escapeHtml(item.id)}"
              value="${escapeHtml(item.note || '')}"
              placeholder="輸入備註（例如：週五下課趕這班）"
              aria-label="盯票備註"
            >
          </div>

          <button type="button" class="watch-delete-btn" data-id="${escapeHtml(
            item.id
          )}" aria-label="刪除盯票項目">刪除</button>
        </article>
      `;
    })
    .join('');
}

async function recheckWatchItem(id) {
  const item = watchlist.find((entry) => entry.id === id);
  if (!item) return;

  const button = watchlistContainer.querySelector(
    `.watch-recheck-btn[data-id="${id}"]`
  );
  if (button) {
    button.disabled = true;
    button.textContent = '查詢中...';
  }

  try {
    const proxyBase = getProxyBaseUrl();
    let result = null;

    if (proxyBase) {
      const url = new URL(proxyBase);
      url.searchParams.set('origin', item.origin);
      url.searchParams.set('destination', item.destination);
      url.searchParams.set('date', item.date);
      url.searchParams.set('trainNo', item.trainNo);
      url.searchParams.set('refresh', '1');
      result = await fetchWithTimeout(url.toString(), 25000);
      if (!result || !result.ok) throw new Error(result?.error || '查詢失敗');
    } else {
      const status = isBookingOpen(item.date)
        ? getLocalMockSeatStatus(item.trainNo, item.date, item.origin, item.destination)
        : null;
      result = {
        ok: true,
        isMock: true,
        seatIsMock: true,
        seatStatus: status,
        seatStatusText:
          status === 'O'
            ? '尚有餘票'
            : status === 'L'
              ? '座位較少'
              : status === 'X'
                ? '目前已售完'
                : '尚未開放訂票',
        updatedAt: new Date().toISOString(),
      };
    }

    updateWatchlistItem(id, {
      seatStatus: ['O', 'L', 'X'].includes(result.seatStatus) ? result.seatStatus : null,
      seatStatusText: result.seatStatusText || '',
    });
    renderWatchlist();
    showToast(
      result.isMock
        ? `第 ${item.trainNo} 次已重查（模擬餘票）`
        : `第 ${item.trainNo} 次餘票已更新`,
      result.isMock ? 'warn' : 'success'
    );
  } catch (error) {
    showToast(`重查失敗：${error.message}`, 'error');
    renderWatchlist();
  }
}

/* ============================================================================
 * 搶票提醒
 * ==========================================================================*/
async function copyReminder() {
  if (!currentBooking) {
    showToast('請先選擇乘車日期', 'warn');
    return;
  }

  const text = [
    '【東華返鄉快車｜台鐵搶票提醒】',
    `路線：${currentBooking.originName} ➔ ${currentBooking.destinationName}`,
    `乘車日期：${formatDateWithWeekday(currentBooking.travelDate)}`,
    `首波開賣：${formatDateWithWeekday(currentBooking.firstOpen)} 00:00`,
    `撿漏黃金時間：${formatDateWithWeekday(currentBooking.secondRelease)} 09:00（逾期未付款釋票）`,
    '提醒：開賣後第 2 天 09:00 記得上線撿漏，熱門班次通常很快被掃光。',
    `台鐵訂票：${OFFICIAL_BOOKING_URL}`,
  ].join('\n');

  const success = await copyText(text);
  showToast(success ? '提醒已複製' : '複製失敗，請手動選取文字', success ? 'success' : 'error');
}

/* ============================================================================
 * 新手教學彈窗
 * ==========================================================================*/
function markGuideSeen() {
  try {
    localStorage.setItem(STORAGE_KEYS.guideSeen, '1');
  } catch (_) {
    // ignore
  }
}

function isFirstGuideVisit() {
  try {
    return !localStorage.getItem(STORAGE_KEYS.guideSeen);
  } catch (_) {
    return false;
  }
}

function openGuideModal() {
  if (!guideModal) return;

  if (!guideModal.open) {
    if (typeof guideModal.showModal === 'function') {
      guideModal.showModal();
    } else {
      guideModal.setAttribute('open', '');
    }
  }

  const inner = guideModal.querySelector('.guide-modal-inner');
  if (inner) inner.scrollTop = 0;
  document.body.classList.add('modal-open');
  markGuideSeen();
}

function closeGuideModal() {
  if (!guideModal) return;

  if (typeof guideModal.close === 'function') {
    if (guideModal.open) guideModal.close();
  } else {
    guideModal.removeAttribute('open');
  }
  document.body.classList.remove('modal-open');
}

/* ============================================================================
 * 事件綁定
 * ==========================================================================*/
function bindEvents() {
  for (const button of quickPillBtns) {
    button.addEventListener('click', () => {
      const changed = setRoute(button.dataset.origin, button.dataset.destination, {
        save: true,
        query: false,
      });
      if (changed) renderSearchPrompt();
    });
  }

  swapBtn.addEventListener('click', () => {
    const nextOrigin = state.destination;
    const nextDestination = state.origin;
    setRoute(nextOrigin, nextDestination, { save: true, query: false });
    showToast('已互換起訖站，按「查詢班次」載入結果', 'info');
    renderSearchPrompt();
  });

  originSelect.addEventListener('change', () => {
    const nextOrigin = originSelect.value;
    if (nextOrigin === destinationSelect.value) {
      showToast('出發站與抵達站不可相同', 'warn');
      originSelect.value = state.origin;
      return;
    }
    state.origin = nextOrigin;
    saveRoute();
    updateQuickPills();
    updateRouteSummary();
    renderCalculator();
    renderSearchPrompt();
  });

  destinationSelect.addEventListener('change', () => {
    const nextDestination = destinationSelect.value;
    if (nextDestination === originSelect.value) {
      showToast('出發站與抵達站不可相同', 'warn');
      destinationSelect.value = state.destination;
      return;
    }
    state.destination = nextDestination;
    saveRoute();
    updateQuickPills();
    updateRouteSummary();
    renderCalculator();
    renderSearchPrompt();
  });

  dateInput.addEventListener('change', () => {
    if (!dateInput.value) return;
    state.date = dateInput.value;
    renderCalculator();
    updateRouteSummary();
    renderSearchPrompt();
  });

  timeSlotSelect.addEventListener('change', renderResults);
  trainTypeSelect.addEventListener('change', renderResults);

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    queryTrains({ reason: 'submit' });
  });

  refreshAllBtn.addEventListener('click', () => {
    queryTrains({ refresh: true, reason: 'refresh-all' });
  });

  copyReminderBtn.addEventListener('click', copyReminder);

  for (const copyBtn of document.querySelectorAll('.copy-chip[data-copy]')) {
    copyBtn.addEventListener('click', async () => {
      const success = await copyText(copyBtn.dataset.copy || '');
      showToast(success ? '已複製' : '複製失敗，請手動選取文字', success ? 'success' : 'error');
    });
  }

  if (guideModal) {
    for (const openBtn of document.querySelectorAll('[data-open-guide]')) {
      openBtn.addEventListener('click', openGuideModal);
    }
    guideCloseBtn?.addEventListener('click', closeGuideModal);
    guideDoneBtn?.addEventListener('click', closeGuideModal);
    guideModal.addEventListener('click', (event) => {
      if (event.target === guideModal) closeGuideModal();
    });
    guideModal.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
    });
  }

  trainListEl.addEventListener('click', (event) => {
    const calendarBtn = event.target.closest('.add-calendar-btn');
    if (calendarBtn) {
      event.preventDefault();
      const train = state.trains.find((item) => item.trainNo === calendarBtn.dataset.trainNo);
      if (train) downloadTrainIcs(train);
      return;
    }

    const refreshBtn = event.target.closest('.refresh-seat-btn');
    if (refreshBtn) {
      event.preventDefault();
      refreshSingleTrain(refreshBtn.dataset.trainNo);
      return;
    }

    const addBtn = event.target.closest('.add-watch-btn');
    if (addBtn) {
      event.preventDefault();
      const train = state.trains.find((item) => item.trainNo === addBtn.dataset.trainNo);
      if (train) addToWatchlist(train);
    }
  });

  watchlistContainer.addEventListener('change', (event) => {
    const statusSelect = event.target.closest('.watch-status-select');
    if (statusSelect) {
      const id = statusSelect.dataset.id;
      const nextStatus = statusSelect.value;
      updateWatchlistItem(id, { status: nextStatus });
      renderWatchlist();
      showToast('已更新盯票狀態', 'success');
      return;
    }

    const noteInput = event.target.closest('.watch-note-input');
    if (noteInput) {
      window.clearTimeout(noteSaveTimers.get(noteInput.dataset.id));
      updateWatchlistItem(noteInput.dataset.id, { note: noteInput.value.trim() });
    }
  });

  watchlistContainer.addEventListener('input', (event) => {
    const noteInput = event.target.closest('.watch-note-input');
    if (!noteInput) return;
    const id = noteInput.dataset.id;
    window.clearTimeout(noteSaveTimers.get(id));
    const timer = window.setTimeout(() => {
      updateWatchlistItem(id, { note: noteInput.value.trim() });
    }, 500);
    noteSaveTimers.set(id, timer);
  });

  watchlistContainer.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('.watch-delete-btn');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      const item = watchlist.find((entry) => entry.id === id);
      if (!item) return;
      if (!window.confirm(`確定要刪除第 ${item.trainNo} 次的盯票項目嗎？`)) return;
      saveWatchlist(watchlist.filter((entry) => entry.id !== id));
      renderWatchlist();
      renderResults();
      showToast('已從盯票清單移除', 'info');
      return;
    }

    const recheckBtn = event.target.closest('.watch-recheck-btn');
    if (recheckBtn) {
      event.preventDefault();
      recheckWatchItem(recheckBtn.dataset.id);
    }
  });

  resetDemoBtn.addEventListener('click', () => {
    saveWatchlist(getDemoWatchlist());
    renderWatchlist();
    renderResults();
    showToast('已重置為示範盯票清單', 'success');
  });

  clearWatchlistBtn.addEventListener('click', () => {
    if (!window.confirm('確定要清空所有盯票項目嗎？此動作無法復原。')) return;
    saveWatchlist([]);
    renderWatchlist();
    renderResults();
    showToast('已清空盯票清單', 'info');
  });
}

/* ============================================================================
 * 初始化
 * ==========================================================================*/
function init() {
  populateStationSelect(originSelect);
  populateStationSelect(destinationSelect);

  const savedRoute = loadSavedRoute();
  state.origin = savedRoute.origin;
  state.destination = savedRoute.destination;

  const today = taiwanDateString();
  dateInput.min = today;
  dateInput.max = addDaysToDateString(today, 60);

  state.date = getDefaultTravelDate();
  if (state.date < dateInput.min) state.date = dateInput.min;
  if (state.date > dateInput.max) state.date = dateInput.max;
  dateInput.value = state.date;

  originSelect.value = state.origin;
  destinationSelect.value = state.destination;

  updateQuickPills();
  updateRouteSummary();
  renderCalculator();

  watchlist = loadWatchlist();
  renderWatchlist();

  updateHeroStatus();
  renderSourceDisplay();

  bindEvents();

  if (isFirstGuideVisit()) openGuideModal();
}

init();
