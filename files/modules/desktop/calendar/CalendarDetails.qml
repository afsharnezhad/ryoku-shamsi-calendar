import QtQuick
import shell.modules.desktop.Singletons
import Ryoku.Ui.Singletons

Item {
    id: root

    property string dateLabel: ""
    property var holidays: []
    property var events: []
    property bool paper: false
    property real s: 1
    // resolved ink tones from the widget root ("" override keeps the palette).
    property color ink: Theme.ink
    property color faint: Theme.faint

    readonly property bool hasDetails: root.holidays.length > 0 || root.events.length > 0
    readonly property string holidayText: root.holidays.map(function(item) {
        return (item.holiday ? "★ " : "") + item.name;
    }).join(" · ")
    readonly property string eventText: root.events.map(function(item) {
        return (item.time ? item.time + "  " : "") + item.text;
    }).join(" · ")

    implicitHeight: Math.max(52 * root.s, detailText.implicitHeight + 34 * root.s)

    Rectangle {
        anchors.left: parent.left
        anchors.right: parent.right
        anchors.top: parent.top
        height: 1
        color: Theme.line
    }

    Text {
        anchors.left: parent.left
        anchors.right: parent.right
        anchors.top: parent.top
        anchors.topMargin: 9 * root.s
        text: root.dateLabel
        color: root.faint
        font.family: Theme.font
        font.pixelSize: 10 * root.s
        font.letterSpacing: 0
        horizontalAlignment: Text.AlignRight
    }

    Text {
        id: detailText
        anchors.left: parent.left
        anchors.right: parent.right
        anchors.top: parent.top
        anchors.topMargin: 27 * root.s
        text: root.hasDetails
            ? [root.holidayText, root.eventText].filter(function(value) { return value.length > 0; }).join("   ·   ")
            : "رویدادی ثبت نشده"
        color: root.hasDetails ? root.ink : root.faint
        wrapMode: Text.WordWrap
        maximumLineCount: 3
        elide: Text.ElideRight
        font.family: Theme.font
        font.pixelSize: 11 * root.s
        font.letterSpacing: 0
        horizontalAlignment: Text.AlignRight
        opacity: root.hasDetails ? 1 : 0.7
        Behavior on opacity { NumberAnimation { duration: Theme.quick } }
    }
}
