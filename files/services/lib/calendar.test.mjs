import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const {
    dateKey, daysInMonth, isoWeek, weekStart, shiftMonth, buildRange,
    toPersianDigits, isLeapJalaliYear, jalaliMonthLength,
    dateToJalali, jalaliToDate, shiftJalaliMonth, formatJalaliDate, buildJalaliRange
} = require("./calendar.js");

let failed = 0;
function eq(actual, expected, message) {
    const a = JSON.stringify(actual);
    const e = JSON.stringify(expected);
    if (a === e) console.log("PASS " + message);
    else { failed++; console.log("FAIL " + message + "\n  expected " + e + "\n  got      " + a); }
}

eq(dateKey(2026, 0, 3), "2026-01-03", "dateKey pads month and day");
eq(daysInMonth(2024, 1), 29, "daysInMonth handles leap years");
eq(daysInMonth(2026, 7), 31, "daysInMonth handles ordinary months");
eq(isoWeek(new Date(2021, 0, 1)), { week: 53, year: 2020 }, "January 1 can belong to the previous ISO year");
eq(isoWeek(new Date(2026, 11, 31)), { week: 53, year: 2026 }, "December boundary keeps the correct ISO year");
eq(weekStart(new Date(2026, 7, 5), 1).getDate(), 3, "Monday week starts on the preceding Monday");
eq(weekStart(new Date(2026, 7, 5), 0).getDate(), 2, "Sunday week starts on the preceding Sunday");
eq(shiftMonth(2026, 11, 1), { year: 2027, month: 0 }, "December advances into January");
eq(shiftMonth(2026, 0, -1), { year: 2025, month: 11 }, "January retreats into December");

const four = buildRange(new Date(2026, 7, 3), 2026, 7, 4, 1);
const eight = buildRange(new Date(2026, 7, 3), 2026, 7, 8, 1);
eq(four.length, 42, "four-week preference expands to the six rows August needs");
eq(eight.length, 56, "eight weeks create 56 cells");
eq(four[0].key, "2026-07-27", "range starts at the week containing month start");
eq(four[0].inMonth, false, "leading adjacent-month day is marked outside the month");
eq(four[7].row, 1, "second week has row index one");
eq(four[7].column, 0, "second week starts in column zero");
eq(four[7].isoWeek, 32, "row carries its ISO week number");
eq(four.filter(day => day.inMonth).length, 31, "compact range never drops days from the month");
eq(four.some(day => day.key === "2026-08-31"), true, "compact range includes the final day of the month");
eq(buildRange(new Date(2026, 7, 3), 2026, 7, 2, 1).length, 42, "week preference clamps to four before expanding for the month");
eq(buildRange(new Date(2026, 7, 3), 2026, 7, 10, 1).length, 56, "week count clamps to eight");

eq(toPersianDigits(1405), "۱۴۰۵", "toPersianDigits converts ASCII digits to Persian");
eq(isLeapJalaliYear(1403), true, "1403 is a Jalali leap year");
eq(isLeapJalaliYear(1404), false, "1404 is not a Jalali leap year");
eq(jalaliMonthLength(1403, 11), 30, "Esfand 1403 has 30 days");
eq(jalaliMonthLength(1404, 11), 29, "Esfand 1404 has 29 days");
eq(dateToJalali(new Date(2026, 11, 25, 12)), { year: 1405, month: 9, day: 4 }, "2026-12-25 maps to 4 Dey 1405");
eq(dateKey(jalaliToDate(1405, 0, 1).getFullYear(), jalaliToDate(1405, 0, 1).getMonth(), jalaliToDate(1405, 0, 1).getDate()), "2026-03-21", "1 Farvardin 1405 maps to 2026-03-21");
eq(shiftJalaliMonth(1405, 11, 1), { year: 1406, month: 0 }, "Esfand advances into Farvardin");
eq(shiftJalaliMonth(1405, 0, -1), { year: 1404, month: 11 }, "Farvardin retreats into Esfand");
eq(formatJalaliDate(new Date(2026, 11, 25, 12)), "جمعه، ۴ دی ۱۴۰۵", "formatJalaliDate formats full Persian date");
const dey1405 = buildJalaliRange(new Date(2026, 11, 25, 12), 1405, 9, 6, 6);
eq(dey1405.filter(day => day.inMonth).length, 30, "Dey 1405 has 30 in-month days");
eq(dey1405.find(day => day.today).dayLabel, "۴", "today in Dey 1405 carries Persian day label ۴");
eq(dey1405.find(day => day.today).key, "2026-12-25", "Jalali cell preserves Gregorian key for events and holidays");

if (failed > 0) { console.log("\n" + failed + " test(s) FAILED"); process.exit(1); }
console.log("\nAll tests PASSED");
