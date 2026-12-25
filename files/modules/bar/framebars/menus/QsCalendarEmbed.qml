pragma ComponentBehavior: Bound

import QtQuick
import Quickshell
import "../.." as Pill
import shell.services
import "../../../../services/lib/calendar.js" as CalendarModel
import "../../../../components"

// Calendar-only embed: the calendar grid from MenuClock, without the weather
// section. MenuClock stacks it above MenuWeather.
Item {
    id: root

    property real s: 1
    property bool open: false

    readonly property var loc: Qt.locale()
    readonly property int weekStart: 6

    implicitHeight: calCard.implicitHeight

    SystemClock {
        id: clock
        precision: SystemClock.Seconds
        enabled: root.open
    }

    readonly property date today: clock.date
    readonly property var todayJalali: CalendarModel.dateToJalali(today)
    property int viewYear: todayJalali.year
    property int viewMonth: todayJalali.month
    property int rollKey: -1
    onTodayChanged: {
        const k = root.today.getFullYear() * 10000 + root.today.getMonth() * 100 + root.today.getDate();
        if (k !== root.rollKey) {
            root.rollKey = k;
            const j = CalendarModel.dateToJalali(root.today);
            root.viewYear = j.year;
            root.viewMonth = j.month;
        }
    }

    readonly property int offset: {
        const firstDow = CalendarModel.jalaliToDate(root.viewYear, root.viewMonth, 1).getDay();
        return (firstDow - root.weekStart + 7) % 7;
    }
    readonly property int monthLen: CalendarModel.jalaliMonthLength(root.viewYear, root.viewMonth)
    readonly property int prevMonthLen: {
        const prev = CalendarModel.shiftJalaliMonth(root.viewYear, root.viewMonth, -1);
        return CalendarModel.jalaliMonthLength(prev.year, prev.month);
    }
    readonly property int rows: Math.ceil((offset + monthLen) / 7)

    function shiftMonth(delta) {
        const next = CalendarModel.shiftJalaliMonth(root.viewYear, root.viewMonth, delta);
        root.viewMonth = next.month;
        root.viewYear = next.year;
    }

    function isToday(day) {
        return day === root.todayJalali.day
            && root.viewMonth === root.todayJalali.month
            && root.viewYear === root.todayJalali.year;
    }

    Rectangle {
        id: calCard
        width: root.width
        radius: Theme.radiusWidget
        color: Theme.surface
        border.width: Theme.borderWidth
        border.color: Theme.outline
        implicitHeight: cal.implicitHeight + 2 * (10 * root.s)
        SumiEdge {}

        Column {
            id: cal
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: 10 * root.s
            spacing: 6 * root.s

            // Month nav header
            Item {
                width: parent.width
                height: 28 * root.s

                GlyphIcon {
                    id: prevNav
                    anchors.left: parent.left
                    anchors.verticalCenter: parent.verticalCenter
                    width: 18 * root.s; height: 18 * root.s
                    name: "chevron-left"
                    color: Theme.inkOn(Theme.effectiveSurface, prevArea.containsMouse ? Theme.onSurface : Theme.onSurfaceVariant, 3.0)
                    stroke: 1.8
                    MouseArea {
                        id: prevArea
                        anchors.fill: parent; anchors.margins: -6 * root.s
                        hoverEnabled: true; cursorShape: Qt.PointingHandCursor
                        onClicked: root.shiftMonth(-1)
                    }
                }
                Text {
                    anchors.centerIn: parent
                    text: CalendarModel.formatJalaliMonthYear(root.viewYear, root.viewMonth)
                    color: Theme.inkOn(Theme.effectiveSurface, Theme.onSurface)
                    font.family: Theme.fontPrimary
                    font.pixelSize: Theme.fontMd * root.s
                    font.weight: Font.Bold
                    font.letterSpacing: 0
                }
                GlyphIcon {
                    anchors.right: parent.right
                    anchors.verticalCenter: parent.verticalCenter
                    width: 18 * root.s; height: 18 * root.s
                    name: "chevron-right"
                    color: Theme.inkOn(Theme.effectiveSurface, nextArea.containsMouse ? Theme.onSurface : Theme.onSurfaceVariant, 3.0)
                    stroke: 1.8
                    MouseArea {
                        id: nextArea
                        anchors.fill: parent; anchors.margins: -6 * root.s
                        hoverEnabled: true; cursorShape: Qt.PointingHandCursor
                        onClicked: root.shiftMonth(1)
                    }
                }
            }

            // Weekday header row
            Row {
                id: weekdays
                width: parent.width
                layoutDirection: Qt.RightToLeft
                Repeater {
                    model: 7
                    delegate: Item {
                        required property int index
                        width: weekdays.width / 7
                        height: 18 * root.s
                        Text {
                            anchors.centerIn: parent
                            text: CalendarModel.jalaliWeekdayShort((root.weekStart + parent.index) % 7)
                            color: parent.index === 6
                                ? Theme.inkOn(Theme.effectiveSurface, Theme.primary, 3.0)
                                : Theme.inkOn(Theme.effectiveSurface, Theme.onSurfaceVariant, 3.0)
                            font.family: Theme.fontPrimary
                            font.pixelSize: Theme.fontSm * root.s
                            font.weight: Font.Medium
                            font.letterSpacing: 0
                        }
                    }
                }
            }

            // Day grid
            Grid {
                id: dayGrid
                width: parent.width
                layoutDirection: Qt.RightToLeft
                columns: 7
                rowSpacing: 2 * root.s
                columnSpacing: 0

                Repeater {
                    model: root.rows * 7
                    delegate: Item {
                        id: cell
                        required property int index
                        readonly property int dayNum: index - root.offset + 1
                        readonly property bool inMonth: dayNum >= 1 && dayNum <= root.monthLen
                        readonly property bool current: inMonth && root.isToday(dayNum)
                        readonly property bool isFriday: (index % 7) === 6
                        readonly property bool isOfficialHoliday: {
                            if (!inMonth) return false;
                            const dt = CalendarModel.jalaliToDate(root.viewYear, root.viewMonth, dayNum);
                            const k = CalendarModel.dateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
                            return Holidays.isHoliday(k);
                        }
                        readonly property int ghostNum: dayNum < 1
                            ? root.prevMonthLen + dayNum
                            : dayNum - root.monthLen
                        width: dayGrid.width / 7
                        height: 26 * root.s

                        Rectangle {
                            anchors.centerIn: parent
                            width: 24 * root.s; height: 24 * root.s
                            radius: Theme.radiusWidget
                            visible: cell.current
                            color: Theme.primary
                        }
                        Text {
                            anchors.centerIn: parent
                            text: CalendarModel.toPersianDigits(cell.inMonth ? cell.dayNum : cell.ghostNum)
                            color: cell.current ? Theme.inkOn(Theme.primary, Theme.onPrimary, 3.0)
                                : cell.inMonth ? ((cell.isFriday || cell.isOfficialHoliday)
                                    ? Theme.inkOn(Theme.effectiveSurface, Theme.primary, 3.0)
                                    : Theme.inkOn(Theme.effectiveSurface, Theme.onSurface))
                                               : Theme.inkOn(Theme.effectiveSurface, Theme.onSurfaceVariant, 3.0)
                            opacity: cell.inMonth ? 1.0 : 0.4
                            font.family: Theme.fontPrimary
                            font.pixelSize: Theme.fontSm * root.s
                            font.weight: (cell.current || cell.isOfficialHoliday) ? Font.Bold : Font.Normal
                            font.letterSpacing: 0
                        }
                    }
                }
            }
        }
    }
}
