<div align="center">

# 📅 تقویم شمسی و مناسبت‌های ایران برای Ryoku
### 🌙 Persian (Jalali / Shamsi) Calendar & Official Iranian Holidays for Ryoku Shell

![Arch Linux](https://img.shields.io/badge/Arch_Linux-1793D1?style=for-the-badge&logo=arch-linux&logoColor=white)
![Hyprland](https://img.shields.io/badge/Hyprland-58E1FF?style=for-the-badge&logo=hyprland&logoColor=black)
![Quickshell](https://img.shields.io/badge/Quickshell-Qt6_QML-41CD52?style=for-the-badge&logo=qt&logoColor=white)
![Offline](https://img.shields.io/badge/100%25_Offline-Zero_API-FF6F00?style=for-the-badge)
![License](https://img.shields.io/badge/License-GPLv3-blue?style=for-the-badge)

**تبدیل کامل تقویم‌های محیط دسکتاپ [Ryoku](https://github.com/ryoku) (Quickshell / Hyprland) به تقویم هجری خورشیدی (شمسی) با نمایش تمام مناسبت‌ها و تعطیلات رسمی ایران به‌صورت کاملاً آفلاین ✨**

</div>

---

## 🌟 ویژگی‌ها (Features)

- 📆 **تقویم شمسی دقیق (الگوریتم بورکوفسکی):** تطابق ۱۰۰٪ با تقویم رسمی ایران و تست‌شده روی **۳۶٬۸۹۰ روز** (بازه ۱۹۵۰ تا ۲۰۵۰ میلادی با صفر خطا) شامل سال‌های کبیسه مثل ۱۴۰۳.
- 🇮🇷 **مناسبت‌ها و تعطیلات رسمی کامل و آفلاین:**
  - 🕌 **تعطیلات و مناسبت‌های رسمی شمسی و قمری** مطابق تقویم رسمی **مرکز تقویم مؤسسه ژئوفیزیک دانشگاه تهران** (با جدول دقیق طول ماه‌های قمری ایران + محاسبه‌گر خودکار سال‌های آینده).
  - 🏺 **مناسبت‌های ایران باستان:** نوروز، چهارشنبه‌سوری، سیزده‌بدر، مهرگان، تیرگان، سپندارمذگان، شب یلدا، روز کوروش و ...
  - 🌍 **مناسبت‌های مهم جهانی:** روز برنامه‌نویس (روز ۲۵۶م سال)، روز جهانی زن، کریسمس و ...
- 🎨 **طراحی بومی و راست‌به‌چپ (RTL):**
  - شروع هفته از **شنبه (`ش`)** تا **جمعه (`ج`)** با چیدمان استاندارد راست‌به‌چپ.
  - نمایش ارقام فارسی (`۰–۹`) و نام ماه‌های فارسی (`فروردین` تا `اسفند`).
  - متمایز شدن **جمعه‌ها و تعطیلات رسمی** با رنگ قرمز (Alert / Accent) و برچسب `تعطیل رسمی`.
  - اصلاح `letterSpacing` برای جلوگیری از شکسته‌شدن حروف فارسی در تمام استایل‌های Ryoku.
- 🧩 **پشتیبانی از همه تقویم‌های Ryoku:**
  - 🫧 پاپ‌آپ تقویم نوار **Orpheus** (`TodayCard.qml`)
  - 🖥️ ویجت تقویم **دسکتاپ** (`CalendarWidget` / `CalendarGrid` / `CalendarDay` / `CalendarDetails`)
  - 📊 پاپ‌آپ تقویم **Framebar** (`QsCalendarEmbed.qml`)
- 🔗 **سازگار با رویدادهای شخصی شما:** کلید داخلی روزها همچنان `YYYY-MM-DD` میلادی حفظ شده، بنابراین تمام رویدادهایی که خودتان در تقویم اضافه می‌کنید بدون هیچ مشکلی ذخیره و نمایش داده می‌شوند.
- 🛡️ **نصب و بازگشت ایمن با یک دستور:** قبل از نصب، به‌طور خودکار از فایل‌های اصلی Ryoku بکاپ می‌گیرد و هر زمان بخواهید با `./uninstall.sh` به حالت اول برمی‌گردد.

---

## 🚀 نصب سریع (Quick Install)

```bash
git clone https://github.com/afsharnezhad/ryoku-shamsi-calendar.git
cd ryoku-shamsi-calendar
chmod +x install.sh uninstall.sh
./install.sh
```

> 💡 **نکته بعد از آپدیت Ryoku:** اگر پس از به‌روزرسانی Ryoku فایل‌های `~/.config/quickshell/shell` بازنویسی شدند، کافی است دوباره `./install.sh` را اجرا کنید تا تقویم شمسی و مناسبت‌ها در چند ثانیه برگردند!

---

## ♻️ حذف و بازگشت به حالت اولیه (Uninstall)

```bash
./uninstall.sh
```

این اسکریپت آخرین بکاپ فایل‌های اصلی تقویم Ryoku را بازگردانی کرده و `ryoku-shell reload` را اجرا می‌کند.

---

## 🗂️ ساختار فایل‌ها (Project Structure)

| مسیر فایل | توضیح |
| :--- | :--- |
| `files/services/lib/calendar.js` | 🧮 موتور تبدیل میلادی ↔ شمسی (بورکوفسکی)، ارقام فارسی و ساخت گرید ماه |
| `files/services/lib/iran_holidays.js` | 🎉 دیتابیس آفلاین ۵۶۰+ مناسبت و تعطیل رسمی + مبدل هجری قمری ایران |
| `files/services/lib/calendar.test.mjs` | 🧪 تست‌های واحد (Unit Tests) برای توابع میلادی و شمسی |
| `files/services/Holidays.qml` | 🔌 اتصال سرویس تعطیلات Ryoku به دیتابیس آفلاین ایران |
| `files/subshells/orpheus/qml/cards/TodayCard.qml` | 🫧 تقویم شمسی و لیست مناسبت‌های پاپ‌آپ نوار Orpheus |
| `files/modules/desktop/calendar/*.qml` | 🖥️ ویجت تقویم شمسی دسکتاپ با شماره هفته شمسی و جزئیات مناسبت‌ها |
| `files/modules/bar/framebars/menus/QsCalendarEmbed.qml` | 📊 تقویم شمسی پاپ‌آپ Framebar |
| `tests/verify_holidays.mjs` | ✅ تست جامع ۱۰۰ ساله تقویم شمسی و تمام ۲۶ تعطیل رسمی سال ۱۴۰۵ |

---

## 🧪 اجرای تست‌ها (Run Tests)

```bash
node files/services/lib/calendar.test.mjs
node tests/verify_holidays.mjs
```

---

## 🔤 پیشنهاد فونت فارسی

برای بهترین نمایش فارسی در محیط لینوکس و Ryoku (بدون تغییر فونت‌های انگلیسی)، پیشنهاد می‌شود از فونت‌هایی مثل **IRANSansXNoEn** یا **Vazirmatn** در `~/.config/fontconfig/fonts.conf` به‌عنوان فونت پیش‌فرض زبان فارسی (`lang=fa`) استفاده کنید.

---

## 🙏 قدردانی و لایسنس (Credits & License)

- داده‌های مناسبت‌ها و مبدل هجری قمری رسمی ایران برگرفته از پروژه‌های متن‌باز [`persian-calendar/events`](https://github.com/persian-calendar/events) و [`persian-calendar/calendar`](https://github.com/persian-calendar/calendar) (منبع اصلی: مرکز تقویم مؤسسه ژئوفیزیک دانشگاه تهران).
- منتشرشده تحت لایسنس **GPL-3.0** — فایل [`LICENSE`](LICENSE) را ببینید.
