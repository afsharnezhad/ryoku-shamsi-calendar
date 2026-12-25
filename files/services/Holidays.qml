pragma Singleton
import QtQuick
import Quickshell
import Ryoku.Ui
import Ryoku.Ui.Singletons
import "lib/iran_holidays.js" as IranHolidays

Singleton {
    id: root

    property var frame: ({ status: "loading", region: "", source: "", days: [] })
    readonly property string status: frame.status || "loading"
    readonly property string region: frame.region || ""
    readonly property string errorText: frame.error || ""
    readonly property var days: Array.isArray(frame.days) ? frame.days : []
    property var byDate: ({})
    property string requestedRegion: ""
    property var requestedYears: []
    property bool configured: false

    function forDate(key) {
        const local = IranHolidays.eventsForKey(key);
        const remote = root.byDate[key] || [];
        if (remote.length === 0)
            return local;
        if (local.length === 0)
            return remote;
        return local.concat(remote);
    }
    function hasDate(key) { return root.forDate(key).length > 0; }
    function isHoliday(key) {
        if (IranHolidays.isHolidayKey(key))
            return true;
        const remote = root.byDate[key] || [];
        return remote.length > 0;
    }

    function configure(region, years) {
        const normalizedYears = (years || []).slice().sort();
        const signature = normalizedYears.join(",");
        if (root.requestedRegion === region && root.requestedYears.join(",") === signature)
            return;
        root.requestedRegion = region;
        root.requestedYears = normalizedYears;
        root.configured = true;
        root.sendConfigure();
    }

    function sendConfigure() {
        root.send("calendar.configure", { region: root.requestedRegion, years: root.requestedYears });
    }

    function apply(frame) {
        if (!frame || typeof frame !== "object")
            return;
        const days = Array.isArray(frame.days) ? frame.days : [];
        const index = {};
        for (const holiday of days) {
            if (!holiday || typeof holiday.date !== "string")
                continue;
            if (!index[holiday.date])
                index[holiday.date] = [];
            index[holiday.date].push(holiday);
        }
        root.frame = Array.isArray(frame.days) ? frame : Object.assign({}, frame, { days: days });
        root.byDate = index;
    }

    function send(method, args) {
        Bus.call(method, args);
    }

    BusTopic {
        id: topicFeed
        topic: "calendar"
        onUpdated: root.apply(topicFeed.data)
    }

    // a restarted daemon forgets the region and years, so hand them over again
    Connections {
        target: Bus
        function onConnectedChanged() {
            if (Bus.connected && root.configured)
                root.sendConfigure();
        }
    }
}
