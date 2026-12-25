function pad2(n) { return (n < 10 ? "0" : "") + n; }

function dateKey(year, month, day) {
    return year + "-" + pad2(month + 1) + "-" + pad2(day);
}

function daysInMonth(year, month) {
    return new Date(year, month + 1, 0, 12).getDate();
}

function isoWeek(date) {
    var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    var weekday = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - weekday);
    var year = d.getUTCFullYear();
    var first = new Date(Date.UTC(year, 0, 1));
    return { week: Math.ceil((((d - first) / 86400000) + 1) / 7), year: year };
}

function weekStart(date, firstDay) {
    var start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    var normalized = ((Number(firstDay) % 7) + 7) % 7;
    var offset = (start.getDay() - normalized + 7) % 7;
    start.setDate(start.getDate() - offset);
    return start;
}

function shiftMonth(year, month, delta) {
    var shifted = new Date(year, month + delta, 1, 12);
    return { year: shifted.getFullYear(), month: shifted.getMonth() };
}

function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear()
        && a.getMonth() === b.getMonth()
        && a.getDate() === b.getDate();
}

function buildRange(today, viewYear, viewMonth, weeks, firstDay) {
    var preferred = Math.max(4, Math.min(8, Math.round(Number(weeks) || 6)));
    var monthStart = new Date(viewYear, viewMonth, 1, 12);
    var normalized = ((Number(firstDay) % 7) + 7) % 7;
    var leading = (monthStart.getDay() - normalized + 7) % 7;
    var required = Math.ceil((leading + daysInMonth(viewYear, viewMonth)) / 7);
    var count = Math.min(8, Math.max(preferred, required));
    var start = weekStart(monthStart, firstDay);
    var out = [];
    for (var i = 0; i < count * 7; i++) {
        var date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12);
        out.push({
            key: dateKey(date.getFullYear(), date.getMonth(), date.getDate()),
            year: date.getFullYear(),
            month: date.getMonth(),
            day: date.getDate(),
            inMonth: date.getMonth() === viewMonth && date.getFullYear() === viewYear,
            today: sameDay(date, today),
            weekend: date.getDay() === 0 || date.getDay() === 6,
            isoWeek: isoWeek(date).week,
            row: Math.floor(i / 7),
            column: i % 7
        });
    }
    return out;
}

var JALALI_MONTHS = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
];

var JALALI_WEEKDAYS = [
    "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"
];

var JALALI_WEEKDAYS_SHORT = ["ی", "د", "س", "چ", "پ", "ج", "ش"];

var PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

// Borkowski astronomical break years for the Iranian Solar Hijri calendar (1..3177 AP)
var JALALI_BREAKS = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
    1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178
];

function intDiv(a, b) {
    return ~~(a / b);
}

function intMod(a, b) {
    return a - ~~(a / b) * b;
}

