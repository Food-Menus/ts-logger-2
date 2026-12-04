export function getMinutesDifference(start, end) {
    const first = new Date(start).getTime();
    const second = new Date(end).getTime();

    if (!Number.isFinite(first) || !Number.isFinite(second)) return 0;

    return Math.max(0, Math.round((second - first) / 60000));
}

export function getDayName(date) {
    return new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        timeZone: "Africa/Cairo"
    }).format(new Date(date));
}

export function calculateAttendanceTimes(punches) {
    const sorted = [...punches].sort(
        (a, b) => new Date(a.Timestamp) - new Date(b.Timestamp)
    );

    return sorted.map(punch => ({
        ...punch,
        DayName: getDayName(punch.Timestamp)
    }));
}
