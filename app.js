'use strict';
/* 八字命盤：純前端、無外部依賴。
   曆法來源與授權說明見 README.md：農曆採 1900–2100 曆表數據（曆法事實數據，
   以位元編碼內嵌）；節氣交節時刻以太陽視黃經天文公式（Meeus 低精度公式，
   自行實作）求解，誤差約數分鐘內。所有排盤邏輯為本站自寫。 */
const GAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const GAN_WX = ['木','木','火','火','土','土','金','金','水','水'];
const ZHI_WX = ['水','土','木','木','土','火','火','土','金','金','土','水'];
const WX_LIST = ['木','火','土','金','水'];
const WX_COLOR = {'木':'#1e7d32','火':'#c62828','土':'#795548','金':'#e65100','水':'#1565c0'};
const SHENG = {'木':'火','火':'土','土':'金','金':'水','水':'木'};   // 我生
const KE = {'木':'土','土':'水','水':'火','火':'金','金':'木'};     // 我剋
const CANG = { // 地支藏干（本氣、中氣、餘氣）
  '子':['癸'],'丑':['己','癸','辛'],'寅':['甲','丙','戊'],'卯':['乙'],
  '辰':['戊','乙','癸'],'巳':['丙','戊','庚'],'午':['丁','己'],'未':['己','丁','乙'],
  '申':['庚','壬','戊'],'酉':['辛'],'戌':['戊','辛','丁'],'亥':['壬','甲']};