function jalCal(jy) {
    var bl = JALALI_BREAKS.length;
    var gy = jy + 621;
    var leapJ = -14;
    var jp = JALALI_BREAKS[0];
    var jm, jump, leap, n, i;

    if (jy < jp || jy >= JALALI_BREAKS[bl - 1])
        throw new Error("Invalid Jalali year " + jy);

    for (i = 1; i < bl; i += 1) {
        jm = JALALI_BREAKS[i];
        jump = jm - jp;
        if (jy < jm)
            break;
        leapJ = leapJ + intDiv(jump, 33) * 8 + intDiv(intMod(jump, 33), 4);
        jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + intDiv(n, 33) * 8 + intDiv(intMod(n, 33) + 3, 4);
    if (intMod(jump, 33) === 4 && jump - n === 4)
        leapJ += 1;

    var leapG = intDiv(gy, 4) - intDiv((intDiv(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;

    if (jump - n < 6)
        n = n - jump + intDiv(jump + 4, 33) * 33;
    leap = intMod(intMod(n + 1, 33) - 1, 4);
    if (leap === -1)
        leap = 4;

    return { leap: leap, gy: gy, march: march };
}

function g2d(gy, gm, gd) {
    var d = intDiv((gy + intDiv(gm - 8, 6) + 100100) * 1461, 4)
        + intDiv(153 * intMod(gm + 9, 12) + 2, 5)
        + gd - 34840408;
    d = d - intDiv(intDiv(gy + 100100 + intDiv(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
}

function d2g(jdn) {
    var j = 4 * jdn + 139361631;
    j = j + intDiv(intDiv(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    var i = intDiv(intMod(j, 1461), 4) * 5 + 308;
    var gd = intDiv(intMod(i, 153), 5) + 1;
    var gm = intMod(intDiv(i, 153), 12) + 1;
    var gy = intDiv(j, 1461) - 100100 + intDiv(8 - gm, 6);
    return { year: gy, month: gm - 1, day: gd };
}

function j2d(jy, jm1, jd) {
    var r = jalCal(jy);
    return g2d(r.gy, 3, r.march) + (jm1 - 1) * 31 - intDiv(jm1, 7) * (jm1 - 7) + jd - 1;
}

function d2j(jdn) {
    var gy = d2g(jdn).year;
    var jy = gy - 621;
    var r = jalCal(jy);
    var jdn1f = g2d(gy, 3, r.march);
    var k = jdn - jdn1f;
    var jm1, jd;
    if (k >= 0) {
        if (k <= 185) {
            jm1 = 1 + intDiv(k, 31);
            jd = intMod(k, 31) + 1;
            return { year: jy, month: jm1 - 1, day: jd };
        } else {
            k -= 186;
        }
    } else {
        jy -= 1;
        k += 179;
        if (r.leap === 1)
            k += 1;
    }
    jm1 = 7 + intDiv(k, 30);
    jd = intMod(k, 30) + 1;
    return { year: jy, month: jm1 - 1, day: jd };
}

function toPersianDigits(value) {
    return String(value).replace(/\d/g, function(d) {
        return PERSIAN_DIGITS[Number(d)];
    });
}

function isLeapJalaliYear(jy) {
    return jalCal(jy).leap === 0;
}

function jalaliMonthLength(jy, jm0) {
    if (jm0 <= 5) return 31;
    if (jm0 <= 10) return 30;
    return isLeapJalaliYear(jy) ? 30 : 29;
}

function toJalali(gy, gm0, gd) {
    return d2j(g2d(gy, gm0 + 1, gd));
}

function dateToJalali(date) {
    return toJalali(date.getFullYear(), date.getMonth(), date.getDate());
}

function jalaliToDate(jy, jm0, jd) {
    var g = d2g(j2d(jy, jm0 + 1, jd));
    return new Date(g.year, g.month, g.day, 12);
}

function shiftJalaliMonth(jy, jm0, delta) {
    var total = jy * 12 + jm0 + delta;
    var y = Math.floor(total / 12);
    var m = total - y * 12;
    return { year: y, month: m };
}

function jalaliMonthName(jm0) {
    return JALALI_MONTHS[((jm0 % 12) + 12) % 12];
}

function jalaliWeekdayName(jsDay) {
    return JALALI_WEEKDAYS[((jsDay % 7) + 7) % 7];
}

function jalaliWeekdayShort(jsDay) {
    return JALALI_WEEKDAYS_SHORT[((jsDay % 7) + 7) % 7];
}

function jalaliWeekOfYear(date) {
    var j = dateToJalali(date);
    var yearStart = jalaliToDate(j.year, 0, 1);
    var dayOfYear = (j.month <= 5 ? j.month * 31 : 186 + (j.month - 6) * 30) + (j.day - 1);
    var startOffset = (yearStart.getDay() - 6 + 7) % 7;
    return Math.floor((dayOfYear + startOffset) / 7) + 1;
}

function formatJalaliMonthYear(jy, jm0) {
    return jalaliMonthName(jm0) + " " + toPersianDigits(jy);
}

function formatJalaliDate(date) {
    var j = dateToJalali(date);
    return jalaliWeekdayName(date.getDay()) + "، "
        + toPersianDigits(j.day) + " "
        + jalaliMonthName(j.month) + " "
        + toPersianDigits(j.year);
}

function buildJalaliRange(today, viewYear, viewMonth, weeks, firstDay) {
    var preferred = Math.max(4, Math.min(8, Math.round(Number(weeks) || 6)));
    var fd = firstDay === undefined ? 6 : firstDay;
    var normalized = ((Number(fd) % 7) + 7) % 7;
    var monthStart = jalaliToDate(viewYear, viewMonth, 1);
    var leading = (monthStart.getDay() - normalized + 7) % 7;
    var required = Math.ceil((leading + jalaliMonthLength(viewYear, viewMonth)) / 7);
    var count = Math.min(8, Math.max(preferred, required));
    var start = weekStart(monthStart, normalized);
    var out = [];
    for (var i = 0; i < count * 7; i++) {
        var date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12);
        var j = dateToJalali(date);
        out.push({
            key: dateKey(date.getFullYear(), date.getMonth(), date.getDate()),
            year: date.getFullYear(),
            month: date.getMonth(),
            day: j.day,
            dayLabel: toPersianDigits(j.day),
            jYear: j.year,
            jMonth: j.month,
            jDay: j.day,
            inMonth: j.month === viewMonth && j.year === viewYear,
            today: sameDay(date, today),
            weekend: date.getDay() === 5,
            isoWeek: jalaliWeekOfYear(date),
            row: Math.floor(i / 7),
            column: i % 7
        });
    }
    return out;
}

if (typeof module !== "undefined" && module && module.exports)
    module.exports = {
        pad2, dateKey, daysInMonth, isoWeek, weekStart, shiftMonth, buildRange,
        JALALI_MONTHS, JALALI_WEEKDAYS, JALALI_WEEKDAYS_SHORT,
        toPersianDigits, isLeapJalaliYear, jalaliMonthLength,
        toJalali, dateToJalali, jalaliToDate, shiftJalaliMonth,
        jalaliMonthName, jalaliWeekdayName, jalaliWeekdayShort,
        jalaliWeekOfYear, formatJalaliMonthYear, formatJalaliDate, buildJalaliRange
    };
