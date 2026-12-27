/* 農曆換算測試。用法：node tests/run-tests.js（免安裝套件）。日期皆為曆法邊界，不含任何人的出生資料。 */
'use strict';
const A = require('../app.js');
let pass = 0, fail = 0;
function eq(name, actual, expected) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name}\n     實際 ${a}\n     預期 ${e}`); }
}
const ymd = r => r.error || `${r.year}/${r.month}/${r.day}`;

/* 農曆轉西曆（皆非閏月） */
for (const [name, y, m, d, solar] of [
  ['1996 年六月初一', 1996, 6, 1, '1996/7/16'],
  ['1996 年八月初一', 1996, 8, 1, '1996/9/13'],
  ['1933 年六月初一', 1933, 6, 1, '1933/7/23'],
  ['2057 年九月初一', 2057, 9, 1, '2057/9/28'],
  ['2060 年四月初一', 2060, 4, 1, '2060/4/30'],
  ['1996 年五月三十存在', 1996, 5, 30, '1996/7/15'],
]) eq(`${name}＝${solar}`, ymd(A.lunarToSolar(y, m, d, false)), solar);

/* 逐日往返：西曆 → 農曆 → 西曆 */
let days = 0;
const bad = [];
for (let t = Date.UTC(1900, 0, 31), end = Date.UTC(2100, 11, 31); t <= end; t += 86400000) {
  const D = new Date(t), solar = `${D.getUTCFullYear()}/${D.getUTCMonth() + 1}/${D.getUTCDate()}`;
  const l = A.solarToLunar(D.getUTCFullYear(), D.getUTCMonth() + 1, D.getUTCDate());
  const back = l ? ymd(A.lunarToSolar(l.year, l.month, l.day, l.isLeap)) : '無農曆結果';
  days++;
  if (back !== solar) bad.push(`${solar} → ${back}`);
}
eq('逐日往返涵蓋天數', days, 73384);
eq('逐日往返不一致的日期', bad.slice(0, 5), []);

console.log(`\n通過 ${pass}，失敗 ${fail}`);
process.exitCode = fail ? 1 : 0;
