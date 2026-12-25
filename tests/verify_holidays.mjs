import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const cal = require("../files/services/lib/calendar.js");
const hol = require("../files/services/lib/iran_holidays.js");

let failed = 0;
function assert(cond, msg) {
    if (cond) console.log("PASS " + msg);
    else { failed++; console.error("FAIL " + msg); }
}

// 1. Cross-check 100 years (1950..2050) against ICU Persian calendar
const fmt = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric" });
let checked = 0, mismatches = 0;
for (let y = 1950; y <= 2050; y++) {
    for (let m = 0; m < 12; m++) {
        const dim = cal.daysInMonth(y, m);
        for (let d = 1; d <= dim; d++) {
            const dt = new Date(y, m, d, 12);
            const j = cal.dateToJalali(dt);
            const parts = fmt.formatToParts(dt);
            const iy = Number(parts.find(p => p.type === "year").value);
            const im = Number(parts.find(p => p.type === "month").value) - 1;
            const id = Number(parts.find(p => p.type === "day").value);
            if (j.year !== iy || j.month !== im || j.day !== id) mismatches++;
            checked++;
        }
    }
}
assert(mismatches === 0, `100-year Jalali conversion matches ICU (${checked} days checked)`);

// 2. Verify all 26 official Iranian public holidays in 1405 SH
const official1405 = [];
for (let m = 0; m < 12; m++) {
    const len = cal.jalaliMonthLength(1405, m);
    for (let d = 1; d <= len; d++) {
        const dt = cal.jalaliToDate(1405, m, d);
        const key = cal.dateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
        if (hol.isHolidayKey(key)) official1405.push(`${m + 1}-${d}`);
    }
}
const expected1405 = [
    "1-1", "1-2", "1-3", "1-4", "1-12", "1-13", "1-25",
    "3-6", "3-14", "3-15",
    "4-3", "4-4",
    "5-13", "5-21", "5-22", "5-30",
    "6-8",
    "8-22",
    "10-2", "10-16",
    "11-4", "11-22",
    "12-9", "12-19", "12-20", "12-29"
];
assert(JSON.stringify(official1405) === JSON.stringify(expected1405), "All 26 official holidays of 1405 match University of Tehran calendar");

// 3. Verify moving events (Chaharshanbe Suri & Yalda)
const chaharshanbeSuri1405 = cal.jalaliToDate(1405, 11, 25);
const csKey = cal.dateKey(chaharshanbeSuri1405.getFullYear(), chaharshanbeSuri1405.getMonth(), chaharshanbeSuri1405.getDate());
assert(hol.eventsForKey(csKey).some(e => e.name.includes("چهارشنبه‌سوری")), "Chaharshanbe Suri 1405 lands on 25 Esfand");

const yalda1405 = cal.jalaliToDate(1405, 8, 30);
const yKey = cal.dateKey(yalda1405.getFullYear(), yalda1405.getMonth(), yalda1405.getDate());
assert(hol.eventsForKey(yKey).some(e => e.name.includes("یلدا")), "Yalda night lands on 30 Azar");

if (failed > 0) process.exit(1);
console.log("\nAll verification checks PASSED!");