const NAYIN = ['海中金','海中金','爐中火','爐中火','大林木','大林木','路旁土','路旁土','劍鋒金','劍鋒金',
'山頭火','山頭火','澗下水','澗下水','城頭土','城頭土','白蠟金','白蠟金','楊柳木','楊柳木',
'泉中水','泉中水','屋上土','屋上土','霹靂火','霹靂火','松柏木','松柏木','長流水','長流水',
'沙中金','沙中金','山下火','山下火','平地木','平地木','壁上土','壁上土','金箔金','金箔金',
'覆燈火','覆燈火','天河水','天河水','大驛土','大驛土','釵釧金','釵釧金','桑柘木','桑柘木',
'大溪水','大溪水','沙中土','沙中土','天上火','天上火','石榴木','石榴木','大海水','大海水'];
const CHANGSHENG = ['長生','沐浴','冠帶','臨官','帝旺','衰','病','死','墓','絕','胎','養'];
const CS_START = {'甲':'亥','乙':'午','丙':'寅','丁':'酉','戊':'寅','己':'酉','庚':'巳','辛':'子','壬':'申','癸':'卯'};
const LUNAR_MONTH_NAME = ['正','二','三','四','五','六','七','八','九','十','冬','臘'];
const LUNAR_DAY_NAME = ['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十',
'十一','十二','十三','十四','十五','十六','十七','十八','十九','二十',
'廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];

/* 農曆曆表 1900–2100：每值編碼該年閏月位置與各月大小（曆法事實數據）。
   編碼：低 4 位元 = 閏月月份（0 無閏）；第 16 位元 = 閏月大小（1 大 30 天）；
   其餘位元由高至低依序為正月至臘月大小（1 大 30 天、0 小 29 天）。 */
const LUNAR_INFO = [
0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,
0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,
0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,
0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,
0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,
0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,
0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,
0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,
0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,
0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x055c0,0x0ab60,0x096d5,0x092e0,
0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,
0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,
0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,
0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,
0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,
0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,
0x0a2e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,
0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,
0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,
0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,
0x0d520];
const LUNAR_BASE_UTC = Date.UTC(1900, 0, 31); // 1900-01-31 = 農曆 1900 年正月初一
const DAY_MS = 86400000;
const mod = (a, n) => ((a % n) + n) % n;

function leapMonthOf(year) { return LUNAR_INFO[year - 1900] & 0xf; }
function leapDaysOf(year) {
  if (!leapMonthOf(year)) return 0;
  return (LUNAR_INFO[year - 1900] & 0x10000) ? 30 : 29;
}
function lunarMonthDays(year, month) {
  return (LUNAR_INFO[year - 1900] & (0x10000 >> month)) ? 30 : 29;
}
function lunarYearDays(year) {
  let sum = 348, info = LUNAR_INFO[year - 1900];
  for (let bit = 0x8000; bit > 0x8; bit >>= 1) if (info & bit) sum += 1;
  return sum + leapDaysOf(year);
}
function solarToLunar(y, m, d) {
  let offset = Math.round((Date.UTC(y, m - 1, d) - LUNAR_BASE_UTC) / DAY_MS);
  if (offset < 0) return null;
  let year = 1900, days;
  while (year <= 2100 && offset >= (days = lunarYearDays(year))) { offset -= days; year++; }
  if (year > 2100) return null;
  const leap = leapMonthOf(year);
  let month = 1, isLeap = false;
  while (month <= 12) {
    let md = isLeap ? leapDaysOf(year) : lunarMonthDays(year, month);
    if (offset < md) break;
    offset -= md;
    if (leap === month && !isLeap) { isLeap = true; }
    else { isLeap = false; month++; }
  }
  return {year, month, day: offset + 1, isLeap};
}
function lunarToSolar(year, month, day, isLeap) {
  if (year < 1900 || year > 2100) return {error: '農曆年需在 1900–2100 之間'};
  if (month < 1 || month > 12) return {error: '農曆月需在 1–12 之間'};
  const leap = leapMonthOf(year);
  if (isLeap && leap !== month) {
    return {error: leap ? `${year} 年閏的是${LUNAR_MONTH_NAME[leap-1]}月，沒有閏${LUNAR_MONTH_NAME[month-1]}月`
                         : `${year} 年沒有閏月`};
  }
  const md = isLeap ? leapDaysOf(year) : lunarMonthDays(year, month);
  if (day < 1 || day > md) {
    return {error: `${year} 年${isLeap ? '閏' : ''}${LUNAR_MONTH_NAME[month-1]}月只有 ${md} 天，沒有第 ${day} 天`};
  }
  let offset = 0;
  for (let y = 1900; y < year; y++) offset += lunarYearDays(y);
  for (let m = 1; m < month; m++) {
    offset += lunarMonthDays(year, m);
    if (leap === m) offset += leapDaysOf(year);
  }
  if (isLeap) offset += lunarMonthDays(year, month);
  offset += day - 1;
  const t = new Date(LUNAR_BASE_UTC + offset * DAY_MS);
  return {year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate()};
}
function lunarLabel(l) {
  if (!l) return '—';
  const gz = GAN[mod(l.year - 4, 10)] + ZHI[mod(l.year - 4, 12)];
  return `${gz}年${l.isLeap ? '閏' : ''}${LUNAR_MONTH_NAME[l.month-1]}月${LUNAR_DAY_NAME[l.day-1]}`;
}
function isLeapYear(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
function solarMonthDays(y, m) { return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
function validateSolar(y, m, d, h, min) {
  if (![y, m, d].every(Number.isFinite)) return '請填年、月、日';
  if (y < 1900 || y > 2100) return '年份需在 1900–2100 之間';
  if (m < 1 || m > 12) return '月份需在 1–12 之間';
  const md = solarMonthDays(y, m);
  if (d < 1 || d > md) return `${y} 年 ${m} 月只有 ${md} 天，沒有 ${d} 日`;
  if (h != null && (h < 0 || h > 23)) return '時需在 0–23 之間';
  if (min != null && (min < 0 || min > 59)) return '分需在 0–59 之間';
  return '';
}

/* ---- 節氣：太陽視黃經（Meeus 低精度公式，自行實作）---- */
function sunApparentLongitude(msUtc) {
  const jd = msUtc / DAY_MS + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const L0 = mod(280.46646 + T * (36000.76983 + 0.0003032 * T), 360);
  const M = mod(357.52911 + T * (35999.05029 - 0.0001537 * T), 360);
  const Mr = M * Math.PI / 180;
  const C = (1.914602 - T * (0.004817 + 0.000014 * T)) * Math.sin(Mr)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr)
          + 0.000289 * Math.sin(3 * Mr);
  const omega = 125.04 - 1934.136 * T;
  return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(omega * Math.PI / 180), 360);
}
const JIE = [ // [名稱, 太陽黃經, 月支, 約略月, 約略日]
  ['立春',315,'寅',2,4],['驚蟄',345,'卯',3,6],['清明',15,'辰',4,5],['立夏',45,'巳',5,6],
  ['芒種',75,'午',6,6],['小暑',105,'未',7,7],['立秋',135,'申',8,8],['白露',165,'酉',9,8],
  ['寒露',195,'戌',10,8],['立冬',225,'亥',11,7],['大雪',255,'子',12,7],['小寒',285,'丑',1,6]];
const _jieCache = {};
function solarTermInstant(year, jieName) {
  const key = year + jieName;
  if (_jieCache[key]) return _jieCache[key];
  const def = JIE.find(j => j[0] === jieName);
  const target = def[1];
  // 小寒屬次年一月：以 year 表示小寒所在西曆年
  let lo = Date.UTC(year, def[3] - 1, def[4]) - 3 * DAY_MS;
  let hi = lo + 6 * DAY_MS;
  const diff = ms => { let d = sunApparentLongitude(ms) - target; return mod(d + 180, 360) - 180; };
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (diff(mid) < 0) lo = mid; else hi = mid;
  }
  const t = (lo + hi) / 2;
  _jieCache[key] = t;
  return t;
}
function jieListAround(year) {
  // 回傳涵蓋 year 年前後、依時刻排序的「節」清單（月柱分界）
  const list = [];
  for (let y = year - 1; y <= year + 1; y++) {
    for (const [name, , branch] of JIE) {
      list.push({name, branch, ms: solarTermInstant(y, name), jieYear: y});
    }
  }
  return list.sort((a, b) => a.ms - b.ms);
}
function jdn(y, m, d) { // 儒略日序號（整數）
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
       - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
const DAY_ANCHOR_JDN = jdn(2000, 1, 7); // 2000-01-07 為甲子日（六十甲子循環錨點）
function dayPillarIndex(y, m, d) { return mod(jdn(y, m, d) - DAY_ANCHOR_JDN, 60); }
function gzFromIndex(i) { return {gan: GAN[mod(i, 10)], zhi: ZHI[mod(i, 12)], index: mod(i, 60)}; }
function gzIndex(gan, zhi) {
  for (let i = 0; i < 60; i++) if (GAN[i % 10] === gan && ZHI[i % 12] === zhi) return i;
  return -1;
}

function shiShen(dayGan, otherGan) {
  const dw = GAN_WX[GAN.indexOf(dayGan)], ow = GAN_WX[GAN.indexOf(otherGan)];
  const samePolarity = GAN.indexOf(dayGan) % 2 === GAN.indexOf(otherGan) % 2;
  if (ow === dw) return samePolarity ? '比肩' : '劫財';
  if (SHENG[dw] === ow) return samePolarity ? '食神' : '傷官';
  if (KE[dw] === ow) return samePolarity ? '偏財' : '正財';
  if (KE[ow] === dw) return samePolarity ? '七殺' : '正官';
  return samePolarity ? '偏印' : '正印'; // 生我
}
const SS_SHORT = {'比肩':'比','劫財':'劫','食神':'食','傷官':'傷','偏財':'偏財','正財':'正財',
  '七殺':'殺','正官':'官','偏印':'梟','正印':'印'};
function changSheng(gan, zhi) {
  const start = ZHI.indexOf(CS_START[gan]), at = ZHI.indexOf(zhi);
  const yang = GAN.indexOf(gan) % 2 === 0;
  return CHANGSHENG[mod(yang ? at - start : start - at, 12)];
}
function kongWang(gan, zhi) {
  const base = mod(ZHI.indexOf(zhi) - GAN.indexOf(gan), 12);
  return [ZHI[mod(base - 2, 12)], ZHI[mod(base - 1, 12)]];
}
function shenSha(pillar, chart) {
  // 常用神煞（以年支、日干為主查各柱地支）；各家取法略異，僅供參考
  const z = pillar.zhi, out = [];
  const yearZhi = chart.year.zhi, dayGan = chart.day.gan;
  const group = {'申':'水局','子':'水局','辰':'水局','寅':'火局','午':'火局','戌':'火局',
                 '亥':'木局','卯':'木局','未':'木局','巳':'金局','酉':'金局','丑':'金局'};
  const g = group[yearZhi];
  const table = { // [驛馬, 桃花, 華蓋, 將星]
    '水局':['寅','酉','辰','子'],'火局':['申','卯','戌','午'],
    '木局':['巳','子','未','卯'],'金局':['亥','午','丑','酉']}[g];
  if (z === table[0]) out.push('驛馬');
  if (z === table[1]) out.push('桃花');
  if (z === table[2]) out.push('華蓋');
  if (z === table[3]) out.push('將星');
  const tianYi = {'甲':['丑','未'],'戊':['丑','未'],'庚':['丑','未'],'乙':['子','申'],'己':['子','申'],
    '丙':['亥','酉'],'丁':['亥','酉'],'壬':['卯','巳'],'癸':['卯','巳'],'辛':['午','寅']}[dayGan];
  if (tianYi.includes(z)) out.push('天乙貴人');
  const wenChang = {'甲':'巳','乙':'午','丙':'申','丁':'酉','戊':'申','己':'酉','庚':'亥','辛':'子','壬':'寅','癸':'卯'}[dayGan];
  if (z === wenChang) out.push('文昌');
  const yangRen = {'甲':'卯','丙':'午','戊':'午','庚':'酉','壬':'子'}[dayGan];
  if (z === yangRen) out.push('羊刃');
  if (['庚辰','庚戌','壬辰','戊戌'].includes(pillar.gan + z)) out.push('魁罡');
  return out;
}
function pillarDetail(p, dayGan, chart, isDay) {
  if (!p) return null;
  const idx = gzIndex(p.gan, p.zhi);
  return {...p,
    mainStar: isDay ? null : shiShen(dayGan, p.gan),
    cang: CANG[p.zhi].map(g => ({gan: g, ss: shiShen(dayGan, g)})),
    nayin: NAYIN[idx],
    xingYun: changSheng(dayGan, p.zhi),       // 星運：日干在該支的十二長生
    ziZuo: changSheng(p.gan, p.zhi),          // 自坐：本柱天干在自支的十二長生
    kong: kongWang(p.gan, p.zhi),
    shenSha: chart ? shenSha(p, chart) : []};
}
function monthGanFor(yearGan, monthZhi) { // 五虎遁
  const yinGan = (GAN.indexOf(yearGan) % 5) * 2 + 2; // 甲己→丙(2) 乙庚→戊(4) 丙辛→庚(6) 丁壬→壬(8) 戊癸→甲(0)
  return GAN[mod(yinGan + mod(ZHI.indexOf(monthZhi) - 2, 12), 10)];
}
function hourGanFor(dayGan, hourZhi) { // 五鼠遁
  return GAN[mod((GAN.indexOf(dayGan) % 5) * 2 + ZHI.indexOf(hourZhi), 10)];
}
/* 排盤。input: {year,month,day,hour,minute,gender:'female'|'male',
   tzOffsetHours（出生地與 UTC 的時差，台北 +8）, ziRule:'23'|'0', hourUnknown:bool}
   日/時柱以出生地牆上時間為準；年/月柱以交節絕對時刻比較。 */
function computeChart(input) {
  const {year, month, day, gender} = input;
  const hourUnknown = !!input.hourUnknown;
  const hour = hourUnknown ? 12 : input.hour;
  const minute = hourUnknown ? 0 : (input.minute || 0);
  const tz = input.tzOffsetHours != null ? input.tzOffsetHours : 8;
  const ziRule = String(input.ziRule || '23');
  const instantUtc = Date.UTC(year, month - 1, day, hour, minute) - tz * 3600000;
  const lichun = solarTermInstant(year, '立春');
  const pillarYear = instantUtc < lichun ? year - 1 : year;
  const yearP = gzFromIndex(mod(pillarYear - 4, 60));
  const jies = jieListAround(year);
  let curJie = null, nextJie = null;
  for (const j of jies) { if (j.ms <= instantUtc) curJie = j; else { nextJie = j; break; } }
  const monthP = {gan: monthGanFor(yearP.gan, curJie.branch), zhi: curJie.branch};
  // 日柱（子時換日）
  let eff = new Date(Date.UTC(year, month - 1, day));
  if (!hourUnknown && ziRule === '23' && hour >= 23) eff = new Date(eff.getTime() + DAY_MS);
  const dayP = gzFromIndex(dayPillarIndex(eff.getUTCFullYear(), eff.getUTCMonth() + 1, eff.getUTCDate()));
  let hourP = null;
  if (!hourUnknown) {
    const hz = ZHI[Math.floor(mod(hour + 1, 24) / 2)];
    hourP = {gan: hourGanFor(dayP.gan, hz), zhi: hz};
  }
  const base = {year: yearP, month: monthP, day: dayP, hour: hourP};
  const chart = {
    input: {...input, hour: hourUnknown ? null : hour, minute: hourUnknown ? null : minute},
    pillarYear, curJie, nextJie, instantUtc,
    lunar: solarToLunar(year, month, day),
    year: pillarDetail(yearP, dayP.gan, base, false),
    month: pillarDetail(monthP, dayP.gan, base, false),
    day: pillarDetail(dayP, dayP.gan, base, true),
    hour: hourP ? pillarDetail(hourP, dayP.gan, base, false) : null,
  };
  chart.dayun = computeDayun(chart, gender, instantUtc, jies);
  chart.analysis = analyze(chart);
  return chart;
}
function computeDayun(chart, gender, instantUtc, jies) {
  const yearYang = GAN.indexOf(chart.year.gan) % 2 === 0;
  const forward = (yearYang && gender === 'male') || (!yearYang && gender === 'female');
  let targetJie = null;
  if (forward) { targetJie = jies.find(j => j.ms > instantUtc); }
  else { for (const j of jies) { if (j.ms <= instantUtc) targetJie = j; else break; } }
  const diffDays = Math.abs(targetJie.ms - instantUtc) / DAY_MS;
  const startYearsFloat = diffDays / 3; // 三天折一年
  const sy = Math.floor(startYearsFloat);
  const sm = Math.floor((startYearsFloat - sy) * 12);
  const sd = Math.round(((startYearsFloat - sy) * 12 - sm) * 30);
  const inp = chart.input;
  const startDate = new Date(Date.UTC(inp.year + sy, inp.month - 1 + sm, inp.day + sd));
  const monthIdx = gzIndex(chart.month.gan, chart.month.zhi);
  const steps = [];
  for (let i = 0; i < 8; i++) {
    const p = gzFromIndex(monthIdx + (forward ? 1 : -1) * (i + 1));
    const startYear = startDate.getUTCFullYear() + i * 10;
    steps.push({pillar: pillarDetail(p, chart.day.gan, chart, false),
      startYear, endYear: startYear + 9,
      startAge: startYear - inp.year, endAge: startYear + 9 - inp.year});
  }
  const xiaoyun = [];
  const baseP = chart.hour || chart.month;
  const baseIdx = gzIndex(baseP.gan, baseP.zhi);
  const xyCount = Math.max(0, Math.min(12, startDate.getUTCFullYear() - inp.year));
  for (let i = 0; i < xyCount; i++) {
    const p = gzFromIndex(baseIdx + (forward ? 1 : -1) * (i + 1));
    xiaoyun.push({pillar: p, year: inp.year + i, age: i});
  }
  return {forward, targetJie, diffDays, startYears: sy, startMonths: sm, startDays: sd,
    startDate: {year: startDate.getUTCFullYear(), month: startDate.getUTCMonth() + 1, day: startDate.getUTCDate()},
    steps, xiaoyun};
}
function liunianPillar(year, dayGan, chart) {
  const p = gzFromIndex(mod(year - 4, 60));
  return pillarDetail(p, dayGan, chart, false);
}
function liumonthPillars(liunianGan, dayGan) {
  return ['寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'].map(z => {
    const g = monthGanFor(liunianGan, z);
    return {gan: g, zhi: z, ss: shiShen(dayGan, g)};
  });
}
const GAN_HE = [['甲','己','土'],['乙','庚','金'],['丙','辛','水'],['丁','壬','木'],['戊','癸','火']];
const ZHI_LIUHE = [['子','丑'],['寅','亥'],['卯','戌'],['辰','酉'],['巳','申'],['午','未']];
const ZHI_SANHE = [[['申','子','辰'],'水'],[['亥','卯','未'],'木'],[['寅','午','戌'],'火'],[['巳','酉','丑'],'金']];
const ZHI_CHONG = [['子','午'],['丑','未'],['寅','申'],['卯','酉'],['辰','戌'],['巳','亥']];
const ZHI_HAI = [['子','未'],['丑','午'],['寅','巳'],['卯','辰'],['申','亥'],['酉','戌']];
const ZHI_XING = [[['寅','巳','申'],'無恩之刑'],[['丑','戌','未'],'恃勢之刑'],[['子','卯'],'無禮之刑']];
function interactions(pillars) { // pillars: [{label, gan, zhi}]
  const out = [];
  const has = (a, b) => pillars.some(p => p.zhi === a) && pillars.some(p => p.zhi === b);
  for (const [a, b, wx] of GAN_HE) {
    const la = pillars.filter(p => p.gan === a).map(p => p.label);
    const lb = pillars.filter(p => p.gan === b).map(p => p.label);
    if (la.length && lb.length) out.push(`天干合：${a}${b}合化${wx}（${la.join('、')}與${lb.join('、')}）`);
  }
  for (const [a, b] of ZHI_LIUHE) if (has(a, b)) out.push(`地支六合：${a}${b}合`);
  for (const [tri, wx] of ZHI_SANHE) {
    const present = tri.filter(z => pillars.some(p => p.zhi === z));
    if (present.length === 3) out.push(`地支三合：${tri.join('')}合${wx}局`);
    else if (present.length === 2 && present.includes(tri[1])) out.push(`地支半合：${present.join('')}半合${wx}`);
  }
  for (const [a, b] of ZHI_CHONG) if (has(a, b)) out.push(`地支沖：${a}${b}相沖`);
  for (const [a, b] of ZHI_HAI) if (has(a, b)) out.push(`地支害：${a}${b}相害`);
  for (const [group, name] of ZHI_XING) {
    const present = group.filter(z => pillars.some(p => p.zhi === z));
    if (present.length >= 2) out.push(`地支刑：${present.join('')}（${name}）`);
  }
  for (const z of ['辰','午','酉','亥']) {
    if (pillars.filter(p => p.zhi === z).length >= 2) out.push(`地支自刑：${z}${z}`);
  }
  return out;
}

function analyze(chart) {
  const pillars = [chart.year, chart.month, chart.day, chart.hour].filter(Boolean);
  const dist = Object.fromEntries(WX_LIST.map(w => [w, 0]));
  for (const p of pillars) {
    dist[GAN_WX[GAN.indexOf(p.gan)]] += 1;
    p.cang.forEach((c, i) => { dist[GAN_WX[GAN.indexOf(c.gan)]] += [1, 0.5, 0.3][i] || 0.3; });
  }
  const dayWx = GAN_WX[GAN.indexOf(chart.day.gan)];
  const monthWx = ZHI_WX[ZHI.indexOf(chart.month.zhi)];
  const deLing = monthWx === dayWx || SHENG[monthWx] === dayWx;
  const roots = pillars.filter(p => p.cang.some(c => GAN_WX[GAN.indexOf(c.gan)] === dayWx))
    .map(p => p.zhi);
  const deDi = roots.length > 0;
  const support = dist[dayWx] + dist[WX_LIST.find(w => SHENG[w] === dayWx)];
  const total = WX_LIST.reduce((s, w) => s + dist[w], 0);
  const deShi = support / total >= 0.42;
  const score = (deLing ? 2 : 0) + Math.min(2, roots.length) + (deShi ? 1 : 0);
  const strength = score >= 4 ? '偏強' : score <= 1 ? '偏弱' : '中和';
  const yinWx = WX_LIST.find(w => SHENG[w] === dayWx);
  const shiWx = SHENG[dayWx], caiWx = KE[dayWx], guanWx = WX_LIST.find(w => KE[w] === dayWx);
  let xi, ji;
  if (strength === '偏強') { xi = [shiWx, caiWx, guanWx]; ji = [yinWx, dayWx]; }
  else if (strength === '偏弱') { xi = [yinWx, dayWx]; ji = [caiWx, guanWx, shiWx]; }
  else { xi = [shiWx, caiWx]; ji = []; }
  // 調候：冬月喜火暖、夏月喜水潤（簡化原則）
  const mz = chart.month.zhi;
  let tiaohou = '';
  if (['亥','子','丑'].includes(mz)) tiaohou = '生於冬月，氣候偏寒，調候上宜有火暖局；盤中火' + (dist['火'] >= 1 ? '已見，可作調節' : '未見，宜在生活節奏與環境中補暖意與行動力') + '。';
  else if (['巳','午','未'].includes(mz)) tiaohou = '生於夏月，氣候偏燥，調候上宜有水潤局；盤中水' + (dist['水'] >= 1 ? '已見，可作調節' : '未見，宜保留休息與冷卻思考的空間') + '。';
  else tiaohou = '生於春秋之月，寒暖較平，調候需求不迫切，以扶抑喜忌為主。';
  // 格局：月支藏干透出天干者取格；建祿／羊刃另論
  const monthCang = chart.month.cang.map(c => c.gan);
  const exposed = [chart.year.gan, chart.month.gan, chart.hour && chart.hour.gan].filter(Boolean);
  let geju = '', gejuNote = '';
  const dayCsAtMonth = changSheng(chart.day.gan, mz);
  if (dayCsAtMonth === '臨官') { geju = '建祿格'; gejuNote = '月支為日干臨官之地，自立之象較明。'; }
  else if (dayCsAtMonth === '帝旺' && GAN.indexOf(chart.day.gan) % 2 === 0) { geju = '羊刃格'; gejuNote = '月支為日干帝旺之地，氣勢偏盛，宜有官殺或食傷疏導。'; }
  else {
    const pick = monthCang.find(g => exposed.includes(g)) || monthCang[0];
    const ss = shiShen(chart.day.gan, pick);
    geju = (ss === '比肩' || ss === '劫財') ? '月劫格（比劫當令）' : ss + '格';
    gejuNote = `以月令${mz}所藏${pick}（${ss}）取格${monthCang.some(g => exposed.includes(g)) ? '，且已透干' : '，未透干以本氣論'}。`;
  }
  // 五行旺相休囚死（依月令季節）
  const season = ['寅','卯'].includes(mz) ? '木' : ['巳','午'].includes(mz) ? '火'
    : ['申','酉'].includes(mz) ? '金' : ['亥','子'].includes(mz) ? '水' : '土';
  const wangXiang = {};
  wangXiang[season] = '旺';
  wangXiang[SHENG[season]] = '相';
  wangXiang[WX_LIST.find(w => SHENG[w] === season)] = '休';
  wangXiang[KE[season]] = '死';
  wangXiang[WX_LIST.find(w => KE[w] === season)] = '囚';
  return {dist, total, dayWx, deLing, deDi, roots, deShi, score, strength, xi, ji, tiaohou, geju, gejuNote, wangXiang};
}
function validateFourPillars(p) { // p: {year:{gan,zhi},month,day,hour}
  const problems = [];
  const names = {year: '年柱', month: '月柱', day: '日柱', hour: '時柱'};
  for (const k of ['year','month','day','hour']) {
    const {gan, zhi} = p[k];
    if (GAN.indexOf(gan) % 2 !== ZHI.indexOf(zhi) % 2) {
      problems.push(`${names[k]}${gan}${zhi}：天干與地支陰陽不配，六十甲子中不存在此組合`);
    }
  }
  if (problems.length) return problems;
  const expectMonthGan = monthGanFor(p.year.gan, p.month.zhi);
  if (expectMonthGan !== p.month.gan) {
    problems.push(`月柱${p.month.gan}${p.month.zhi}：依五虎遁，年干${p.year.gan}的${p.month.zhi}月月干應為${expectMonthGan}，此組合不存在`);
  }
  const expectHourGan = hourGanFor(p.day.gan, p.hour.zhi);
  if (expectHourGan !== p.hour.gan) {
    problems.push(`時柱${p.hour.gan}${p.hour.zhi}：依五鼠遁，日干${p.day.gan}的${p.hour.zhi}時時干應為${expectHourGan}，此組合不存在`);
  }
  return problems;
}
const HOUR_RANGE = {'子':'23:00–00:59','丑':'01:00–02:59','寅':'03:00–04:59','卯':'05:00–06:59',
'辰':'07:00–08:59','巳':'09:00–10:59','午':'11:00–12:59','未':'13:00–14:59','申':'15:00–16:59',
'酉':'17:00–18:59','戌':'19:00–20:59','亥':'21:00–22:59'};
function findFourPillarCandidates(p, opts) {
  const problems = validateFourPillars(p);
  if (problems.length) return {problems, candidates: []};
  const tz = opts && opts.tzOffsetHours != null ? opts.tzOffsetHours : 8;
  const ziRule = opts && opts.ziRule ? String(opts.ziRule) : '23';
  const repHour = {'子':0,'丑':2,'寅':4,'卯':6,'辰':8,'巳':10,'午':12,'未':14,'申':16,'酉':18,'戌':20,'亥':22}[p.hour.zhi];
  const candidates = [];
  for (let py = 1900; py <= 2100; py++) {
    const yp = gzFromIndex(mod(py - 4, 60));
    if (yp.gan !== p.year.gan || yp.zhi !== p.year.zhi) continue;
    // 該年柱涵蓋立春（py 年 2 月）至次年立春前；逐日以時辰代表時刻試算
    let t = Date.UTC(py, 1, 1);
    const end = Date.UTC(py + 1, 1, 15);
    while (t <= end) {
      const d = new Date(t);
      const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
      if (validateSolar(y, m, dd) === '') {
        const c = computeChart({year: y, month: m, day: dd, hour: repHour, minute: 0,
          gender: 'female', tzOffsetHours: tz, ziRule});
        if (c.year.gan === p.year.gan && c.year.zhi === p.year.zhi &&
            c.month.gan === p.month.gan && c.month.zhi === p.month.zhi &&
            c.day.gan === p.day.gan && c.day.zhi === p.day.zhi &&
            c.hour.gan === p.hour.gan && c.hour.zhi === p.hour.zhi) {
          candidates.push({year: y, month: m, day: dd, hour: repHour,
            lunar: solarToLunar(y, m, dd), hourZhi: p.hour.zhi, hourRange: HOUR_RANGE[p.hour.zhi]});
        }
      }
      t += DAY_MS;
    }
  }
  return {problems: [], candidates};
}
const DAY_GAN_TRAIT = {
'甲':'如大樹向上生長，重方向與原則，喜歡把事情做成可長可久的樣子',
'乙':'如藤蔓花草，柔韌而善於借勢，重視關係與氛圍的經營',
'丙':'如太陽外放，熱情直接，喜歡被看見、也樂於照亮別人',
'丁':'如燈火內斂，心思細膩，重視深度與專注的投入',
'戊':'如高山厚土，穩重守信，重視承諾與實際成果',
'己':'如田園之土，包容務實，善於整理與滋養身邊的人事物',
'庚':'如刀劍金石，果斷重義，面對問題傾向直接處理',
'辛':'如珠玉精金，講究品質與分寸，觀察細微、要求精緻',
'壬':'如江河奔流，思路活絡、適應力強，喜歡探索與流動',
'癸':'如雨露泉水，安靜敏銳，善於洞察與長期滋養'};
function generateReading(chart, seed) {
  const a = chart.analysis, s = seed || 0;
  const pick = arr => arr[mod(s, arr.length)];
  const pillars = [chart.year, chart.month, chart.day, chart.hour].filter(Boolean);
  const ssCount = {};
  pillars.forEach(p => { if (p.mainStar) ssCount[p.mainStar] = (ssCount[p.mainStar] || 0) + 1;
    p.cang.forEach(c => { ssCount[c.ss] = (ssCount[c.ss] || 0) + 0.5; }); });
  const topSs = Object.entries(ssCount).sort((x, y) => y[1] - x[1]).slice(0, 2).map(e => e[0]);
  const strongWx = WX_LIST.slice().sort((x, y) => a.dist[y] - a.dist[x])[0];
  const weakWx = WX_LIST.slice().sort((x, y) => a.dist[x] - a.dist[y])[0];
  const dy = chart.dayun;
  const curYear = new Date().getFullYear();
  const curStep = dy.steps.find(st => curYear >= st.startYear && curYear <= st.endYear);
  const sections = [
    ['核心人格',
      `日主${chart.day.gan}${a.dayWx}，${DAY_GAN_TRAIT[chart.day.gan]}。盤面日主${a.strength}（得令${a.deLing ? '是' : '否'}、得地${a.deDi ? '是' : '否'}、得勢${a.deShi ? '是' : '否'}），格局為${a.geju}。` +
      pick([`十神以${topSs.join('、')}較顯眼，行事風格容易帶著這些面向的色彩。`,
            `較突出的十神是${topSs.join('、')}，可留意自己在這些面向上的慣性與優勢。`,
            `盤中${topSs.join('、')}份量較重，往往是你面對世界時最先啟動的模式。`]) +
      `五行以${strongWx}較旺、${weakWx}較弱，理解自己的節奏比硬套別人的步調更重要。`],
    ['事業財富',
      `格局${a.geju}，${a.gejuNote}` +
      pick([`喜用偏向${a.xi.join('、')}，在對應五行所象徵的領域與工作方式中，通常較能發揮。`,
            `以${a.xi.join('、')}為較有利的取向，可作為選擇專案類型與合作方式的參考。`]) +
      `財富面宜以穩定累積與風險管理為主，任何投資決策仍應回到實際數字與專業建議，不宜只憑盤面判斷。`],
    ['親密關係與社交',
      `月柱${chart.month.gan}${chart.month.zhi}與日支${chart.day.zhi}是觀察關係模式的重點：日支藏${chart.day.cang.map(c => c.gan).join('、')}，象徵親密關係中你在意的安全感來源。` +
      pick([`溝通上把需求說清楚、給彼此留空間，通常比猜測更能讓關係穩定。`,
            `社交上適合質量重於數量，深交幾位能互相支持的朋友，勝過廣泛應酬。`]) +
      `盤面只提供傾向參考，關係的走向仍取決於雙方的實際互動與選擇。`],
    ['週期節奏與宜忌',
      `大運${dy.forward ? '順行' : '逆行'}，約 ${dy.startYears} 歲 ${dy.startMonths} 個月起運。` +
      (curStep ? `目前約在${curStep.pillar.gan}${curStep.pillar.zhi}大運（${curStep.startYear}–${curStep.endYear}），可把這十年視為一個主題階段來規劃。`
               : `第一步大運為${dy.steps[0].pillar.gan}${dy.steps[0].pillar.zhi}（${dy.steps[0].startYear} 年起）。`) +
      `宜：順著喜用${a.xi.join('、')}安排學習與工作節奏；忌：一時衝動做不可逆的決定。流年僅作節奏提醒，不作吉凶斷言。`],
    ['五行調頻',
      `${a.tiaohou}日常可用環境與習慣微調：喜${a.xi.join('、')}者，可在作息、運動、空間色彩與工作類型上適度增加對應元素；` +
      pick([`重點是長期而溫和的調整，不需要大費周章改變生活。`,
            `把調頻當成生活設計的小實驗，觀察自己的感受再慢慢修正。`])],
  ];
  const text = sections.map(([t, body]) => `【${t}】\n${body}`).join('\n\n') +
    '\n\n※ 本解盤由規則產生，無 AI 即時生成；屬象徵性詮釋，非事實或預測。';
  return {sections, text};
}
function chartToText(chart, selected) {
  const inp = chart.input;
  const fmt = p => p ? `${p.gan}${p.zhi}` : '不詳';
  const lines = [];
  lines.push('請依子平八字（四柱命理）解析以下命盤，不要混用其他占卜或命理系統；請標明屬象徵性詮釋、非事實或預測，並避免恐嚇式斷言。');
  lines.push('');
  lines.push(`性別：${inp.gender === 'female' ? '女性' : '男性'}`);
  lines.push(`出生（西曆）：${inp.year}-${String(inp.month).padStart(2,'0')}-${String(inp.day).padStart(2,'0')}` +
    (chart.hour ? ` ${String(inp.hour).padStart(2,'0')}:${String(inp.minute).padStart(2,'0')}` : '（時辰不詳）'));
  lines.push(`出生（農曆）：${lunarLabel(chart.lunar)}`);
  lines.push(`時區偏移：UTC${(inp.tzOffsetHours != null ? inp.tzOffsetHours : 8) >= 0 ? '+' : ''}${inp.tzOffsetHours != null ? inp.tzOffsetHours : 8}；子時換日：${String(inp.ziRule || '23')}:00`);
  lines.push(`四柱：年柱 ${fmt(chart.year)}、月柱 ${fmt(chart.month)}、日柱 ${fmt(chart.day)}、時柱 ${fmt(chart.hour)}`);
  const detail = (label, p) => {
    if (!p) return `${label}：不詳`;
    return `${label} ${p.gan}${p.zhi}｜主星 ${p.mainStar || '日主'}｜藏干 ${p.cang.map(c => c.gan + '(' + c.ss + ')').join(' ')}` +
      `｜納音 ${p.nayin}｜星運 ${p.xingYun}｜自坐 ${p.ziZuo}｜空亡 ${p.kong.join('')}｜神煞 ${p.shenSha.join('、') || '無'}`;
  };
  lines.push(detail('年柱', chart.year), detail('月柱', chart.month),
             detail('日柱', chart.day), detail('時柱', chart.hour));
  const a = chart.analysis;
  lines.push(`五行分布：${WX_LIST.map(w => w + ' ' + a.dist[w].toFixed(1)).join('、')}`);
  lines.push(`日主強弱：${a.strength}（得令${a.deLing ? '是' : '否'}、得地${a.deDi ? '是' : '否'}、得勢${a.deShi ? '是' : '否'}）；喜用取向：${a.xi.join('、')}${a.ji.length ? '；忌：' + a.ji.join('、') : ''}`);
  lines.push(`格局：${a.geju}（${a.gejuNote}）`);
  lines.push(`調候：${a.tiaohou}`);
  const dy = chart.dayun;
  lines.push(`大運${dy.forward ? '順行' : '逆行'}，約 ${dy.startYears} 歲 ${dy.startMonths} 個月 ${dy.startDays} 天起運（${dy.startDate.year}-${dy.startDate.month}-${dy.startDate.day} 前後）`);
  lines.push('大運：' + dy.steps.map(st => `${st.pillar.gan}${st.pillar.zhi}(${st.startYear}–${st.endYear}，${st.startAge}–${st.endAge}歲)`).join('、'));
  if (selected && selected.dayun) {
    lines.push(`目前選看大運：${selected.dayun.pillar.gan}${selected.dayun.pillar.zhi}`);
  }
  if (selected && selected.liunianYear) {
    const ln = liunianPillar(selected.liunianYear, chart.day.gan, chart);
    lines.push(`目前選看流年：${selected.liunianYear} 年 ${ln.gan}${ln.zhi}`);
  }
  const tips = interactions([
    {label: '年柱', ...chart.year}, {label: '月柱', ...chart.month},
    {label: '日柱', ...chart.day}, ...(chart.hour ? [{label: '時柱', ...chart.hour}] : [])]);
  lines.push('四柱提示：' + (tips.length ? tips.join('；') : '無明顯合沖刑害'));
  return lines.join('\n');
}

/* ===================== 瀏覽器介面 ===================== */
const TIMEZONES = [
  ['Asia/Taipei（台北）',8],['Asia/Shanghai（上海）',8],['Asia/Hong_Kong（香港）',8],
  ['Asia/Tokyo（東京）',9],['Asia/Seoul（首爾）',9],['Asia/Singapore（新加坡）',8],
  ['Asia/Bangkok（曼谷）',7],['Asia/Kolkata（印度）',5.5],['Asia/Dubai（杜拜）',4],
  ['Europe/London（倫敦，冬令）',0],['Europe/Paris（巴黎，冬令）',1],
  ['America/New_York（紐約，冬令）',-5],['America/Chicago（芝加哥，冬令）',-6],
  ['America/Denver（丹佛，冬令）',-7],['America/Los_Angeles（洛杉磯，冬令）',-8],
  ['Australia/Sydney（雪梨，冬令）',10],['Pacific/Auckland（奧克蘭，冬令）',12],
  ['UTC',0]];
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const wxSpan = (ch, cls) => {
    const wx = GAN.includes(ch) ? GAN_WX[GAN.indexOf(ch)] : ZHI_WX[ZHI.indexOf(ch)];
    return `<span class="${cls || ''} wx-${wx}">${ch}</span>`;
  };
  const gzHtml = p => p ? wxSpan(p.gan, 'big') + wxSpan(p.zhi, 'big') : '<span class="big">—</span>';
  let mode = 'solar', chart = null, readingSeed = 0, reading = null;
  let selDayun = 0, selLiunianYear = null, currentRecordId = null;

  const tzSel = $('tz');
  TIMEZONES.forEach(([name, off]) => {
    const o = document.createElement('option');
    o.value = off; o.textContent = `${name} UTC${off >= 0 ? '+' : ''}${off}`;
    tzSel.appendChild(o);
  });
  // 四柱下拉
  const pillarKeys = [['year','年柱'],['month','月柱'],['day','日柱'],['hour','時柱']];
  $('pillarSelects').innerHTML = pillarKeys.map(([k, label]) => `
    <div class="field"><label>${label}</label><span class="row">
    <select id="p-${k}-gan">${GAN.map((g, i) => `<option value="${g}" style="color:${WX_COLOR[GAN_WX[i]]};font-weight:700">${g}</option>`).join('')}</select>
    <select id="p-${k}-zhi">${ZHI.map((z, i) => `<option value="${z}" style="color:${WX_COLOR[ZHI_WX[i]]};font-weight:700">${z}</option>`).join('')}</select>
    </span></div>`).join('');

  document.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b === btn));
    ['solar','lunar','pillars'].forEach(m => { $('panel-' + m).hidden = m !== mode; });
  }));
  document.querySelectorAll('[data-view]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b === btn));
    $('mingView').hidden = btn.dataset.view !== 'ming';
    $('xiView').hidden = btn.dataset.view !== 'xi';
  }));

  const num = id => { const v = $(id).value.trim(); return v === '' ? NaN : Number(v); };
  function checkSolar() {
    const [y, m, d, h, min] = [num('sY'), num('sM'), num('sD'), num('sH'), num('sMin')];
    const msg = $('solarMsg');
    if ([y, m, d].some(Number.isNaN)) { msg.textContent = ''; return null; }
    const err = validateSolar(y, m, d, Number.isNaN(h) ? null : h, Number.isNaN(min) ? null : min);
    if (err) { msg.innerHTML = `<span class="err">${esc(err)}</span>`; return null; }
    const lun = solarToLunar(y, m, d);
    msg.innerHTML = `<span class="ok">農曆 ${esc(lunarLabel(lun))}</span>`;
    return {year: y, month: m, day: d, hour: h, minute: min};
  }
  function checkLunar() {
    const [y, m, d, h, min] = [num('lY'), num('lM'), num('lD'), num('lH'), num('lMin')];
    const msg = $('lunarMsg');
    if ([y, m, d].some(Number.isNaN)) { msg.textContent = ''; return null; }
    const r = lunarToSolar(y, m, d, $('lLeap').checked);
    if (r.error) { msg.innerHTML = `<span class="err">${esc(r.error)}</span>`; return null; }
    msg.innerHTML = `<span class="ok">換算西曆 ${r.year} 年 ${r.month} 月 ${r.day} 日</span>`;
    return {year: r.year, month: r.month, day: r.day, hour: h, minute: min};
  }
  ['sY','sM','sD','sH','sMin'].forEach(id => $(id).addEventListener('input', checkSolar));
  ['lY','lM','lD','lH','lMin','lLeap'].forEach(id => $(id).addEventListener('input', checkLunar));
  function readPillars() {
    const p = {};
    for (const [k] of pillarKeys) p[k] = {gan: $('p-' + k + '-gan').value, zhi: $('p-' + k + '-zhi').value};
    return p;
  }
  function checkPillars() {
    const problems = validateFourPillars(readPillars());
    $('pillarMsg').innerHTML = problems.length
      ? problems.map(x => `<span class="err">${esc(x)}</span>`).join('<br>')
      : '<span class="ok">組合成立，可反查候選日期</span>';
    return problems;
  }
  pillarKeys.forEach(([k]) => {
    $('p-' + k + '-gan').addEventListener('change', checkPillars);
    $('p-' + k + '-zhi').addEventListener('change', checkPillars);
  });
  checkPillars();
  $('findCandidates').addEventListener('click', () => {
    const p = readPillars();
    const {problems, candidates} = findFourPillarCandidates(p,
      {tzOffsetHours: Number(tzSel.value), ziRule: $('ziRule').value});
    if (problems.length) { checkPillars(); $('candidates').innerHTML = ''; return; }
    if (!candidates.length) {
      $('candidates').innerHTML = '<p class="err">1900–2100 年間查無符合此四柱的出生日期，此組合不存在。</p>';
      return;
    }
    $('candidates').innerHTML = `<p>共 ${candidates.length} 個候選（1900–2100），點選後排盤：</p>` +
      candidates.map((c, i) => `<button type="button" class="chip" data-cand="${i}">` +
        `西曆 ${c.year}-${String(c.month).padStart(2,'0')}-${String(c.day).padStart(2,'0')} · ` +
        `農曆 ${esc(lunarLabel(c.lunar))} · ${c.hourZhi}時 ${c.hourRange}</button>`).join('');
    $('candidates').querySelectorAll('[data-cand]').forEach(btn =>
      btn.addEventListener('click', () => {
        const c = candidates[Number(btn.dataset.cand)];
        $('sY').value = c.year; $('sM').value = c.month; $('sD').value = c.day;
        $('sH').value = c.hour; $('sMin').value = 0;
        document.querySelector('[data-mode="solar"]').click();
        checkSolar(); doCompute();
      }));
  });

  function renderMing() {
    const cols = [['時柱', chart.hour], ['日柱', chart.day], ['月柱', chart.month], ['年柱', chart.year]];
    const genderLabel = chart.input.gender === 'female' ? '元女' : '元男';
    const row = (label, fn) => `<tr><td class="lab">${label}</td>` +
      cols.map(([, p]) => `<td>${p ? fn(p) : '—'}</td>`).join('') + '</tr>';
    $('mingView').innerHTML = `<div class="scroll"><table>
      <tr><td class="lab"></td>${cols.map(([t]) => `<th>${t}</th>`).join('')}</tr>
      ${row('主星', p => p === chart.day ? genderLabel : p.mainStar)}
      ${row('天干', p => wxSpan(p.gan, 'big'))}
      ${row('地支', p => wxSpan(p.zhi, 'big'))}
      ${row('藏干', p => p.cang.map(c => wxSpan(c.gan)).join(' '))}
      ${row('副星', p => p.cang.map(c => `<span class="small">${c.ss}</span>`).join(' '))}
      ${row('納音', p => p.nayin)}
      ${row('星運', p => p.xingYun)}
      ${row('自坐', p => p.ziZuo)}
      ${row('空亡', p => p.kong.join(''))}
      ${row('神煞', p => p.shenSha.join('、') || '—')}
      </table></div>` +
      tipsHtml([['年柱', chart.year], ['月柱', chart.month], ['日柱', chart.day],
                ...(chart.hour ? [['時柱', chart.hour]] : [])], '四柱提示');
  }
  function tipsHtml(named, title) {
    const tips = interactions(named.map(([label, p]) => ({label, gan: p.gan, zhi: p.zhi})));
    return `<h3>${title}</h3>` + (tips.length
      ? tips.map(t => `<span class="chip">${esc(t)}</span>`).join('')
      : '<p class="small">無明顯合沖刑害。</p>');
  }
  function renderXi() {
    const dy = chart.dayun;
    const step = dy.steps[selDayun];
    if (selLiunianYear == null || selLiunianYear < step.startYear || selLiunianYear > step.endYear) {
      const now = new Date().getFullYear();
      selLiunianYear = (now >= step.startYear && now <= step.endYear) ? now : step.startYear;
    }
    const ln = liunianPillar(selLiunianYear, chart.day.gan, chart);
    const cols = [['時柱', chart.hour], ['日柱', chart.day], ['月柱', chart.month],
                  ['年柱', chart.year], ['大運', step.pillar], ['流年', ln]];
    const ssOf = p => p === chart.day ? '日主' : SS_SHORT[p.mainStar];
    const a = chart.analysis;
    $('xiView').innerHTML = `
      <div class="scroll"><table>
      <tr><td class="lab"></td>${cols.map(([t]) => `<th>${t}</th>`).join('')}</tr>
      <tr><td class="lab">干支</td>${cols.map(([, p]) => `<td>${p ? wxSpan(p.gan, 'big') + '<span class="small">' + ssOf(p) + '</span><br>' + wxSpan(p.zhi, 'big') + '<span class="small">' + SS_SHORT[p.cang[0].ss] + '</span>' : '—'}</td>`).join('')}</tr>
      <tr><td class="lab">星運</td>${cols.map(([, p]) => `<td>${p ? p.xingYun : '—'}</td>`).join('')}</tr>
      <tr><td class="lab">自坐</td>${cols.map(([, p]) => `<td>${p ? p.ziZuo : '—'}</td>`).join('')}</tr>
      <tr><td class="lab">空亡</td>${cols.map(([, p]) => `<td>${p ? p.kong.join('') : '—'}</td>`).join('')}</tr>
      </table></div>
      <p>選看：<strong>${selLiunianYear} 年</strong>（${selLiunianYear - chart.input.year} 歲）流年 ${ln.gan}${ln.zhi}；
      流月（節氣月）：${liumonthPillars(ln.gan, chart.day.gan).map(m =>
        `<span class="chip">${m.zhi}月 ${wxSpan(m.gan)}${wxSpan(m.zhi)} <span class="small">${SS_SHORT[m.ss]}</span></span>`).join('')}</p>
      <p class="notice">起運：大運${dy.forward ? '順行' : '逆行'}（${chart.year.gan}年${chart.input.gender === 'female' ? '女' : '男'}），
      ${dy.forward ? '距下一個節' : '距上一個節'}「${dy.targetJie.name}」約 ${dy.diffDays.toFixed(2)} 天，
      以三天折一年計，約 ${dy.startYears} 歲 ${dy.startMonths} 個月 ${dy.startDays} 天起運
      （西曆 ${dy.startDate.year} 年 ${dy.startDate.month} 月 ${dy.startDate.day} 日前後）。</p>
      <h3>小運</h3><div>${dy.xiaoyun.length ? dy.xiaoyun.map(x =>
        `<span class="chip">${x.year} 年 ${x.age} 歲 ${wxSpan(x.pillar.gan)}${wxSpan(x.pillar.zhi)}</span>`).join('')
        : '<span class="small">出生後不久即起大運，無小運年。</span>'}</div>
      <h3>大運（點選切換）</h3><div>${dy.steps.map((st, i) =>
        `<button type="button" class="chip ${i === selDayun ? 'active' : ''}" data-dayun="${i}">` +
        `${st.startAge}–${st.endAge} 歲 ${st.pillar.gan}${st.pillar.zhi}<br><span class="small">${st.startYear}–${st.endYear}</span></button>`).join('')}</div>
      <h3>流年（點選切換）</h3><div>${Array.from({length: 10}, (_, i) => step.startYear + i).map(y => {
        const p = liunianPillar(y, chart.day.gan, chart);
        return `<button type="button" class="chip ${y === selLiunianYear ? 'active' : ''}" data-liunian="${y}">` +
          `${y} ${p.gan}${p.zhi}<br><span class="small">${y - chart.input.year} 歲</span></button>`;
      }).join('')}</div>
      <h3>五行旺相休囚死（月令${chart.month.zhi}）</h3>
      <div>${WX_LIST.map(w => `<span class="chip"><span class="wx-${w}"><strong>${w}</strong></span> ${a.wangXiang[w]}</span>`).join('')}</div>
      ${tipsHtml(cols.filter(([, p]) => p), '六柱提示')}`;
    $('xiView').querySelectorAll('[data-dayun]').forEach(b => b.addEventListener('click', () => {
      selDayun = Number(b.dataset.dayun); selLiunianYear = null; renderXi();
    }));
    $('xiView').querySelectorAll('[data-liunian]').forEach(b => b.addEventListener('click', () => {
      selLiunianYear = Number(b.dataset.liunian); renderXi();
    }));
  }
  function renderAnalysis() {
    const a = chart.analysis;
    const max = Math.max(...WX_LIST.map(w => a.dist[w]), 0.1);
    $('analysis').innerHTML =
      WX_LIST.map(w => `<div class="dist"><span class="wx-${w}"><strong>${w}</strong></span>
        <span class="bar"><i style="width:${(a.dist[w] / max * 100).toFixed(0)}%;background:${WX_COLOR[w]}"></i></span>
        <span>${a.dist[w].toFixed(1)}</span></div>`).join('') +
      `<p class="small">計法：天干各 1、地支藏干本氣 1／中氣 0.5／餘氣 0.3（時辰不詳時不計時柱）。</p>
       <p><strong>日主強弱：${a.strength}</strong>（得令${a.deLing ? '✓' : '✗'}、得地${a.deDi ? '✓（根在' + a.roots.join('、') + '）' : '✗'}、得勢${a.deShi ? '✓' : '✗'}）</p>
       <p><strong>喜忌取向：</strong>喜 ${a.xi.join('、')}${a.ji.length ? '；忌 ' + a.ji.join('、') : '；忌不拘'}（扶抑原則的簡化判斷）</p>
       <p><strong>調候：</strong>${esc(a.tiaohou)}</p>
       <p><strong>格局：${a.geju}</strong>。${esc(a.gejuNote)}</p>`;
  }
  function renderReading() {
    reading = generateReading(chart, readingSeed);
    $('reading').innerHTML = reading.sections.map(([t, body]) =>
      `<h3>${t}</h3><p>${esc(body)}</p>`).join('');
  }
  function renderAll() {
    const inp = chart.input;
    $('summary').innerHTML =
      `<div>${[chart.year, chart.month, chart.day, chart.hour].map(gzHtml).join(' ')}</div>
       <div class="small">西曆 ${inp.year}-${String(inp.month).padStart(2,'0')}-${String(inp.day).padStart(2,'0')}` +
       (chart.hour ? ` ${String(inp.hour).padStart(2,'0')}:${String(inp.minute).padStart(2,'0')}` : '（時辰不詳）') +
       ` · 農曆 ${esc(lunarLabel(chart.lunar))} · ${inp.gender === 'female' ? '女性' : '男性'}</div>
       <div class="small">年柱以立春、月柱以節氣交節時刻為界；交節時刻以天文公式計算，誤差約數分鐘，於交節前後數分鐘出生者請再對照曆書。</div>`;
    renderMing(); renderXi(); renderAnalysis(); renderReading();
    ['resultCard','analysisCard','readingCard'].forEach(id => { $(id).hidden = false; });
  }
  /* ---- 記錄 localStorage ---- */
  const REC_KEY = 'baziRecordsV1';
  const loadRecords = () => { try { return JSON.parse(localStorage.getItem(REC_KEY)) || []; } catch (e) { return []; } };
  const saveRecords = r => localStorage.setItem(REC_KEY, JSON.stringify(r));
  function autoSave() {
    const records = loadRecords();
    const sig = JSON.stringify(chart.input);
    let rec = records.find(r => JSON.stringify(r.input) === sig);
    if (!rec) {
      rec = {id: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
             note: '', createdAt: new Date().toISOString()};
      records.unshift(rec);
    }
    rec.input = chart.input;
    rec.pillars = [chart.year, chart.month, chart.day, chart.hour]
      .map(p => p ? p.gan + p.zhi : '不詳').join(' ');
    rec.solar = `${chart.input.year}-${String(chart.input.month).padStart(2,'0')}-${String(chart.input.day).padStart(2,'0')}`;
    rec.lunar = lunarLabel(chart.lunar);
    rec.reading = reading ? reading.text : '';
    rec.updatedAt = new Date().toISOString();
    currentRecordId = rec.id;
    saveRecords(records); renderRecords();
  }
  function renderRecords() {
    const q = $('recordSearch').value.trim();
    const records = loadRecords().filter(r => !q ||
      [r.note, r.solar, r.lunar, r.pillars].join(' ').includes(q));
    $('records').innerHTML = records.length ? records.map(r => `
      <div class="record">
        <strong>${esc(r.note || '（未命名）')}</strong> <span class="small">${esc(r.pillars)}</span><br>
        <span class="small">西曆 ${esc(r.solar)} · 農曆 ${esc(r.lunar)}</span>
        <div class="row" style="margin-top:6px">
          <button type="button" data-act="load" data-id="${r.id}">翻查</button>
          <button type="button" data-act="rename" data-id="${r.id}">改名／備註</button>
          <button type="button" data-act="del" data-id="${r.id}">刪除</button>
        </div>
      </div>`).join('')
      : '<p class="small">尚無記錄；排盤後會自動儲存到此瀏覽器。</p>';
    $('records').querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', () => {
      const records2 = loadRecords();
      const rec = records2.find(r => r.id === btn.dataset.id);
      if (!rec) return;
      if (btn.dataset.act === 'del') {
        if (confirm('刪除這筆記錄？')) { saveRecords(records2.filter(r => r.id !== rec.id)); renderRecords(); }
      } else if (btn.dataset.act === 'rename') {
        const name = prompt('備註／名稱：', rec.note || '');
        if (name != null) { rec.note = name.trim(); saveRecords(records2); renderRecords(); }
      } else {
        const inp = rec.input;
        $('gender').value = inp.gender;
        $('hourUnknown').checked = !!inp.hourUnknown;
        $('ziRule').value = String(inp.ziRule || '23');
        tzSel.value = String(inp.tzOffsetHours != null ? inp.tzOffsetHours : 8);
        $('sY').value = inp.year; $('sM').value = inp.month; $('sD').value = inp.day;
        $('sH').value = inp.hour != null ? inp.hour : '';
        $('sMin').value = inp.minute != null ? inp.minute : '';
        document.querySelector('[data-mode="solar"]').click();
        checkSolar(); doCompute();
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
    }));
  }
  $('recordSearch').addEventListener('input', renderRecords);
  renderRecords();

  function doCompute() {
    const msg = $('formMsg');
    if (mode === 'pillars') {
      msg.innerHTML = '<span class="err">四柱模式請先反查並點選候選日期，再排盤。</span>';
      return;
    }
    const base = mode === 'solar' ? checkSolar() : checkLunar();
    if (!base) { msg.innerHTML = '<span class="err">請先修正上方日期錯誤。</span>'; return; }
    const gender = $('gender').value;
    if (!gender) { msg.innerHTML = '<span class="err">請選擇性別（大運順逆需要）。</span>'; return; }
    const hourUnknown = $('hourUnknown').checked;
    if (!hourUnknown && (Number.isNaN(base.hour) || Number.isNaN(base.minute))) {
      msg.innerHTML = '<span class="err">請填出生時、分，或勾選「時辰不詳」。</span>'; return;
    }
    msg.textContent = '';
    chart = computeChart({...base, gender, hourUnknown,
      tzOffsetHours: Number(tzSel.value), ziRule: $('ziRule').value});
    selDayun = 0; selLiunianYear = null; readingSeed = 0;
    const now = new Date().getFullYear();
    const idx = chart.dayun.steps.findIndex(st => now >= st.startYear && now <= st.endYear);
    if (idx >= 0) selDayun = idx;
    renderAll(); autoSave();
  }
  $('compute').addEventListener('click', doCompute);
  async function copyText(text, okMsg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    $('copyMsg').innerHTML = `<span class="ok">${esc(okMsg)}</span>`;
  }
  $('copyReading').addEventListener('click', () => { if (reading) copyText(reading.text, '解盤全文已複製'); });
  $('regenReading').addEventListener('click', () => {
    if (!chart) return;
    readingSeed++; renderReading(); autoSave();
  });
  $('copyChartForAi').addEventListener('click', () => {
    if (!chart) return;
    copyText(chartToText(chart, {dayun: chart.dayun.steps[selDayun], liunianYear: selLiunianYear}),
      '盤面文字已複製，可貼給 AI 解析');
  });
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {GAN, ZHI, validateSolar, solarToLunar, lunarToSolar, lunarLabel,
    computeChart, validateFourPillars, findFourPillarCandidates, solarTermInstant,
    generateReading, chartToText, interactions, shiShen, monthGanFor, hourGanFor,
    leapMonthOf, lunarMonthDays};
}
